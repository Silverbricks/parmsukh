import "server-only";
import { createHash } from "crypto";
import { db } from "../db";
import { audit } from "../audit";
import { notify } from "../notify";
import { cancelOrderAndRestock } from "../orders";
import { siteUrl } from "../site";
import { DEFAULT_COUNTRY } from "../countries";
import { makeT } from "@/i18n/format";
import { FILE_MESSAGES } from "@/i18n/messages";
import { razorpay, razorpayCheckoutJs, razorpayKeyId, safeError, stripeApi, usable, type Mode, type ProviderName } from "./providers";

/**
 * Online payments for store orders (Release 2). Rules:
 *  - the amount always comes from the order in the database, never from the browser;
 *  - an order is paid only after the provider confirms it to the server: the Razorpay checkout signature checked here
 *    and the payment fetched from Razorpay, the Stripe session fetched from Stripe, or a signed webhook. A browser
 *    redirect alone never marks anything paid;
 *  - each webhook delivery is recorded once (PaymentEvent); repeats change nothing; marking paid is a single
 *    conditional update, so two confirmations never send two notifications;
 *  - stock is taken when the order is created and held for PAYMENT_HOLD_MIN; unpaid orders are then checked with the
 *    provider one last time and cancelled with their stock returned;
 *  - test payments (test keys) are marked TEST everywhere; live keys work only with PAYMENTS_LIVE=on.
 */
export const PAYMENT_HOLD_MIN = 30;
export const ONLINE_METHODS = ["RAZORPAY", "STRIPE"] as const;
/** Customer messages in their language (with staff wording edits); built-in English if the language engine is unavailable. */
async function tFor(locale: string | null | undefined) {
  try { return await (await import("@/i18n/server")).getTFor(locale); } catch { return makeT(FILE_MESSAGES.en); }
}
const minor = (rupees: number) => Math.round(rupees * 100); // INR: paise (Stripe and Razorpay both use the smallest unit)

/** The online provider for a country, if it is chosen in Admin › Countries and may take payments on this server. */
export async function onlineProviderFor(country: string = DEFAULT_COUNTRY): Promise<{ provider: ProviderName; mode: Mode } | null> {
  const c = await db.country.findUnique({ where: { code: country }, select: { enabled: true, paymentProvider: true } });
  if (!c?.enabled || (c.paymentProvider !== "RAZORPAY" && c.paymentProvider !== "STRIPE")) return null;
  const u = usable(c.paymentProvider);
  return u.ok ? { provider: c.paymentProvider, mode: u.mode } : null;
}

export type PayStart =
  | { kind: "razorpay"; keyId: string; providerOrderId: string; amount: number; currency: string; orderNumber: string; checkoutJs: string; prefill: { name: string; email: string; contact: string }; test: boolean }
  | { kind: "redirect"; url: string; test: boolean };

type OrderRow = { id: string; number: string; total: number; name: string; email: string | null; mobile: string };

/** Creates the provider-side order or session for an order that already holds its stock. */
export async function startPayment(order: OrderRow, provider: ProviderName, mode: Mode): Promise<{ ok: true; pay: PayStart } | { ok: false; error: string }> {
  const payment = await db.payment.create({ data: { kind: "ORDER", refId: order.id, amount: order.total, method: provider, provider, mode, currency: "INR", status: "CREATED" } });
  if (provider === "RAZORPAY") {
    const r = await razorpay.createOrder(minor(order.total), "INR", order.number);
    if (!r.ok) return fail(payment.id, r.error);
    if (r.value.amount !== minor(order.total)) return fail(payment.id, "Razorpay order amount does not match");
    await db.payment.update({ where: { id: payment.id }, data: { providerOrderId: r.value.id } });
    return { ok: true, pay: {
      kind: "razorpay", keyId: razorpayKeyId(), providerOrderId: r.value.id, amount: r.value.amount, currency: "INR", orderNumber: order.number,
      checkoutJs: razorpayCheckoutJs(), prefill: { name: order.name, email: order.email ?? "", contact: order.mobile }, test: mode === "TEST",
    } };
  }
  const base = siteUrl();
  const r = await stripeApi.createSession({
    amountMinor: minor(order.total), currency: "INR", orderNumber: order.number, orderId: order.id, email: order.email,
    successUrl: `${base}/checkout/return?order=${order.id}&session_id={CHECKOUT_SESSION_ID}`, cancelUrl: `${base}/checkout/return?order=${order.id}&cancelled=1`,
  });
  if (!r.ok) return fail(payment.id, r.error);
  if (r.value.amount_total !== minor(order.total) || !r.value.url) return fail(payment.id, "Stripe session amount does not match");
  await db.payment.update({ where: { id: payment.id }, data: { providerOrderId: r.value.id } });
  return { ok: true, pay: { kind: "redirect", url: r.value.url, test: mode === "TEST" } };
}

async function fail(paymentId: string, error: string) {
  await db.payment.update({ where: { id: paymentId }, data: { status: "FAILED", error: safeError(error) } });
  console.error(`[payments] start failed: ${safeError(error)}`);
  return { ok: false as const, error };
}

/**
 * Marks a payment and its order paid, once. A payment for an order that was cancelled meanwhile (held stock released)
 * is recorded and flagged for a refund instead.
 */
export async function markPaid(paymentId: string, providerPaymentId: string | null, source: string) {
  const now = new Date();
  const won = await db.payment.updateMany({ where: { id: paymentId, status: { in: ["CREATED", "FAILED", "EXPIRED"] } }, data: { status: "PAID", paidAt: now, providerPaymentId, error: "" } });
  if (won.count !== 1) return { changed: false };
  const p = await db.payment.findUniqueOrThrow({ where: { id: paymentId } });
  const o = await db.order.findUniqueOrThrow({ where: { id: p.refId }, include: { user: { select: { locale: true } } } });
  if (o.status === "CANCELLED") {
    await db.order.update({ where: { id: o.id }, data: { paymentStatus: "REFUND_REQUESTED", events: { create: { status: o.status, note: `Payment received after the order was cancelled (${source}) – refund needed` } } } });
    await audit(null, "PAYMENT_AFTER_CANCEL", "Order", o.id, { provider: p.provider, mode: p.mode });
    return { changed: true, lateForCancelled: true };
  }
  await db.order.update({
    where: { id: o.id },
    data: { paymentStatus: "PAID", status: o.status === "PENDING" ? "CONFIRMED" : o.status, paymentDueAt: null,
      events: { create: { status: "CONFIRMED", note: `Payment received (${p.provider}${p.mode === "TEST" ? ", TEST" : ""}, ${source})` } } },
  });
  await audit(null, "PAYMENT_RECEIVED", "Order", o.id, { provider: p.provider, mode: p.mode, source });
  const t = await tFor(o.user?.locale);
  await notify({ category: "ORDERS", mobile: o.mobile, email: o.email ?? undefined, channel: "SMS", subject: t("messages.email.orderPlacedSubject"), message: t("messages.email.orderPlaced", { number: o.number }), template: "ORDER_PLACED", vars: { number: o.number }, locale: o.user?.locale });
  return { changed: true };
}

async function markFailed(paymentId: string, error: string) {
  const r = await db.payment.updateMany({ where: { id: paymentId, status: "CREATED" }, data: { status: "FAILED", error: safeError(error) } });
  if (r.count) {
    const p = await db.payment.findUniqueOrThrow({ where: { id: paymentId } });
    await db.order.updateMany({ where: { id: p.refId, paymentStatus: "PENDING" }, data: { paymentStatus: "FAILED" } });
  }
}

/** Razorpay Checkout's reply, sent by the browser: signature checked, then the payment fetched from Razorpay. */
export async function confirmRazorpay(orderId: string, reply: { razorpay_order_id?: string; razorpay_payment_id?: string; razorpay_signature?: string }) {
  const p = await db.payment.findFirst({ where: { kind: "ORDER", refId: orderId, provider: "RAZORPAY", providerOrderId: reply.razorpay_order_id ?? "-" } });
  if (!p || !reply.razorpay_payment_id || !reply.razorpay_signature) return { ok: false as const, reason: "mismatch" };
  if (!razorpay.checkoutSignatureOk(p.providerOrderId!, reply.razorpay_payment_id, reply.razorpay_signature)) {
    await audit(null, "PAYMENT_SIGNATURE_REJECTED", "Order", orderId, { provider: "RAZORPAY" });
    return { ok: false as const, reason: "signature" };
  }
  return settleRazorpayPayment(p.id, reply.razorpay_payment_id, "checkout");
}

/** Fetches a Razorpay payment, captures it if only authorised, and marks it paid when the order and amount match. */
async function settleRazorpayPayment(paymentId: string, rzpPaymentId: string, source: string) {
  const p = await db.payment.findUniqueOrThrow({ where: { id: paymentId } });
  let r = await razorpay.fetchPayment(rzpPaymentId);
  if (!r.ok) return { ok: false as const, reason: "provider", error: r.error };
  if (r.value.order_id !== p.providerOrderId || r.value.amount !== minor(p.amount) || r.value.currency !== p.currency) {
    await audit(null, "PAYMENT_MISMATCH", "Order", p.refId, { provider: "RAZORPAY" });
    return { ok: false as const, reason: "mismatch" };
  }
  if (r.value.status === "authorized") r = await razorpay.capture(rzpPaymentId, minor(p.amount), p.currency);
  if (r.ok && (r.value.status === "captured" || r.value.status === "refunded")) {
    const m = await markPaid(p.id, rzpPaymentId, source);
    return { ok: true as const, lateForCancelled: !!m.lateForCancelled };
  }
  if (r.ok && r.value.status === "failed") await markFailed(p.id, r.value.error_description ?? "payment failed");
  return { ok: false as const, reason: "notPaid" };
}

/** Stripe success page: the session is fetched from Stripe; the redirect itself proves nothing. */
export async function confirmStripeSession(orderId: string, sessionId: string) {
  const p = await db.payment.findFirst({ where: { kind: "ORDER", refId: orderId, provider: "STRIPE", providerOrderId: sessionId } });
  if (!p) return { ok: false as const, reason: "mismatch" };
  return settleStripeSession(p.id, "return page");
}

/** The open Stripe page for an order still waiting for payment (customer came back without paying). */
export async function resumeStripe(orderId: string) {
  const o = await db.order.findUnique({ where: { id: orderId }, select: { status: true, paymentMethod: true } });
  if (!o || o.status !== "PENDING" || o.paymentMethod !== "STRIPE") return null;
  const p = await db.payment.findFirst({ where: { kind: "ORDER", refId: orderId, provider: "STRIPE", status: "CREATED" }, orderBy: { createdAt: "desc" } });
  if (!p?.providerOrderId) return null;
  const r = await stripeApi.fetchSession(p.providerOrderId);
  return r.ok && r.value.status === "open" && r.value.url ? r.value.url : null;
}

async function settleStripeSession(paymentId: string, source: string) {
  const p = await db.payment.findUniqueOrThrow({ where: { id: paymentId } });
  const r = await stripeApi.fetchSession(p.providerOrderId!);
  if (!r.ok) return { ok: false as const, reason: "provider", error: r.error };
  const s = r.value;
  if (s.client_reference_id !== p.refId || s.amount_total !== minor(p.amount) || s.currency.toUpperCase() !== p.currency) {
    await audit(null, "PAYMENT_MISMATCH", "Order", p.refId, { provider: "STRIPE" });
    return { ok: false as const, reason: "mismatch" };
  }
  if (s.payment_status === "paid") {
    const m = await markPaid(p.id, s.payment_intent ?? null, source);
    return { ok: true as const, lateForCancelled: !!m.lateForCancelled };
  }
  if (s.status === "expired") await db.payment.updateMany({ where: { id: p.id, status: "CREATED" }, data: { status: "EXPIRED" } });
  return { ok: false as const, reason: "notPaid" };
}

// ───────────── Webhooks ─────────────

type WebhookOutcome = { status: number; outcome: string };

/** Verifies, de-duplicates and applies one webhook delivery. Unknown events are acknowledged and ignored. */
export async function handleWebhook(provider: ProviderName, raw: string, headers: Headers): Promise<WebhookOutcome> {
  const sigOk = provider === "RAZORPAY"
    ? razorpay.webhookSignatureOk(raw, headers.get("x-razorpay-signature") ?? "")
    : stripeApi.webhookSignatureOk(raw, headers.get("stripe-signature") ?? "");
  if (!sigOk) { await audit(null, "WEBHOOK_SIGNATURE_REJECTED", "Payment", provider); return { status: 400, outcome: "bad signature" }; }
  let event: Record<string, unknown>;
  try { event = JSON.parse(raw); } catch { return { status: 400, outcome: "bad json" }; }
  const type = String(event.type ?? event.event ?? "");
  const eventId = provider === "STRIPE" ? String(event.id ?? "") : headers.get("x-razorpay-event-id") || createHash("sha256").update(raw).digest("hex");
  if (!eventId) return { status: 400, outcome: "no event id" };
  try {
    await db.paymentEvent.create({ data: { provider, eventId, type } });
  } catch {
    return { status: 200, outcome: "duplicate" }; // already handled: a repeated delivery changes nothing
  }
  let outcome: string;
  try {
    outcome = provider === "RAZORPAY" ? await razorpayEvent(type, event) : await stripeEvent(type, event);
  } catch (e) {
    // Not handled: forget the delivery so the provider's retry is processed instead of being taken for a duplicate.
    await db.paymentEvent.delete({ where: { provider_eventId: { provider, eventId } } }).catch(() => {});
    throw e;
  }
  await db.paymentEvent.update({ where: { provider_eventId: { provider, eventId } }, data: { outcome: outcome.slice(0, 100) } });
  return { status: 200, outcome };
}

type Ent<T> = { entity?: T } | undefined;
async function razorpayEvent(type: string, e: Record<string, unknown>): Promise<string> {
  const payload = (e.payload ?? {}) as { payment?: Ent<{ id: string; order_id: string; error_description?: string }>; refund?: Ent<{ id: string; status: string }> };
  const pay = payload.payment?.entity;
  if (["payment.captured", "payment.authorized", "order.paid"].includes(type) && pay) {
    const p = await db.payment.findFirst({ where: { provider: "RAZORPAY", providerOrderId: pay.order_id } });
    if (!p) return "unknown order";
    const r = await settleRazorpayPayment(p.id, pay.id, `webhook ${type}`);
    return r.ok ? "paid" : `not paid (${r.reason})`;
  }
  if (type === "payment.failed" && pay) {
    const p = await db.payment.findFirst({ where: { provider: "RAZORPAY", providerOrderId: pay.order_id } });
    if (p) await markFailed(p.id, pay.error_description ?? "payment failed");
    return "failed";
  }
  const ref = payload.refund?.entity;
  if ((type === "refund.processed" || type === "refund.failed") && ref) return refundUpdate(ref.id, type === "refund.processed" ? "PROCESSED" : "FAILED");
  return "ignored";
}

async function stripeEvent(type: string, e: Record<string, unknown>): Promise<string> {
  const obj = ((e.data ?? {}) as { object?: Record<string, unknown> }).object ?? {};
  if (type.startsWith("checkout.session.")) {
    const p = await db.payment.findFirst({ where: { provider: "STRIPE", providerOrderId: String(obj.id ?? "-") } });
    if (!p) return "unknown session";
    if (type === "checkout.session.async_payment_failed") { await markFailed(p.id, "payment failed"); return "failed"; }
    const r = await settleStripeSession(p.id, `webhook ${type}`);
    return r.ok ? "paid" : `not paid (${r.reason})`;
  }
  if (type === "refund.updated" || type === "refund.created" || type === "refund.failed") {
    const status = String(obj.status ?? "");
    if (status === "succeeded") return refundUpdate(String(obj.id), "PROCESSED");
    if (status === "failed" || status === "canceled") return refundUpdate(String(obj.id), "FAILED");
    return "refund pending";
  }
  return "ignored";
}

// ───────────── Refunds ─────────────

/** Refunds part or all of an order's online payment through its provider. Staff only (orders:manage), audited. */
export async function refundOrder(orderId: string, amount: number, reason: string, by: { uid: string; role: string }) {
  const p = await db.payment.findFirst({ where: { kind: "ORDER", refId: orderId, status: "PAID", provider: { in: [...ONLINE_METHODS] } }, include: { refunds: true } });
  if (!p || !p.providerPaymentId) return { ok: false as const, error: "noPayment" };
  const used = p.refunds.filter((r) => r.status !== "FAILED").reduce((n, r) => n + r.amount, 0);
  if (!Number.isInteger(amount) || amount <= 0 || amount > p.amount - used) return { ok: false as const, error: "amount", left: p.amount - used };
  const refund = await db.refund.create({ data: { paymentId: p.id, orderId, amount, status: "PENDING", reason: reason.slice(0, 300), createdById: by.uid } });
  await audit({ uid: by.uid, role: by.role as never }, "REFUND_REQUESTED", "Order", orderId, { amount, provider: p.provider, mode: p.mode });
  const r = p.provider === "RAZORPAY"
    ? await razorpay.refund(p.providerPaymentId, minor(amount), refund.id)
    : await stripeApi.refund(p.providerPaymentId, minor(amount), refund.id);
  if (!r.ok) {
    await db.refund.update({ where: { id: refund.id }, data: { status: "FAILED", error: r.error } });
    return { ok: false as const, error: "provider", detail: r.error };
  }
  await db.refund.update({ where: { id: refund.id }, data: { providerRefundId: r.value.id } });
  const done = r.value.status === "processed" || r.value.status === "succeeded";
  if (done) await refundUpdate(r.value.id, "PROCESSED");
  else await db.order.update({ where: { id: orderId }, data: { events: { create: { status: (await db.order.findUniqueOrThrow({ where: { id: orderId } })).status, note: `Refund of ₹${amount} requested from ${p.provider}`, userId: by.uid } } } });
  return { ok: true as const, processed: done };
}

/** A provider confirmed (or rejected) a refund: record it once and update the order's payment status. */
async function refundUpdate(providerRefundId: string, status: "PROCESSED" | "FAILED") {
  const won = await db.refund.updateMany({ where: { providerRefundId, status: "PENDING" }, data: { status, processedAt: status === "PROCESSED" ? new Date() : null } });
  if (!won.count) return "refund unchanged";
  const ref = await db.refund.findFirstOrThrow({ where: { providerRefundId }, include: { payment: { include: { refunds: true } } } });
  const o = await db.order.findUniqueOrThrow({ where: { id: ref.orderId }, include: { user: { select: { locale: true } } } });
  if (status === "FAILED") {
    await db.order.update({ where: { id: o.id }, data: { events: { create: { status: o.status, note: `Refund of ₹${ref.amount} failed at the provider` } } } });
    await audit(null, "REFUND_FAILED", "Order", o.id, { amount: ref.amount });
    return "refund failed";
  }
  const refunded = ref.payment.refunds.filter((r) => r.status === "PROCESSED").reduce((n, r) => n + r.amount, 0);
  const full = refunded >= ref.payment.amount;
  await db.order.update({ where: { id: o.id }, data: { paymentStatus: full ? "REFUNDED" : "PARTLY_REFUNDED", events: { create: { status: o.status, note: `Refund of ₹${ref.amount} processed` } } } });
  await audit(null, "REFUND_PROCESSED", "Order", o.id, { amount: ref.amount, full });
  const t = await tFor(o.user?.locale);
  await notify({ category: "ORDERS", mobile: o.mobile, email: o.email ?? undefined, channel: "EMAIL", subject: t("messages.email.refundSubject"), message: t("messages.email.refund", { number: o.number, amount: `₹${ref.amount}` }), locale: o.user?.locale });
  return "refund processed";
}

// ───────────── Expiry and reconciliation ─────────────

/** Asks the provider for the current state of one payment and applies it (staff "check" button, expiry, reports). */
export async function reconcilePayment(paymentId: string): Promise<string> {
  const p = await db.payment.findUnique({ where: { id: paymentId }, include: { refunds: true } });
  if (!p || !p.providerOrderId) return "nothing to check";
  if (p.status === "CREATED" || p.status === "FAILED" || p.status === "EXPIRED") {
    if (p.provider === "RAZORPAY") {
      const r = await razorpay.orderPayments(p.providerOrderId);
      if (!r.ok) return `provider error: ${r.error}`;
      const good = r.value.items.find((x) => x.status === "captured" || x.status === "authorized");
      if (good) { const s = await settleRazorpayPayment(p.id, good.id, "reconciliation"); return s.ok ? "paid (found by check)" : `not paid (${s.reason})`; }
      return "no payment at provider";
    }
    const s = await settleStripeSession(p.id, "reconciliation");
    return s.ok ? "paid (found by check)" : `not paid (${s.reason})`;
  }
  let changed = 0;
  for (const ref of p.refunds.filter((x) => x.status === "PENDING" && x.providerRefundId)) {
    const r = p.provider === "RAZORPAY" ? await razorpay.fetchRefund(p.providerPaymentId!, ref.providerRefundId!) : await stripeApi.fetchRefund(ref.providerRefundId!);
    if (!r.ok) continue;
    const st = r.value.status;
    if (st === "processed" || st === "succeeded") { await refundUpdate(ref.providerRefundId!, "PROCESSED"); changed++; }
    if (st === "failed" || st === "canceled") { await refundUpdate(ref.providerRefundId!, "FAILED"); changed++; }
  }
  return changed ? `${changed} refund(s) updated` : "in step with provider";
}

/** Unpaid online orders past their hold: last check with the provider, then cancel and return the stock. */
export async function expireUnpaidOrders(now = new Date()) {
  const due = await db.order.findMany({
    where: { paymentMethod: { in: [...ONLINE_METHODS] }, status: "PENDING", paymentStatus: { in: ["PENDING", "FAILED"] }, paymentDueAt: { lt: now } },
    select: { id: true }, take: 20,
  });
  let cancelled = 0;
  for (const o of due) {
    const pays = await db.payment.findMany({ where: { kind: "ORDER", refId: o.id, status: { in: ["CREATED", "FAILED"] } } });
    let paid = false;
    for (const p of pays) if ((await reconcilePayment(p.id)).startsWith("paid")) paid = true;
    if (paid) continue;
    for (const p of pays.filter((x) => x.provider === "STRIPE" && x.providerOrderId)) await stripeApi.expireSession(p.providerOrderId!);
    await db.payment.updateMany({ where: { kind: "ORDER", refId: o.id, status: { in: ["CREATED", "FAILED"] } }, data: { status: "EXPIRED" } });
    await cancelOrderAndRestock(o.id, null, `Online payment not completed within ${PAYMENT_HOLD_MIN} minutes – stock released`);
    cancelled++;
  }
  return { checked: due.length, cancelled };
}

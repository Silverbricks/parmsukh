import "server-only";
import { createHash } from "crypto";
import { db } from "../db";
import { audit } from "../audit";
import { notify } from "../notify";
import { cancelOrderAndRestock } from "../orders";
import { siteUrl } from "../site";
import { DEFAULT_COUNTRY } from "../countries";
import { istNow } from "../format";
import { makeT } from "@/i18n/format";
import { FILE_MESSAGES } from "@/i18n/messages";
import { createHmac, timingSafeEqual } from "crypto";
import { paypal, razorpay, razorpayCheckoutJs, razorpayKeyId, safeError, stripeApi, type Mode, type ProviderName, type PpOrder } from "./providers";
import { bankDetails, isManual, manualHoldDays, methodStates, NON_COD_METHODS, payIdDetails, type BankDetails, type ManualMethod, type PayIdDetails } from "./methods";
import { staffAlert } from "../staff-alerts";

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
export const ONLINE_METHODS = ["RAZORPAY", "STRIPE", "PAYPAL"] as const;
/** Customer messages in their language (with staff wording edits); built-in English if the language engine is unavailable. */
async function tFor(locale: string | null | undefined) {
  try { return await (await import("@/i18n/server")).getTFor(locale); } catch { return makeT(FILE_MESSAGES.en); }
}
const minor = (rupees: number) => Math.round(rupees * 100); // INR: paise (Stripe and Razorpay both use the smallest unit)

/** A payment method switched on for the country and ready on this server (src/lib/payments/methods.ts), or null. */
export async function methodReady(method: string, country: string = DEFAULT_COUNTRY) {
  const st = (await methodStates(country)).find((x) => x.method === method);
  return st?.ok ? st : null;
}

/** The first ready card/wallet gateway for a country (older single-provider callers and tests). */
export async function onlineProviderFor(country: string = DEFAULT_COUNTRY): Promise<{ provider: ProviderName; mode: Mode } | null> {
  const st = (await methodStates(country)).find((x) => x.ok && (ONLINE_METHODS as readonly string[]).includes(x.method));
  return st && st.ok && st.mode !== "MANUAL" ? { provider: st.method as ProviderName, mode: st.mode } : null;
}

/** Lets the customer (or guest) who placed an order upload payment proof later without an account. */
export function proofToken(orderId: string) {
  return createHmac("sha256", process.env.AUTH_SECRET ?? "").update(`payment-proof:${orderId}`).digest("hex").slice(0, 32);
}
export function proofTokenOk(orderId: string, token: string) {
  const want = Buffer.from(proofToken(orderId)), got = Buffer.from(String(token));
  return want.length === got.length && timingSafeEqual(want, got);
}

export type PayStart =
  | { kind: "razorpay"; keyId: string; providerOrderId: string; amount: number; currency: string; orderNumber: string; checkoutJs: string; prefill: { name: string; email: string; contact: string }; test: boolean }
  | { kind: "redirect"; url: string; test: boolean }
  | { kind: "manual"; method: ManualMethod; orderId: string; reference: string; amount: number; currency: string; dueAt: string; bank?: BankDetails; payId?: PayIdDetails; proofToken: string };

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
  if (provider === "PAYPAL") {
    const r = await paypal.createOrder({
      amount: order.total, currency: "INR", orderId: order.id, orderNumber: order.number,
      returnUrl: `${base}/checkout/return?order=${order.id}&provider=paypal`, cancelUrl: `${base}/checkout/return?order=${order.id}&provider=paypal&cancelled=1`,
    });
    if (!r.ok) return fail(payment.id, r.error);
    const unit = r.value.purchase_units?.[0];
    const link = r.value.links?.find((l) => l.rel === "payer-action" || l.rel === "approve")?.href;
    if ((unit?.amount && unit.amount.value !== order.total.toFixed(2)) || !link) return fail(payment.id, "PayPal order amount does not match");
    await db.payment.update({ where: { id: payment.id }, data: { providerOrderId: r.value.id } });
    return { ok: true, pay: { kind: "redirect", url: link, test: mode === "TEST" } };
  }
  const r = await stripeApi.createSession({
    amountMinor: minor(order.total), currency: "INR", orderNumber: order.number, orderId: order.id, email: order.email,
    successUrl: `${base}/checkout/return?order=${order.id}&session_id={CHECKOUT_SESSION_ID}`, cancelUrl: `${base}/checkout/return?order=${order.id}&cancelled=1`,
  });
  if (!r.ok) return fail(payment.id, r.error);
  if (r.value.amount_total !== minor(order.total) || !r.value.url) return fail(payment.id, "Stripe session amount does not match");
  await db.payment.update({ where: { id: payment.id }, data: { providerOrderId: r.value.id } });
  return { ok: true, pay: { kind: "redirect", url: r.value.url, test: mode === "TEST" } };
}

/** Bank transfer or PayID: the order waits (stock held) for the customer's transfer, quoting the order number. */
export async function startManual(order: OrderRow, method: ManualMethod): Promise<PayStart & { kind: "manual" }> {
  const days = await manualHoldDays();
  const dueAt = new Date(Date.now() + days * 86_400_000);
  await db.payment.create({ data: { kind: "ORDER", refId: order.id, amount: order.total, method, provider: "", mode: "MANUAL", currency: "INR", status: "CREATED", reference: order.number } });
  await db.order.update({ where: { id: order.id }, data: { paymentDueAt: dueAt } });
  const pay: PayStart & { kind: "manual" } = {
    kind: "manual", method, orderId: order.id, reference: order.number, amount: order.total, currency: "INR", dueAt: dueAt.toISOString(), proofToken: proofToken(order.id),
    ...(method === "BANK_TRANSFER" ? { bank: await bankDetails() } : { payId: await payIdDetails() }),
  };
  return pay;
}

/** The address where a bank transfer / PayID customer finds the payment details again (and can upload a receipt). */
export const manualPayLink = (orderId: string) => `${siteUrl()}/checkout/pay?order=${orderId}&t=${proofToken(orderId)}`;

/** Payment details for an order still waiting for its bank transfer or PayID payment; null once paid, cancelled or not manual. */
export async function manualPayFor(orderId: string): Promise<(PayStart & { kind: "manual" }) | null> {
  const o = await db.order.findUnique({ where: { id: orderId }, select: { id: true, status: true, paymentStatus: true, paymentMethod: true, paymentDueAt: true, total: true } });
  if (!o || o.status !== "PENDING" || !isManual(o.paymentMethod) || !["PENDING", "FAILED"].includes(o.paymentStatus)) return null;
  const p = await db.payment.findFirst({ where: { kind: "ORDER", refId: o.id, method: o.paymentMethod, status: "CREATED" }, orderBy: { createdAt: "desc" } });
  if (!p) return null;
  return {
    kind: "manual", method: o.paymentMethod, orderId: o.id, reference: p.reference, amount: p.amount, currency: p.currency,
    dueAt: (o.paymentDueAt ?? new Date()).toISOString(), proofToken: proofToken(o.id),
    ...(o.paymentMethod === "BANK_TRANSFER" ? { bank: await bankDetails() } : { payId: await payIdDetails() }),
  };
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
  // One email per payment: the receipt below also confirms the order, so this one goes by text message only.
  await notify({ category: "ORDERS", mobile: o.mobile, channel: "SMS", subject: t("messages.email.orderPlacedSubject"), message: t("messages.email.orderPlaced", { number: o.number }), template: "ORDER_PLACED", vars: { number: o.number }, locale: o.user?.locale });
  const via = methodLabel(p.method);
  if (o.email) await notify({ category: "RECEIPTS", email: o.email, channel: "EMAIL", subject: t("messages.email.paymentReceiptSubject"), message: t("messages.email.paymentReceipt", { number: o.number, amount: `₹${p.amount}`, method: via, reference: providerPaymentId ?? o.number }), locale: o.user?.locale });
  await staffAlert(`Payment received – ${o.number}`, `₹${p.amount} by ${via}${p.mode === "TEST" ? " (TEST)" : ""} for order ${o.number} (${source}).`);
  return { changed: true };
}

const METHOD_LABELS: Record<string, string> = { RAZORPAY: "Razorpay", STRIPE: "Stripe", PAYPAL: "PayPal", BANK_TRANSFER: "bank transfer", PAYID: "PayID", COD: "cash on delivery" };
export const methodLabel = (m: string) => METHOD_LABELS[m] ?? m;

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

/** PayPal return page: the PayPal order is fetched (and captured once approved) by the server; the redirect proves nothing. */
export async function confirmPaypal(orderId: string, token: string) {
  const p = await db.payment.findFirst({ where: { kind: "ORDER", refId: orderId, provider: "PAYPAL", providerOrderId: token } });
  if (!p) return { ok: false as const, reason: "mismatch" };
  return settlePaypal(p.id, "return page");
}

async function settlePaypal(paymentId: string, source: string) {
  const p = await db.payment.findUniqueOrThrow({ where: { id: paymentId } });
  let r = await paypal.getOrder(p.providerOrderId!);
  if (!r.ok) return { ok: false as const, reason: "provider", error: r.error };
  const check = (o: PpOrder) => {
    const u = o.purchase_units?.[0];
    return u && u.custom_id === p.refId && u.amount?.value === p.amount.toFixed(2) && u.amount.currency_code === p.currency;
  };
  if (!check(r.value)) { await audit(null, "PAYMENT_MISMATCH", "Order", p.refId, { provider: "PAYPAL" }); return { ok: false as const, reason: "mismatch" }; }
  if (r.value.status === "APPROVED") {
    const c = await paypal.capture(p.providerOrderId!, `capture-${p.id}`);
    if (!c.ok) return { ok: false as const, reason: "provider", error: c.error };
    r = c;
  }
  const cap = r.value.purchase_units?.[0]?.payments?.captures?.[0];
  if (r.value.status === "COMPLETED" && cap?.status === "COMPLETED" && cap.amount.value === p.amount.toFixed(2)) {
    const m = await markPaid(p.id, cap.id, source);
    return { ok: true as const, lateForCancelled: !!m.lateForCancelled };
  }
  if (cap?.status === "DECLINED" || cap?.status === "FAILED") await markFailed(p.id, "payment declined");
  if (r.value.status === "VOIDED") await db.payment.updateMany({ where: { id: p.id, status: "CREATED" }, data: { status: "EXPIRED" } });
  return { ok: false as const, reason: "notPaid" };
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

/** The PayPal approval page for an order still waiting for payment (customer came back without paying). */
export async function resumePaypal(orderId: string) {
  const o = await db.order.findUnique({ where: { id: orderId }, select: { status: true, paymentMethod: true } });
  if (!o || o.status !== "PENDING" || o.paymentMethod !== "PAYPAL") return null;
  const p = await db.payment.findFirst({ where: { kind: "ORDER", refId: orderId, provider: "PAYPAL", status: { in: ["CREATED", "FAILED"] } }, orderBy: { createdAt: "desc" } });
  if (!p?.providerOrderId) return null;
  const r = await paypal.getOrder(p.providerOrderId);
  if (!r.ok || !["CREATED", "PAYER_ACTION_REQUIRED", "SAVED"].includes(r.value.status)) return null;
  return r.value.links?.find((l) => l.rel === "payer-action" || l.rel === "approve")?.href ?? null;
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
    : provider === "PAYPAL" ? await paypal.webhookOk(raw, headers)
    : stripeApi.webhookSignatureOk(raw, headers.get("stripe-signature") ?? "");
  if (!sigOk) { await audit(null, "WEBHOOK_SIGNATURE_REJECTED", "Payment", provider); return { status: 400, outcome: "bad signature" }; }
  let event: Record<string, unknown>;
  try { event = JSON.parse(raw); } catch { return { status: 400, outcome: "bad json" }; }
  const type = String(event.type ?? event.event ?? event.event_type ?? "");
  const eventId = provider !== "RAZORPAY" ? String(event.id ?? "") : headers.get("x-razorpay-event-id") || createHash("sha256").update(raw).digest("hex");
  if (!eventId) return { status: 400, outcome: "no event id" };
  try {
    await db.paymentEvent.create({ data: { provider, eventId, type } });
  } catch {
    return { status: 200, outcome: "duplicate" }; // already handled: a repeated delivery changes nothing
  }
  let outcome: string;
  try {
    outcome = provider === "RAZORPAY" ? await razorpayEvent(type, event) : provider === "PAYPAL" ? await paypalEvent(type, event) : await stripeEvent(type, event);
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

async function paypalEvent(type: string, e: Record<string, unknown>): Promise<string> {
  const res = (e.resource ?? {}) as { id?: string; status?: string; supplementary_data?: { related_ids?: { order_id?: string } } };
  const orderId = type.startsWith("CHECKOUT.ORDER.") ? res.id : res.supplementary_data?.related_ids?.order_id;
  if (type === "CHECKOUT.ORDER.APPROVED" || type === "PAYMENT.CAPTURE.COMPLETED" || type === "PAYMENT.CAPTURE.DENIED") {
    const p = await db.payment.findFirst({ where: { provider: "PAYPAL", providerOrderId: orderId ?? "-" } });
    if (!p) return "unknown order";
    const r = await settlePaypal(p.id, `webhook ${type}`);
    return r.ok ? "paid" : `not paid (${r.reason})`;
  }
  if (type === "PAYMENT.CAPTURE.REFUNDED" || type === "PAYMENT.REFUND.COMPLETED") return res.id ? refundUpdate(res.id, "PROCESSED") : "ignored";
  if (type === "PAYMENT.REFUND.FAILED" || type === "PAYMENT.REFUND.CANCELLED") return res.id ? refundUpdate(res.id, "FAILED") : "ignored";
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
export async function refundOrder(orderId: string, amount: number, reason: string, by: { uid: string; role: string }, manualReference = "") {
  const p = await db.payment.findFirst({ where: { kind: "ORDER", refId: orderId, status: "PAID", method: { in: [...NON_COD_METHODS] } }, include: { refunds: true } });
  if (!p || (!isManual(p.method) && !p.providerPaymentId)) return { ok: false as const, error: "noPayment" };
  const used = p.refunds.filter((r) => r.status !== "FAILED").reduce((n, r) => n + r.amount, 0);
  if (!Number.isInteger(amount) || amount <= 0 || amount > p.amount - used) return { ok: false as const, error: "amount", left: p.amount - used };
  if (isManual(p.method)) {
    // Paid back by bank transfer outside the site: staff record it with the bank reference of the transfer.
    const ref = manualReference.trim().slice(0, 80);
    if (!ref) return { ok: false as const, error: "reference" };
    const refund = await db.refund.create({ data: { paymentId: p.id, orderId, amount, status: "PENDING", reason: reason.slice(0, 300), createdById: by.uid, method: "MANUAL", reference: ref, providerRefundId: `manual-${p.id}-${Date.now()}` } });
    await audit({ uid: by.uid, role: by.role as never }, "REFUND_RECORDED_MANUAL", "Order", orderId, { amount, method: p.method });
    await refundUpdate(refund.providerRefundId!, "PROCESSED");
    return { ok: true as const, processed: true };
  }
  const refund = await db.refund.create({ data: { paymentId: p.id, orderId, amount, status: "PENDING", reason: reason.slice(0, 300), createdById: by.uid } });
  await audit({ uid: by.uid, role: by.role as never }, "REFUND_REQUESTED", "Order", orderId, { amount, provider: p.provider, mode: p.mode });
  const pid = p.providerPaymentId!;
  const r = p.provider === "RAZORPAY" ? await razorpay.refund(pid, minor(amount), refund.id)
    : p.provider === "PAYPAL" ? await paypal.refund(pid, amount, p.currency, refund.id)
    : await stripeApi.refund(pid, minor(amount), refund.id);
  if (!r.ok) {
    await db.refund.update({ where: { id: refund.id }, data: { status: "FAILED", error: r.error } });
    return { ok: false as const, error: "provider", detail: r.error };
  }
  await db.refund.update({ where: { id: refund.id }, data: { providerRefundId: r.value.id } });
  const done = r.value.status === "processed" || r.value.status === "succeeded" || r.value.status === "COMPLETED";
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
  await staffAlert(`Refund processed – ${o.number}`, `₹${ref.amount} refunded for order ${o.number}${ref.method === "MANUAL" ? " (bank transfer recorded by staff)" : ""}.`);
  const t = await tFor(o.user?.locale);
  await notify({ category: "ORDERS", mobile: o.mobile, email: o.email ?? undefined, channel: "EMAIL", subject: t("messages.email.refundSubject"), message: t("messages.email.refund", { number: o.number, amount: `₹${ref.amount}` }), locale: o.user?.locale });
  return "refund processed";
}

// ───────────── Expiry and reconciliation ─────────────

/** Asks the provider for the current state of one payment and applies it (staff "check" button, expiry, reports). */
export async function reconcilePayment(paymentId: string): Promise<string> {
  const p = await db.payment.findUnique({ where: { id: paymentId }, include: { refunds: true } });
  if (p && isManual(p.method)) return p.status === "PAID" ? "verified by staff" : p.proofAt ? "proof uploaded – check the bank statement" : "awaiting bank transfer";
  if (!p || !p.providerOrderId) return "nothing to check";
  if (p.status === "CREATED" || p.status === "FAILED" || p.status === "EXPIRED") {
    if (p.provider === "RAZORPAY") {
      const r = await razorpay.orderPayments(p.providerOrderId);
      if (!r.ok) return `provider error: ${r.error}`;
      const good = r.value.items.find((x) => x.status === "captured" || x.status === "authorized");
      if (good) { const s = await settleRazorpayPayment(p.id, good.id, "reconciliation"); return s.ok ? "paid (found by check)" : `not paid (${s.reason})`; }
      return "no payment at provider";
    }
    if (p.provider === "PAYPAL") { const s = await settlePaypal(p.id, "reconciliation"); return s.ok ? "paid (found by check)" : `not paid (${s.reason})`; }
    const s = await settleStripeSession(p.id, "reconciliation");
    return s.ok ? "paid (found by check)" : `not paid (${s.reason})`;
  }
  let changed = 0;
  for (const ref of p.refunds.filter((x) => x.status === "PENDING" && x.providerRefundId)) {
    const r = p.provider === "RAZORPAY" ? await razorpay.fetchRefund(p.providerPaymentId!, ref.providerRefundId!)
      : p.provider === "PAYPAL" ? await paypal.getRefund(ref.providerRefundId!)
      : await stripeApi.fetchRefund(ref.providerRefundId!);
    if (!r.ok) continue;
    const st = String(r.value.status);
    if (st === "processed" || st === "succeeded" || st === "COMPLETED") { await refundUpdate(ref.providerRefundId!, "PROCESSED"); changed++; }
    if (st === "failed" || st === "canceled" || st === "FAILED" || st === "CANCELLED") { await refundUpdate(ref.providerRefundId!, "FAILED"); changed++; }
  }
  return changed ? `${changed} refund(s) updated` : "in step with provider";
}

/** Unpaid online orders past their hold: last check with the provider, then cancel and return the stock. */
export async function expireUnpaidOrders(now = new Date()) {
  const due = await db.order.findMany({
    where: { paymentMethod: { in: [...NON_COD_METHODS] }, status: "PENDING", paymentStatus: { in: ["PENDING", "FAILED"] }, paymentDueAt: { lt: now } },
    select: { id: true }, take: 20,
  });
  let cancelled = 0;
  for (const o of due) {
    const pays = await db.payment.findMany({ where: { kind: "ORDER", refId: o.id, status: { in: ["CREATED", "FAILED"] } } });
    // A bank transfer or PayID order whose customer uploaded proof waits for staff to check the statement.
    if (pays.some((p) => isManual(p.method) && p.proofAt)) continue;
    let paid = false;
    for (const p of pays) if ((await reconcilePayment(p.id)).startsWith("paid")) paid = true;
    if (paid) continue;
    for (const p of pays.filter((x) => x.provider === "STRIPE" && x.providerOrderId)) await stripeApi.expireSession(p.providerOrderId!);
    await db.payment.updateMany({ where: { kind: "ORDER", refId: o.id, status: { in: ["CREATED", "FAILED"] } }, data: { status: "EXPIRED" } });
    const manual = pays.some((p) => isManual(p.method));
    await cancelOrderAndRestock(o.id, null, manual ? "Bank transfer / PayID not received in time – stock released" : `Online payment not completed within ${PAYMENT_HOLD_MIN} minutes – stock released`);
    cancelled++;
  }
  return { checked: due.length, cancelled };
}

// ───────────── Bank transfer and PayID ─────────────

/**
 * Staff confirm a bank transfer or PayID payment after finding it on the bank statement (orders:manage, audited).
 * The amount must match the order; the bank's own transaction reference is required. An uploaded receipt is never
 * enough on its own: this is the only way a manual payment becomes paid.
 */
export async function verifyManualPayment(orderId: string, v: { amount: number; bankReference: string; receivedOn: string; note: string }, by: { uid: string; role: string }) {
  const p = await db.payment.findFirst({ where: { kind: "ORDER", refId: orderId, method: { in: ["BANK_TRANSFER", "PAYID"] }, status: { in: ["CREATED", "EXPIRED", "FAILED"] } }, orderBy: { createdAt: "desc" } });
  if (!p) return { ok: false as const, error: "noPayment" };
  if (!Number.isInteger(v.amount) || v.amount !== p.amount) return { ok: false as const, error: "amount", expected: p.amount };
  const ref = v.bankReference.trim().slice(0, 80);
  if (ref.length < 4) return { ok: false as const, error: "reference" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.receivedOn) || v.receivedOn > istNow().date) return { ok: false as const, error: "date" }; // India date, as the form allows (a UTC check refused today before 05:30)
  await db.payment.update({ where: { id: p.id }, data: { verifiedById: by.uid, verifiedAt: new Date(), verifyNote: `Received ${v.receivedOn}. ${v.note}`.trim().slice(0, 300) } });
  const m = await markPaid(p.id, ref, `bank statement checked by staff, received ${v.receivedOn}`);
  await audit({ uid: by.uid, role: by.role as never }, "MANUAL_PAYMENT_VERIFIED", "Order", orderId, { method: p.method, amount: p.amount, late: !!m.lateForCancelled });
  return { ok: true as const, lateForCancelled: !!m.lateForCancelled };
}

/** The customer's payment proof (already checked and encrypted by storeSealedUpload). Changes no payment status. */
export async function attachProof(orderId: string, stored: { storedName: string; mime: string }) {
  const p = await db.payment.findFirst({ where: { kind: "ORDER", refId: orderId, method: { in: ["BANK_TRANSFER", "PAYID"] }, status: { in: ["CREATED", "EXPIRED"] } }, orderBy: { createdAt: "desc" } });
  if (!p) return { ok: false as const };
  const o = await db.order.findUniqueOrThrow({ where: { id: orderId } });
  if (o.status !== "PENDING") return { ok: false as const };
  await db.payment.update({ where: { id: p.id }, data: { proofName: stored.storedName, proofMime: stored.mime, proofAt: new Date() } });
  await db.order.update({ where: { id: orderId }, data: { events: { create: { status: o.status, note: "Customer uploaded payment proof – check the bank statement before marking paid" } } } });
  await audit(null, "PAYMENT_PROOF_UPLOADED", "Order", orderId, { method: p.method });
  await staffAlert(`Payment proof uploaded – ${o.number}`, `Check the bank statement for ₹${p.amount} with reference ${p.reference} before marking order ${o.number} paid.`);
  return { ok: true as const, replaced: p.proofName };
}

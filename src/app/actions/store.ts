"use server";
import { limited } from "@/lib/rate-limit";
import { db } from "@/lib/db";
import { localizeRows } from "@/lib/content-i18n";
import { getSession } from "@/lib/auth";
import { priceCart, type CartLine } from "@/lib/pricing";
import { normaliseEmail, normaliseMobile, sendOtp, verifyOtp } from "@/lib/otp";
import { nextOrderNo } from "@/lib/ids";
import { notify } from "@/lib/notify";
import { audit } from "@/lib/audit";
import { inr, istNow, str } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { translateMessage } from "@/lib/messages-i18n";
import { codAvailable } from "@/lib/payment-options";
import { attachProof, confirmRazorpay, resumePaypal, resumeStripe, expireUnpaidOrders, methodLabel, methodReady, onlineProviderFor, PAYMENT_HOLD_MIN, proofTokenOk, startManual, manualPayLink, startPayment, type PayStart } from "@/lib/payments/service";
import { isManual, PAY_METHODS, type ManualMethod } from "@/lib/payments/methods";
import type { ProviderName } from "@/lib/payments/providers";
import { staffAlert } from "@/lib/staff-alerts";
import { storeSealedUpload } from "@/lib/files";
import { cancelOrderAndRestock } from "@/lib/orders";

function parseLines(raw: string): CartLine[] {
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.slice(0, 50).map((l) => ({ productId: String(l.productId), quantity: Number(l.quantity) || 1 }));
  } catch { return []; }
}

export async function quoteCart(lines: CartLine[], coupon?: string) {
  if (coupon && (await limited("coupon"))) coupon = undefined; // coupon guessing: price without it once over the limit
  const s = await getSession();
  const q = await priceCart(lines, coupon);
  // Product names in the shopper's language (prices and checks always come from the English record).
  const names = new Map((await localizeRows("product", q.items.map((i) => i.product))).map((p) => [p.id, p.name]));
  return {
    items: q.items.map((i) => ({
      productId: i.product.id, name: names.get(i.product.id) ?? i.product.name, slug: i.product.slug, quantity: i.quantity, stock: i.stock,
      price: i.product.price, mrp: i.product.mrp, requiresPrescription: i.product.requiresPrescription, restricted: i.product.restricted,
    })),
    subtotal: q.subtotal, mrpTotal: q.mrpTotal, savings: q.savings, discount: q.discount, coupon: q.coupon,
    shipping: q.shipping, tax: q.tax, total: q.total, hasRestricted: q.hasRestricted,
    loggedIn: s?.role === "PATIENT",
  };
}

export type CheckoutState = null | { error: string } | { ok: true; number: string; total: number; guest: boolean }
  | { pay: PayStart; orderId: string; number: string; total: number; guest: boolean };

export async function placeOrder(_: CheckoutState, fd: FormData): Promise<CheckoutState> {
  const s = await getSession();
  const t = await getT();
  const wait = await limited("order");
  if (wait) return { error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const lines = parseLines(str(fd, "lines"));
  if (!lines.length) return { error: t("cart.err.empty") };
  const q = await priceCart(lines, str(fd, "coupon"));
  if (!q.items.length) return { error: t("cart.err.noneAvailable") };
  for (const i of q.items) if (i.quantity > i.stock) return { error: t("cart.err.onlyStock", { count: i.stock, name: i.product.name }) };

  const isPatient = s?.role === "PATIENT";
  const patient = isPatient ? await db.patient.findUnique({ where: { userId: s!.uid } }) : null;

  // Prescription products can never be sold (SRS v1.3): priceCart() never returns them. "Registered customers
  // only" products still need an account.
  if (!isPatient && q.hasRestricted)
    return { error: t("cart.err.restricted") };

  const name = str(fd, "name"), line1 = str(fd, "line1"), city = str(fd, "city"), state = str(fd, "state"), pinCode = str(fd, "pinCode");
  if (!name || !line1 || !city || !state || !/^\d{6}$/.test(pinCode)) return { error: t("cart.err.address") };
  let mobile: string | null;
  const email = normaliseEmail(str(fd, "email"));
  if (isPatient) {
    mobile = normaliseMobile(str(fd, "mobile")) ?? patient!.mobile;
    if (str(fd, "email") && !email) return { error: t("cart.err.email") };
  } else {
    mobile = normaliseMobile(str(fd, "mobile"));
    if (!mobile) return { error: t("cart.err.mobile") };
    if (!email) return { error: t("cart.err.email") };
    const v = await verifyOtp(email, "GUEST_ORDER", str(fd, "otp"));
    if (!v.ok) return { error: translateMessage(await getT(), v.error) };
  }
  // Payment: cash on delivery (per-country switch and limit, Admin › Countries) or one of the methods switched on for
  // the country and ready on this server (src/lib/payments/methods.ts). "ONLINE" = the first ready card gateway.
  const chosen = str(fd, "paymentMethod") || "COD";
  let paymentMethod = "COD";
  let gatewayMode: "TEST" | "LIVE" | null = null;
  if (chosen === "COD") {
    const cod = await codAvailable(q.total);
    if (!cod.ok) return { error: cod.reason === "off" ? t("cart.err.codOff") : t("cart.err.codLimit", { limit: inr(cod.limit ?? 0) }) };
  } else {
    const want = chosen === "ONLINE" ? (await onlineProviderFor())?.provider : (PAY_METHODS as readonly string[]).includes(chosen) ? chosen : undefined;
    const ready = want ? await methodReady(want) : null;
    if (!want || !ready) return { error: t("cart.err.onlineUnavailable") };
    paymentMethod = want;
    gatewayMode = ready.mode === "MANUAL" ? null : ready.mode;
  }
  const online = gatewayMode ? { provider: paymentMethod as ProviderName, mode: gatewayMode } : null;
  const manual = isManual(paymentMethod) ? (paymentMethod as ManualMethod) : null;
  const waiting = !!online || !!manual;
  // Stock held by unpaid online orders whose time ran out is released first.
  await expireUnpaidOrders().catch(() => undefined);
  const number = await nextOrderNo();

  try {
    const order = await db.$transaction(async (tx) => {
      const o = await tx.order.create({
        data: {
          number, userId: isPatient ? s!.uid : null, patientId: patient?.id ?? null, isGuest: !isPatient,
          name, mobile: mobile!, email, emailVerified: !isPatient, line1, line2: str(fd, "line2") || null, city, state, pinCode,
          subtotal: q.subtotal, discount: q.discount, shipping: q.shipping, tax: q.tax, total: q.total, couponCode: q.coupon,
          paymentMethod, paymentStatus: "PENDING", status: waiting ? "PENDING" : "CONFIRMED",
          paymentDueAt: online ? new Date(Date.now() + PAYMENT_HOLD_MIN * 60_000) : null, // manual methods: set by startManual()
          events: { create: [online ? { status: "PENDING", note: `Order placed – awaiting online payment (${online.provider}${online.mode === "TEST" ? ", TEST" : ""})` }
            : manual ? { status: "PENDING", note: `Order placed – awaiting ${methodLabel(manual)} with reference ${number}` } : { status: "CONFIRMED", note: "Order placed" }] },
        },
      });
      // Allocate stock first-expiry-first-out from non-expired batches.
      for (const i of q.items) {
        let need = i.quantity;
        const batches = await tx.productBatch.findMany({ where: { productId: i.product.id, quantity: { gt: 0 }, expiryDate: { gt: istNow().date } }, orderBy: { expiryDate: "asc" } });
        for (const b of batches) {
          if (need <= 0) break;
          const take = Math.min(need, b.quantity);
          const upd = await tx.productBatch.updateMany({ where: { id: b.id, quantity: { gte: take } }, data: { quantity: { decrement: take } } });
          if (upd.count !== 1) throw new Error("STOCK");
          await tx.stockMovement.create({ data: { productId: i.product.id, batchId: b.id, change: -take, reason: "SALE", refId: o.id } });
          await tx.orderItem.create({ data: { orderId: o.id, productId: i.product.id, batchNo: b.batchNo, name: i.product.name, quantity: take, mrp: i.product.mrp, price: i.product.price } });
          need -= take;
        }
        if (need > 0) throw new Error("STOCK");
      }
      return o;
    });
    await audit(s, "ORDER_PLACED", "Order", order.id, { guest: !isPatient, payment: paymentMethod });
    if (online) {
      // The confirmation is sent only once the provider confirms the payment (src/lib/payments/service.ts).
      const started = await startPayment(order, online.provider, online.mode);
      if (!started.ok) {
        await cancelOrderAndRestock(order.id, null, "Online payment could not be started – stock released");
        return { error: t("cart.err.payStartFailed") };
      }
      return { pay: started.pay, orderId: order.id, number, total: q.total, guest: !isPatient };
    }
    if (manual) {
      const pay = await startManual(order, manual);
      const due = new Date(pay.dueAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
      if (email) await notify({ category: "RECEIPTS", email, channel: "EMAIL", subject: t("messages.email.payInstructionsSubject", { number }), message: t("messages.email.payInstructions", { number, amount: inr(q.total), method: methodLabel(manual), due, link: manualPayLink(order.id) }), locale: await getLocale() });
      await staffAlert(`New order – ${number} (awaiting ${methodLabel(manual)})`, `Order ${number}, ${inr(q.total)}, waiting for ${methodLabel(manual)} with reference ${number} until ${due}.`);
      return { pay, orderId: order.id, number, total: q.total, guest: !isPatient };
    }
    await staffAlert(`New order – ${number} (cash on delivery)`, `Order ${number}, ${inr(q.total)}, cash on delivery.`);
    await notify({ category: "ORDERS", mobile: mobile!, email: email ?? undefined, channel: "SMS", subject: t("messages.email.orderPlacedSubject"), message: t("messages.email.orderPlaced", { number }), template: "ORDER_PLACED", vars: { number }, locale: await getLocale() });
    return { ok: true, number, total: q.total, guest: !isPatient };
  } catch (e) {
    if (e instanceof Error && e.message === "STOCK") return { error: t("cart.err.stockChanged") };
    throw e;
  }
}

/**
 * Razorpay Checkout finished in the browser: the reply is checked here (signature, then the payment fetched from
 * Razorpay). The webhook confirms the same payment independently, whichever arrives first.
 */
export async function confirmOnlinePayment(orderId: string, reply: { razorpay_order_id?: string; razorpay_payment_id?: string; razorpay_signature?: string }) {
  if (await limited("codeCheck")) return { ok: false as const };
  const r = await confirmRazorpay(String(orderId).slice(0, 40), {
    razorpay_order_id: String(reply?.razorpay_order_id ?? "").slice(0, 60),
    razorpay_payment_id: String(reply?.razorpay_payment_id ?? "").slice(0, 60),
    razorpay_signature: String(reply?.razorpay_signature ?? "").slice(0, 200),
  });
  // Paid after the order was already cancelled (hold ran out): not a confirmed order; staff refund it.
  return { ok: r.ok && !r.lateForCancelled, late: r.ok && r.lateForCancelled };
}

/**
 * Bank transfer / PayID: the customer uploads proof of the transfer (PDF or photo, checked and encrypted). Allowed to the
 * signed-in owner of the order or to whoever has the order's proof token (shown on the confirmation page). The proof
 * never marks the order paid; staff do that after checking the bank statement.
 */
export async function uploadPaymentProof(_: { error?: string; message?: string } | null, fd: FormData): Promise<{ error?: string; message?: string }> {
  const t = await getT();
  if (await limited("upload")) return { error: t("messages.slowDown", { minutes: 1 }) };
  const orderId = str(fd, "orderId").slice(0, 40);
  const s = await getSession();
  const o = await db.order.findUnique({ where: { id: orderId }, select: { id: true, userId: true } });
  const allowed = !!o && ((s?.role === "PATIENT" && o.userId === s.uid) || proofTokenOk(orderId, str(fd, "token")));
  if (!allowed) return { error: t("cart.proof.notAllowed") };
  const stored = await storeSealedUpload(fd.get("proof") as File | null);
  if ("error" in stored) return { error: t(`cart.proof.${stored.error}`) };
  const r = await attachProof(orderId, stored);
  if (!r.ok) { const { removeUpload } = await import("@/lib/files"); await removeUpload(stored.storedName); return { error: t("cart.proof.closed") }; }
  if (r.replaced) { const { removeUpload } = await import("@/lib/files"); await removeUpload(r.replaced); }
  return { message: t("cart.proof.received") };
}

/** Stripe: back to the provider's page for an order still waiting for payment. */
export async function resumeStripePayment(orderId: string) {
  if (await limited("codeCheck")) return { url: null };
  const id = String(orderId).slice(0, 40);
  return { url: (await resumeStripe(id)) ?? (await resumePaypal(id)) };
}

// Order tracking for guests: order number + a code sent to the email on the order.
export async function requestTrackOtp(number: string, emailRaw: string) {
  const email = normaliseEmail(emailRaw);
  if (!email) return { ok: false, error: (await getT())("cart.err.email") };
  const wait = await limited("otp");
  if (wait) return { ok: false, error: (await getT())("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const o = await db.order.findUnique({ where: { number: number.trim().toUpperCase() } });
  // Same response whether or not the order exists, to avoid leaking order data.
  if (!o || o.email?.toLowerCase() !== email) return { ok: true, devOtp: undefined };
  const r = await sendOtp(email, "TRACK_ORDER");
  return r.ok ? { ok: true, devOtp: r.devOtp } : { ok: false, error: translateMessage(await getT(), r.error) };
}

export async function trackOrder(number: string, emailRaw: string, code: string) {
  const t = await getT();
  const email = normaliseEmail(emailRaw);
  if (!email) return { error: t("cart.err.invalidEmail") };
  const v = await verifyOtp(email, "TRACK_ORDER", code);
  if (!v.ok) return { error: translateMessage(await getT(), v.error) };
  const o = await db.order.findUnique({ where: { number: number.trim().toUpperCase() }, include: { items: true, events: { orderBy: { createdAt: "asc" } } } });
  if (!o || o.email?.toLowerCase() !== email) return { error: t("cart.err.notFound") };
  return {
    order: {
      number: o.number, status: o.status, paymentStatus: o.paymentStatus, total: o.total, courier: o.courier, trackingNo: o.trackingNo,
      items: o.items.map((i) => ({ name: i.name, quantity: i.quantity })),
      events: o.events.map((e) => ({ status: e.status, note: e.note, at: e.createdAt.toISOString() })),
    },
  };
}

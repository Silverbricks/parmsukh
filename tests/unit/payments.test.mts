// Online payments (Release 2, 17 Dec 2026): Razorpay and Stripe against the local stand-ins (tests/helpers/fake-pay.mjs).
// Throwaway SQLite database; TEST keys only; no request reaches a real provider and no real money can move.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { createTestDb } from "../helpers/db.mjs";
import { FAKE_KEY, startFakeResend } from "../helpers/fake-resend.mjs";
import { FAKE_PAY, signRazorpayWebhook, signStripeWebhook } from "../helpers/fake-pay.mjs";

const PORT = 2653;
const BASE = `http://127.0.0.1:${PORT}`;
const { url } = createTestDb("payments");
const PAY_ENV = {
  RAZORPAY_KEY_ID: FAKE_PAY.rzpKeyId, RAZORPAY_KEY_SECRET: FAKE_PAY.rzpSecret, RAZORPAY_WEBHOOK_SECRET: FAKE_PAY.rzpWebhookSecret, RAZORPAY_API_BASE: BASE,
  STRIPE_SECRET_KEY: FAKE_PAY.stripeKey, STRIPE_WEBHOOK_SECRET: FAKE_PAY.stripeWebhookSecret, STRIPE_API_BASE: BASE,
};
Object.assign(process.env, {
  DATABASE_URL: url, AUTH_SECRET: "test-secret-0123456789abcdef0123456789abcdef", DEV_SHOW_OTP: "false", APP_URL: "http://localhost:3999",
  RESEND_API_KEY: FAKE_KEY, RESEND_FROM_EMAIL: "Parmsukh <noreply@parmsukh.com>", RESEND_API_BASE: BASE,
  PAYMENTS_ALLOW_TEST: "on", ...PAY_ENV,
});
const mails: { subject: string; text: string; to: string }[] = [];
const server = await startFakeResend(PORT, (m: { subject: string; text: string; to: string }) => mails.push(m));
const { db } = await import("../../src/lib/db.ts");
const prov = await import("../../src/lib/payments/providers.ts");
const svc = await import("../../src/lib/payments/service.ts");
const { allowedNextStatuses } = await import("../../src/lib/order-flow.ts");
after(async () => { await db.$disconnect(); server.close(); });

const post = (path: string, body: unknown) => fetch(`${BASE}${path}`, { method: "POST", body: JSON.stringify(body) }).then((r) => r.json());
function withEnv<T>(vars: Record<string, string | undefined>, fn: () => T) {
  const old = Object.fromEntries(Object.keys(vars).map((k) => [k, process.env[k]]));
  for (const [k, v] of Object.entries(vars)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  try { return fn(); } finally { for (const [k, v] of Object.entries(old)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; } }
}
async function withEnvAsync<T>(vars: Record<string, string | undefined>, fn: () => Promise<T>) {
  const old = Object.fromEntries(Object.keys(vars).map((k) => [k, process.env[k]]));
  for (const [k, v] of Object.entries(vars)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  try { return await fn(); } finally { for (const [k, v] of Object.entries(old)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; } }
}

// One product with one batch; every test order takes 2 from it, as checkout does.
await db.country.create({ data: { code: "IN", name: "India", enabled: true, emergencyNumber: "112", currency: "INR", paymentProvider: "RAZORPAY" } });
const cat = await db.category.create({ data: { slug: "test", name: "TEST" } });
const product = await db.product.create({ data: { slug: "test-tonic", sku: "TEST-1", name: "TEST tonic", brand: "TEST", manufacturer: "TEST", categoryId: cat.id, system: "HERBAL", description: "TEST", packSize: "1", mrp: 600, price: 500 } });
await db.productBatch.create({ data: { productId: product.id, batchNo: "B1", mfgDate: "2026-01", expiryDate: "2028-01", quantity: 50 } });
const stock = async () => (await db.productBatch.findFirstOrThrow({ where: { productId: product.id } })).quantity;
let n = 0;
async function order(method: "RAZORPAY" | "STRIPE", extra: Record<string, unknown> = {}) {
  await db.productBatch.updateMany({ where: { productId: product.id }, data: { quantity: { decrement: 2 } } });
  return db.order.create({ data: {
    number: `ORD-T${String(++n).padStart(4, "0")}`, name: "TEST Buyer", mobile: "9800000001", email: `buyer${n}@example.com`, line1: "1 Test Road", city: "Bathinda", state: "Punjab", pinCode: "151001",
    subtotal: 1000, total: 1000, paymentMethod: method, status: "PENDING", paymentDueAt: new Date(Date.now() + 30 * 60_000),
    items: { create: { productId: product.id, batchNo: "B1", name: "TEST tonic", quantity: 2, mrp: 600, price: 500 } }, ...extra,
  } });
}
const start = async (o: { id: string; number: string; total: number; name: string; email: string | null; mobile: string }, p: "RAZORPAY" | "STRIPE") => {
  const r = await svc.startPayment(o, p, "TEST");
  assert.ok(r.ok, "payment started");
  return r.pay;
};
const audits = (action: string, entityId: string) => db.auditLog.count({ where: { action, entityId } });

describe("settings: test and live keys", () => {
  test("test keys need PAYMENTS_ALLOW_TEST, live keys need PAYMENTS_LIVE; nothing set means off", () => {
    assert.deepEqual(prov.usable("RAZORPAY"), { ok: true, mode: "TEST" });
    withEnv({ PAYMENTS_ALLOW_TEST: undefined }, () => assert.deepEqual(prov.usable("RAZORPAY"), { ok: false, reason: "testNotAllowed" }));
    withEnv({ RAZORPAY_KEY_ID: "rzp_live_ABC", PAYMENTS_LIVE: undefined }, () => assert.deepEqual(prov.usable("RAZORPAY"), { ok: false, reason: "liveNotEnabled" }));
    withEnv({ RAZORPAY_KEY_ID: "rzp_live_ABC", PAYMENTS_LIVE: "on" }, () => assert.deepEqual(prov.usable("RAZORPAY"), { ok: true, mode: "LIVE" }));
    withEnv({ STRIPE_SECRET_KEY: undefined }, () => assert.deepEqual(prov.usable("STRIPE"), { ok: false, reason: "notConfigured" }));
    withEnv({ RAZORPAY_WEBHOOK_SECRET: undefined }, () => {
      assert.deepEqual(prov.usable("RAZORPAY"), { ok: false, reason: "notConfigured" }, "no webhook secret, no payments");
      assert.match(prov.paymentConfigProblems().join(" "), /must all be set/);
    });
    withEnv({ STRIPE_SECRET_KEY: "pk_test_123" }, () => assert.match(prov.paymentConfigProblems().join(" "), /publishable key/));
  });

  test("the country's provider is used only when it may take payments", async () => {
    assert.deepEqual(await svc.onlineProviderFor("IN"), { provider: "RAZORPAY", mode: "TEST" });
    await withEnvAsync({ PAYMENTS_ALLOW_TEST: undefined }, async () => assert.equal(await svc.onlineProviderFor("IN"), null));
    await db.country.update({ where: { code: "IN" }, data: { paymentProvider: "" } });
    assert.equal(await svc.onlineProviderFor("IN"), null);
    await db.country.update({ where: { code: "IN" }, data: { paymentProvider: "RAZORPAY" } });
  });

  test("error text never carries keys or long numbers", () => {
    const s = prov.safeError("Bad key rzp_test_FAKE00000000001 and sk_live_abcDEF123 card 4111111111111111");
    assert.ok(!s.includes("rzp_test_") && !s.includes("sk_live_") && !s.includes("4111111111111111"), s);
  });
});

describe("signatures", () => {
  test("Razorpay checkout reply and webhook", () => {
    const sig = createHmac("sha256", FAKE_PAY.rzpSecret).update("order_1|pay_1").digest("hex");
    assert.equal(prov.razorpay.checkoutSignatureOk("order_1", "pay_1", sig), true);
    assert.equal(prov.razorpay.checkoutSignatureOk("order_1", "pay_2", sig), false, "signature for another payment");
    assert.equal(prov.razorpay.checkoutSignatureOk("order_1", "pay_1", "zz"), false, "not hex");
    assert.equal(prov.razorpay.webhookSignatureOk("{}", signRazorpayWebhook("{}")), true);
    assert.equal(prov.razorpay.webhookSignatureOk("{ }", signRazorpayWebhook("{}")), false, "body changed");
  });

  test("Stripe webhook: right secret, within 5 minutes", () => {
    const raw = '{"id":"evt_1"}';
    assert.equal(prov.stripeApi.webhookSignatureOk(raw, signStripeWebhook(raw)), true);
    assert.equal(prov.stripeApi.webhookSignatureOk(raw, signStripeWebhook(raw, Math.floor(Date.now() / 1000) - 600)), false, "too old");
    assert.equal(prov.stripeApi.webhookSignatureOk(raw + " ", signStripeWebhook(raw)), false);
    assert.equal(prov.stripeApi.webhookSignatureOk(raw, `t=${Math.floor(Date.now() / 1000)},v1=deadbeef,${signStripeWebhook(raw).split(",")[1]}`), true, "any v1 may match (key rolling)");
    assert.equal(prov.stripeApi.webhookSignatureOk(raw, ""), false);
  });
});

describe("Razorpay", () => {
  test("paid only after the server checks the signature and the payment; a second confirmation changes nothing", async () => {
    const o = await order("RAZORPAY");
    const pay = await start(o, "RAZORPAY");
    assert.equal(pay.kind, "razorpay");
    if (pay.kind !== "razorpay") return;
    assert.equal(pay.amount, 100_000, "₹1000 in paise, from the database total");
    assert.equal(pay.test, true);
    const reply = await post("/__rzp/pay", { order_id: pay.providerOrderId, key: pay.keyId, outcome: "success" });

    assert.deepEqual(await svc.confirmRazorpay(o.id, { ...reply, razorpay_signature: "0".repeat(64) }), { ok: false, reason: "signature" });
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: o.id } })).paymentStatus, "PENDING", "a forged browser reply marks nothing paid");
    assert.equal(await audits("PAYMENT_SIGNATURE_REJECTED", o.id), 1);

    const other = await order("RAZORPAY");
    assert.deepEqual(await svc.confirmRazorpay(other.id, reply), { ok: false, reason: "mismatch" }, "a payment for another order is refused");

    const mailsBefore = mails.length;
    assert.deepEqual(await svc.confirmRazorpay(o.id, reply), { ok: true, lateForCancelled: false });
    const paid = await db.order.findUniqueOrThrow({ where: { id: o.id } });
    assert.equal(paid.paymentStatus, "PAID");
    assert.equal(paid.status, "CONFIRMED");
    assert.equal(paid.paymentDueAt, null);
    const p = await db.payment.findFirstOrThrow({ where: { refId: o.id } });
    assert.equal(p.status, "PAID");
    assert.equal(p.mode, "TEST");
    assert.equal(p.providerPaymentId, reply.razorpay_payment_id);

    assert.deepEqual(await svc.confirmRazorpay(o.id, reply), { ok: true, lateForCancelled: false });
    const r = await svc.handleWebhook("RAZORPAY", JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id: reply.razorpay_payment_id, order_id: pay.providerOrderId } } } }),
      new Headers({ "x-razorpay-signature": "", "x-razorpay-event-id": "evt_x" }));
    assert.equal(r.status, 400, "unsigned webhook refused");
    assert.equal(await audits("PAYMENT_RECEIVED", o.id), 1, "recorded once");
    assert.equal(mails.length - mailsBefore, 1, "one confirmation email");
  });

  test("a payment that is only authorised is captured by the server", async () => {
    const o = await order("RAZORPAY");
    const pay = await start(o, "RAZORPAY");
    if (pay.kind !== "razorpay") return;
    const reply = await post("/__rzp/pay", { order_id: pay.providerOrderId, key: pay.keyId, outcome: "authorize" });
    assert.equal((await svc.confirmRazorpay(o.id, reply)).ok, true);
    const state = await fetch(`${BASE}/__pay/state`).then((x) => x.json());
    assert.equal(state.rzpPayments.find((x: { id: string }) => x.id === reply.razorpay_payment_id).status, "captured");
  });

  test("webhook: signed, applied once, repeats change nothing; failures are recorded", async () => {
    const o = await order("RAZORPAY");
    const pay = await start(o, "RAZORPAY");
    if (pay.kind !== "razorpay") return;
    const failed = await post("/__rzp/pay", { order_id: pay.providerOrderId, key: pay.keyId, outcome: "fail" });
    const fbody = JSON.stringify({ event: "payment.failed", payload: { payment: { entity: { id: failed.payment_id, order_id: pay.providerOrderId, error_description: "Declined" } } } });
    assert.deepEqual(await svc.handleWebhook("RAZORPAY", fbody, new Headers({ "x-razorpay-signature": signRazorpayWebhook(fbody), "x-razorpay-event-id": "evt_fail_1" })), { status: 200, outcome: "failed" });
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: o.id } })).paymentStatus, "FAILED");

    // The customer tries again in the same window and pays.
    const reply = await post("/__rzp/pay", { order_id: pay.providerOrderId, key: pay.keyId, outcome: "success" });
    const body = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id: reply.razorpay_payment_id, order_id: pay.providerOrderId } } } });
    const h = new Headers({ "x-razorpay-signature": signRazorpayWebhook(body), "x-razorpay-event-id": "evt_cap_1" });
    assert.deepEqual(await svc.handleWebhook("RAZORPAY", body, h), { status: 200, outcome: "paid" });
    assert.deepEqual(await svc.handleWebhook("RAZORPAY", body, h), { status: 200, outcome: "duplicate" });
    assert.equal(await db.paymentEvent.count({ where: { provider: "RAZORPAY", eventId: "evt_cap_1" } }), 1);
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: o.id } })).paymentStatus, "PAID");
    assert.equal(await audits("PAYMENT_RECEIVED", o.id), 1);
  });

  test("refunds: partial, more than is left refused, pending until the provider confirms, then full", async () => {
    const o = await order("RAZORPAY");
    const pay = await start(o, "RAZORPAY");
    if (pay.kind !== "razorpay") return;
    await svc.confirmRazorpay(o.id, await post("/__rzp/pay", { order_id: pay.providerOrderId, key: pay.keyId, outcome: "success" }));
    const staff = { uid: "staff-test", role: "SUPER_ADMIN" };

    assert.deepEqual(await svc.refundOrder(o.id, 300, "TEST partial", staff), { ok: true, processed: true });
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: o.id } })).paymentStatus, "PARTLY_REFUNDED");
    assert.deepEqual(await svc.refundOrder(o.id, 701, "TEST too much", staff), { ok: false, error: "amount", left: 700 });
    assert.deepEqual(await svc.refundOrder(o.id, 0, "TEST zero", staff), { ok: false, error: "amount", left: 700 });

    await post("/__pay", { refundStatus: "pending" });
    assert.deepEqual(await svc.refundOrder(o.id, 700, "TEST rest", staff), { ok: true, processed: false });
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: o.id } })).paymentStatus, "PARTLY_REFUNDED", "not refunded until confirmed");
    assert.deepEqual(await svc.refundOrder(o.id, 1, "TEST nothing left", staff), { ok: false, error: "amount", left: 0 }, "a pending refund counts");
    const pending = await db.refund.findFirstOrThrow({ where: { orderId: o.id, status: "PENDING" } });
    await post(`/__pay/refund/${pending.providerRefundId}`, { status: "processed" });
    const p = await db.payment.findFirstOrThrow({ where: { refId: o.id } });
    assert.equal(await svc.reconcilePayment(p.id), "1 refund(s) updated");
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: o.id } })).paymentStatus, "REFUNDED");
    assert.equal(await svc.reconcilePayment(p.id), "in step with provider");
    // The provider's webhook for the same refund arrives later: nothing changes twice.
    const body = JSON.stringify({ event: "refund.processed", payload: { refund: { entity: { id: pending.providerRefundId, status: "processed" } } } });
    assert.deepEqual(await svc.handleWebhook("RAZORPAY", body, new Headers({ "x-razorpay-signature": signRazorpayWebhook(body), "x-razorpay-event-id": "evt_rf_1" })), { status: 200, outcome: "refund unchanged" });
    const told = await db.notification.findMany({ where: { email: o.email!, subject: "Refund processed" } });
    assert.equal(told.length, 2, "customer told about each processed refund, once");
    assert.equal(told.every((x) => x.status === "SENT"), true);
    await post("/__pay", { refundStatus: "processed" });
  });

  test("a refund the provider refuses is recorded as failed and the money stays refundable", async () => {
    const o = await order("RAZORPAY");
    const pay = await start(o, "RAZORPAY");
    if (pay.kind !== "razorpay") return;
    await svc.confirmRazorpay(o.id, await post("/__rzp/pay", { order_id: pay.providerOrderId, key: pay.keyId, outcome: "success" }));
    await post("/__pay", { refundStatus: "fail" });
    const r = await svc.refundOrder(o.id, 1000, "TEST", { uid: "staff-test", role: "SUPER_ADMIN" });
    await post("/__pay", { refundStatus: "processed" });
    assert.equal(r.ok, false);
    assert.equal((await db.refund.findFirstOrThrow({ where: { orderId: o.id } })).status, "FAILED");
    assert.deepEqual(await svc.refundOrder(o.id, 1000, "TEST again", { uid: "staff-test", role: "SUPER_ADMIN" }), { ok: true, processed: true });
  });
});

describe("Stripe", () => {
  test("the return page proves nothing: paid only when Stripe says the session is paid; webhook repeats ignored; refund", async () => {
    const o = await order("STRIPE");
    const pay = await start(o, "STRIPE");
    assert.equal(pay.kind, "redirect");
    if (pay.kind !== "redirect") return;
    const sessionId = pay.url.split("/").pop()!;
    const state = await fetch(`${BASE}/__pay/state`).then((x) => x.json());
    const s = state.sessions.find((x: { id: string }) => x.id === sessionId);
    assert.equal(s.amount_total, 100_000);
    assert.equal(s.line_name, `PARMSUKH order ${o.number}`, "only the order number goes to the provider");

    assert.deepEqual(await svc.confirmStripeSession(o.id, sessionId), { ok: false, reason: "notPaid" }, "visiting the success address before paying");
    assert.deepEqual(await svc.confirmStripeSession(o.id, "cs_test_other"), { ok: false, reason: "mismatch" });
    assert.equal(await svc.resumeStripe(o.id), pay.url, "the customer can go back to the open page");

    const done = await fetch(`${BASE}/stripe/pay/${sessionId}/complete`, { method: "POST", redirect: "manual" });
    assert.equal(done.status, 303);
    assert.match(done.headers.get("location")!, new RegExp(`/checkout/return\\?order=${o.id}&session_id=${sessionId}$`));

    const body = JSON.stringify({ id: "evt_stripe_1", type: "checkout.session.completed", data: { object: { id: sessionId } } });
    assert.deepEqual(await svc.handleWebhook("STRIPE", body, new Headers({ "stripe-signature": signStripeWebhook(body) })), { status: 200, outcome: "paid" });
    assert.deepEqual(await svc.handleWebhook("STRIPE", body, new Headers({ "stripe-signature": signStripeWebhook(body) })), { status: 200, outcome: "duplicate" });
    assert.deepEqual(await svc.confirmStripeSession(o.id, sessionId), { ok: true, lateForCancelled: false }, "the return page afterwards is harmless");
    assert.equal(await audits("PAYMENT_RECEIVED", o.id), 1);
    assert.equal(await svc.resumeStripe(o.id), null);

    assert.deepEqual(await svc.refundOrder(o.id, 1000, "TEST", { uid: "staff-test", role: "SUPER_ADMIN" }), { ok: true, processed: true });
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: o.id } })).paymentStatus, "REFUNDED");
  });

  test("a session for a different amount is refused", async () => {
    const o = await order("STRIPE");
    const pay = await start(o, "STRIPE");
    if (pay.kind !== "redirect") return;
    const sessionId = pay.url.split("/").pop()!;
    await db.payment.updateMany({ where: { refId: o.id }, data: { amount: 999 } }); // as if the order had been changed
    await fetch(`${BASE}/stripe/pay/${sessionId}/complete`, { method: "POST", redirect: "manual" });
    assert.deepEqual(await svc.confirmStripeSession(o.id, sessionId), { ok: false, reason: "mismatch" });
    assert.equal(await audits("PAYMENT_MISMATCH", o.id), 1);
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: o.id } })).paymentStatus, "PENDING");
  });
});

describe("holding stock for 30 minutes", () => {
  test("unpaid orders past their hold are cancelled and their stock returned; one paid at the provider is kept", async () => {
    // Orders left waiting by earlier tests are not part of this one.
    await db.order.updateMany({ where: { status: "PENDING" }, data: { paymentDueAt: new Date(Date.now() + 120 * 60_000) } });
    const unpaid = await order("RAZORPAY");
    const unpaidPay = await start(unpaid, "RAZORPAY");
    const stripeUnpaid = await order("STRIPE");
    await start(stripeUnpaid, "STRIPE");
    const paidSilently = await order("RAZORPAY");
    const pp = await start(paidSilently, "RAZORPAY");
    if (pp.kind !== "razorpay" || unpaidPay.kind !== "razorpay") return;
    await post("/__rzp/pay", { order_id: pp.providerOrderId, key: pp.keyId, outcome: "success" }); // paid, but the browser never reported back
    const notDue = await order("RAZORPAY");
    await start(notDue, "RAZORPAY");
    const before = await stock();

    const later = new Date(Date.now() + 31 * 60_000);
    await db.order.updateMany({ where: { id: notDue.id }, data: { paymentDueAt: new Date(Date.now() + 60 * 60_000) } });
    const r = await svc.expireUnpaidOrders(later);
    assert.equal(r.cancelled, 2);
    for (const id of [unpaid.id, stripeUnpaid.id]) {
      const o = await db.order.findUniqueOrThrow({ where: { id } });
      assert.equal(o.status, "CANCELLED");
      assert.equal((await db.payment.findFirstOrThrow({ where: { refId: id } })).status, "EXPIRED");
    }
    assert.equal(await stock(), before + 4, "stock of both cancelled orders returned");
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: paidSilently.id } })).paymentStatus, "PAID", "found paid by the last check");
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: notDue.id } })).status, "PENDING");
    const state = await fetch(`${BASE}/__pay/state`).then((x) => x.json());
    assert.equal(state.sessions.find((x: { client_reference_id: string }) => x.client_reference_id === stripeUnpaid.id).status, "expired", "Stripe page closed too");

    // The customer pays on the old window after all: recorded, and the cancelled order is flagged for a refund.
    const late = await post("/__rzp/pay", { order_id: unpaidPay.providerOrderId, key: unpaidPay.keyId, outcome: "success" });
    assert.deepEqual(await svc.confirmRazorpay(unpaid.id, late), { ok: true, lateForCancelled: true });
    const o = await db.order.findUniqueOrThrow({ where: { id: unpaid.id } });
    assert.equal(o.status, "CANCELLED");
    assert.equal(o.paymentStatus, "REFUND_REQUESTED");
    assert.equal(await audits("PAYMENT_AFTER_CANCEL", unpaid.id), 1);
  });
});

describe("order workflow", () => {
  test("online orders cannot be confirmed or sent by hand before payment; others follow the usual steps", () => {
    assert.deepEqual(allowedNextStatuses({ status: "PENDING", paymentMethod: "RAZORPAY", paymentStatus: "PENDING" }), ["CANCELLED"]);
    assert.deepEqual(allowedNextStatuses({ status: "PENDING", paymentMethod: "STRIPE", paymentStatus: "FAILED" }), ["CANCELLED"]);
    assert.deepEqual(allowedNextStatuses({ status: "PENDING", paymentMethod: "COD", paymentStatus: "PENDING" }), ["CONFIRMED", "CANCELLED"]);
    assert.deepEqual(allowedNextStatuses({ status: "CONFIRMED", paymentMethod: "RAZORPAY", paymentStatus: "PAID" }), ["PROCESSING", "DISPATCHED", "CANCELLED"]);
    assert.deepEqual(allowedNextStatuses({ status: "DELIVERED", paymentMethod: "RAZORPAY", paymentStatus: "REFUNDED" }), ["RETURN_REQUESTED", "RETURNED"]);
    assert.deepEqual(allowedNextStatuses({ status: "CANCELLED", paymentMethod: "COD", paymentStatus: "PENDING" }), []);
    assert.deepEqual(allowedNextStatuses({ status: "DISPATCHED", paymentMethod: "COD", paymentStatus: "PENDING" }), ["DELIVERED", "RETURNED"], "no cancelling once sent");
  });
});

// Payment methods per country, PayPal, bank transfer and PayID (Release 3, Master Completion Directive 17 Dec 2026).
// Throwaway SQLite database; PayPal against the local stand-in (tests/helpers/fake-pay.mjs). No real provider, no real money.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createTestDb } from "../helpers/db.mjs";
import { FAKE_KEY, startFakeResend } from "../helpers/fake-resend.mjs";
import { FAKE_PAY, signPaypalWebhook } from "../helpers/fake-pay.mjs";

const PORT = 2654;
const BASE = `http://127.0.0.1:${PORT}`;
const { url } = createTestDb("payments-methods");
Object.assign(process.env, {
  DATABASE_URL: url, AUTH_SECRET: "test-secret-0123456789abcdef0123456789abcdef", DEV_SHOW_OTP: "false", APP_URL: "http://localhost:3999",
  RESEND_API_KEY: FAKE_KEY, RESEND_FROM_EMAIL: "Parmsukh <noreply@parmsukh.com>", RESEND_API_BASE: BASE,
  PAYMENTS_ALLOW_TEST: "on",
  PAYPAL_CLIENT_ID: FAKE_PAY.ppClientId, PAYPAL_CLIENT_SECRET: FAKE_PAY.ppSecret, PAYPAL_WEBHOOK_ID: FAKE_PAY.ppWebhookId, PAYPAL_ENV: "sandbox", PAYPAL_API_BASE: `${BASE}/pp`,
});
delete process.env.RAZORPAY_KEY_ID; delete process.env.STRIPE_SECRET_KEY;
const server = await startFakeResend(PORT, () => {});
const { db } = await import("../../src/lib/db.ts");
const prov = await import("../../src/lib/payments/providers.ts");
const svc = await import("../../src/lib/payments/service.ts");
const methods = await import("../../src/lib/payments/methods.ts");
after(async () => { await db.$disconnect(); server.close(); });

const post = (path: string, body: unknown) => fetch(`${BASE}${path}`, { method: "POST", body: JSON.stringify(body) }).then((r) => r.json());
const audits = (action: string, entityId: string) => db.auditLog.count({ where: { action, entityId } });
const today = () => new Date().toISOString().slice(0, 10);

await db.country.create({ data: { code: "IN", name: "India", enabled: true, emergencyNumber: "112", currency: "INR", paymentProvider: "", paymentMethods: "PAYPAL,BANK_TRANSFER,PAYID" } });
const staffUser = await db.user.create({ data: { role: "SUPER_ADMIN", name: "TEST Staff", email: "test-staff@example.com", passwordHash: "x" } });
const staff = { uid: staffUser.id, role: "SUPER_ADMIN" };
const cat = await db.category.create({ data: { slug: "test", name: "TEST" } });
const product = await db.product.create({ data: { slug: "test-tonic", sku: "TEST-1", name: "TEST tonic", brand: "TEST", manufacturer: "TEST", categoryId: cat.id, system: "HERBAL", description: "TEST", packSize: "1", mrp: 600, price: 500 } });
await db.productBatch.create({ data: { productId: product.id, batchNo: "B1", mfgDate: "2026-01", expiryDate: "2028-01", quantity: 50 } });
let n = 0;
async function order(method: string) {
  await db.productBatch.updateMany({ where: { productId: product.id }, data: { quantity: { decrement: 2 } } });
  return db.order.create({ data: {
    number: `ORD-M${String(++n).padStart(4, "0")}`, name: "TEST Buyer", mobile: "9800000001", email: `buyer${n}@example.com`, line1: "1 Test Road", city: "Bathinda", state: "Punjab", pinCode: "151001",
    subtotal: 1000, total: 1000, paymentMethod: method, status: "PENDING", paymentDueAt: new Date(Date.now() + 30 * 60_000),
    items: { create: { productId: product.id, batchNo: "B1", name: "TEST tonic", quantity: 2, mrp: 600, price: 500 } },
  } });
}
const BANK = { accountName: "TEST PARMSUKH", bankName: "TEST Bank", accountNumber: "000111222333", ifsc: "TEST0000001", bsb: "", swift: "", branch: "", note: "" };

describe("methods per country", () => {
  test("a method is offered only when switched on for the country and ready on this server", async () => {
    const st = await methods.methodStates("IN");
    assert.deepEqual(st, [
      { method: "PAYPAL", ok: true, mode: "TEST" },
      { method: "BANK_TRANSFER", ok: false, reason: "noDetails" },
      { method: "PAYID", ok: false, reason: "currency" },
    ]);
    await methods.saveManualDetails(BANK, { payId: "pay@example.com", payIdName: "TEST", note: "" }, 3);
    assert.deepEqual(await methods.availableMethods("IN"), [{ method: "PAYPAL", test: true }, { method: "BANK_TRANSFER", test: false }]);
    assert.equal((await methods.methodStates("IN")).find((x) => x.method === "PAYID")?.ok, false, "PayID needs an AUD store, whatever the details");
    // Turning a method off for the country removes it; the older single-provider field still works.
    assert.deepEqual(methods.parseMethods({ paymentMethods: "", paymentProvider: "STRIPE" }), ["STRIPE"]);
    assert.deepEqual(methods.parseMethods({ paymentMethods: "BANK_TRANSFER, nonsense ,PAYPAL", paymentProvider: "STRIPE" }), ["PAYPAL", "BANK_TRANSFER"]);
  });

  test("PayPal needs all three settings, sandbox or live by name, and live needs PAYMENTS_LIVE", () => {
    assert.deepEqual(prov.usable("PAYPAL"), { ok: true, mode: "TEST" });
    const keep = process.env.PAYPAL_WEBHOOK_ID;
    delete process.env.PAYPAL_WEBHOOK_ID;
    assert.deepEqual(prov.usable("PAYPAL"), { ok: false, reason: "notConfigured" });
    assert.match(prov.paymentConfigProblems().join(" "), /PAYPAL_WEBHOOK_ID must all be set/);
    process.env.PAYPAL_WEBHOOK_ID = keep;
    process.env.PAYPAL_ENV = "live";
    assert.deepEqual(prov.usable("PAYPAL"), { ok: false, reason: "liveNotEnabled" });
    process.env.PAYPAL_ENV = "production";
    assert.match(prov.paymentConfigProblems().join(" "), /PAYPAL_ENV must be sandbox/);
    process.env.PAYPAL_ENV = "sandbox";
  });
});

describe("PayPal", () => {
  test("the return address proves nothing: paid only after the server captures the approved order; webhook repeats ignored; refund", async () => {
    const o = await order("PAYPAL");
    const r = await svc.startPayment(o, "PAYPAL", "TEST");
    assert.ok(r.ok);
    if (!r.ok || r.pay.kind !== "redirect") return;
    const ppId = r.pay.url.split("/").pop()!;
    const state = await fetch(`${BASE}/__pay/state`).then((x) => x.json());
    const sent = state.ppOrders.find((x: { id: string }) => x.id === ppId);
    assert.deepEqual(sent.purchase_units[0].amount, { currency_code: "INR", value: "1000.00" });
    assert.equal(sent.purchase_units[0].description, `PARMSUKH order ${o.number}`, "only the order number goes to PayPal");

    assert.deepEqual(await svc.confirmPaypal(o.id, ppId), { ok: false, reason: "notPaid" }, "visiting the return address before approving");
    assert.deepEqual(await svc.confirmPaypal(o.id, "PPFAKEOTHER"), { ok: false, reason: "mismatch" });
    assert.equal(await svc.resumePaypal(o.id), r.pay.url);

    const done = await fetch(`${BASE}/paypal/approve/${ppId}/approve`, { method: "POST", redirect: "manual" });
    assert.match(done.headers.get("location")!, new RegExp(`/checkout/return\\?order=${o.id}&provider=paypal&token=${ppId}&PayerID=`));
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: o.id } })).paymentStatus, "PENDING", "approval alone is not payment");
    assert.deepEqual(await svc.confirmPaypal(o.id, ppId), { ok: true, lateForCancelled: false });
    const after1 = await db.order.findUniqueOrThrow({ where: { id: o.id } });
    assert.equal(after1.paymentStatus, "PAID");
    assert.equal(after1.status, "CONFIRMED");
    assert.deepEqual(await svc.confirmPaypal(o.id, ppId), { ok: true, lateForCancelled: false }, "repeat is harmless");
    assert.equal(await audits("PAYMENT_RECEIVED", o.id), 1);

    // PayPal's webhook for the same capture: signed, verified by (the stand-in for) PayPal, applied once.
    const cap = (await db.payment.findFirstOrThrow({ where: { refId: o.id } })).providerPaymentId!;
    const body = JSON.stringify({ id: "WH-PP-1", event_type: "PAYMENT.CAPTURE.COMPLETED", resource: { id: cap, status: "COMPLETED", supplementary_data: { related_ids: { order_id: ppId } } } });
    const h = new Headers(signPaypalWebhook(body));
    assert.deepEqual(await svc.handleWebhook("PAYPAL", body, h), { status: 200, outcome: "paid" });
    assert.deepEqual(await svc.handleWebhook("PAYPAL", body, h), { status: 200, outcome: "duplicate" });
    assert.equal(await audits("PAYMENT_RECEIVED", o.id), 1, "still paid once");

    await post("/__pay", { refundStatus: "pending" });
    assert.deepEqual(await svc.refundOrder(o.id, 400, "TEST partial", staff), { ok: true, processed: false });
    const pending = await db.refund.findFirstOrThrow({ where: { orderId: o.id, status: "PENDING" } });
    const rb = JSON.stringify({ id: "WH-PP-2", event_type: "PAYMENT.CAPTURE.REFUNDED", resource: { id: pending.providerRefundId, status: "COMPLETED" } });
    assert.deepEqual(await svc.handleWebhook("PAYPAL", rb, new Headers(signPaypalWebhook(rb))), { status: 200, outcome: "refund processed" });
    await post("/__pay", { refundStatus: "processed" });
    assert.deepEqual(await svc.refundOrder(o.id, 600, "TEST rest", staff), { ok: true, processed: true });
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: o.id } })).paymentStatus, "REFUNDED");
  });

  test("webhooks PayPal does not vouch for are refused", async () => {
    const body = JSON.stringify({ id: "WH-PP-9", event_type: "PAYMENT.CAPTURE.COMPLETED", resource: { id: "X" } });
    const h = signPaypalWebhook(body);
    assert.equal((await svc.handleWebhook("PAYPAL", body.replace("X", "Y"), new Headers(h))).status, 400, "body changed");
    assert.equal((await svc.handleWebhook("PAYPAL", body, new Headers(signPaypalWebhook(body, "OTHER-WEBHOOK")))).status, 400, "signed for another webhook");
    const { ["paypal-transmission-sig"]: _drop, ...noSig } = h;
    assert.equal((await svc.handleWebhook("PAYPAL", body, new Headers(noSig))).status, 400, "no signature");
    assert.equal(await db.paymentEvent.count({ where: { provider: "PAYPAL", eventId: "WH-PP-9" } }), 0);
  });

  test("a declined capture is recorded as failed, never as paid", async () => {
    const o = await order("PAYPAL");
    const r = await svc.startPayment(o, "PAYPAL", "TEST");
    if (!r.ok || r.pay.kind !== "redirect") return assert.fail("not started");
    const ppId = r.pay.url.split("/").pop()!;
    await fetch(`${BASE}/paypal/approve/${ppId}/approve`, { method: "POST", redirect: "manual" });
    await post("/__pay", { ppCapture: "DECLINED" });
    const res = await svc.confirmPaypal(o.id, ppId);
    await post("/__pay", { ppCapture: "COMPLETED" });
    assert.deepEqual(res, { ok: false, reason: "notPaid" });
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: o.id } })).paymentStatus, "FAILED");
  });
});

describe("bank transfer and PayID", () => {
  test("the order waits for the transfer; a receipt never pays it; staff confirm against the statement with exact amount, reference and date", async () => {
    const o = await order("BANK_TRANSFER");
    const pay = await svc.startManual(o, "BANK_TRANSFER");
    assert.equal(pay.reference, o.number);
    assert.equal(pay.bank?.accountNumber, BANK.accountNumber);
    assert.ok(Math.abs(new Date(pay.dueAt).getTime() - (Date.now() + 3 * 86_400_000)) < 60_000, "held for the set number of days");
    assert.equal(svc.proofTokenOk(o.id, pay.proofToken), true);
    assert.equal(svc.proofTokenOk(o.id, svc.proofToken("another-order")), false, "a token opens only its own order");
    assert.equal(svc.proofTokenOk(o.id, "short"), false);

    const proof = await svc.attachProof(o.id, { storedName: "proof-test.enc", mime: "application/pdf" });
    assert.equal(proof.ok, true);
    const mid = await db.order.findUniqueOrThrow({ where: { id: o.id } });
    assert.equal(mid.paymentStatus, "PENDING", "an uploaded receipt is not payment");
    assert.equal(mid.status, "PENDING");
    assert.equal(await audits("PAYMENT_PROOF_UPLOADED", o.id), 1);
    assert.equal(await db.notification.count({ where: { category: "STAFF", subject: { contains: o.number } } }), 1, "staff alerted to check the statement");

    const v = (x: Partial<{ amount: number; bankReference: string; receivedOn: string; note: string }>) =>
      svc.verifyManualPayment(o.id, { amount: 1000, bankReference: "UTR123456789", receivedOn: today(), note: "", ...x }, staff);
    assert.deepEqual(await v({ amount: 999 }), { ok: false, error: "amount", expected: 1000 });
    assert.deepEqual(await v({ amount: 1000.5 }), { ok: false, error: "amount", expected: 1000 });
    assert.deepEqual(await v({ bankReference: " 12 " }), { ok: false, error: "reference" });
    assert.deepEqual(await v({ receivedOn: "2099-01-01" }), { ok: false, error: "date" });
    assert.deepEqual(await v({ receivedOn: "yesterday" }), { ok: false, error: "date" });
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: o.id } })).paymentStatus, "PENDING");

    assert.deepEqual(await v({ note: "TEST statement line 4" }), { ok: true, lateForCancelled: false });
    const paid = await db.order.findUniqueOrThrow({ where: { id: o.id } });
    assert.equal(paid.paymentStatus, "PAID");
    assert.equal(paid.status, "CONFIRMED");
    const p = await db.payment.findFirstOrThrow({ where: { refId: o.id } });
    assert.equal(p.providerPaymentId, "UTR123456789");
    assert.equal(p.verifiedById, staff.uid);
    assert.equal(await audits("MANUAL_PAYMENT_VERIFIED", o.id), 1);
    assert.deepEqual(await v({}), { ok: false, error: "noPayment" }, "cannot be marked paid twice");
    assert.equal(await db.notification.count({ where: { email: o.email!, subject: "Payment received" } }), 1, "customer receipt, once");
    assert.equal(await svc.reconcilePayment(p.id), "verified by staff");
    assert.equal((await svc.attachProof(o.id, { storedName: "late.enc", mime: "image/png" })).ok, false, "no uploads once paid");
  });

  test("refunds for a transfer are recorded with the reference of the money sent back", async () => {
    const o = await order("BANK_TRANSFER");
    await svc.startManual(o, "BANK_TRANSFER");
    await svc.verifyManualPayment(o.id, { amount: 1000, bankReference: "UTR-REF-2", receivedOn: today(), note: "" }, staff);
    assert.deepEqual(await svc.refundOrder(o.id, 300, "TEST", staff), { ok: false, error: "reference" });
    assert.deepEqual(await svc.refundOrder(o.id, 300, "TEST", staff, "NEFT-BACK-1"), { ok: true, processed: true });
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: o.id } })).paymentStatus, "PARTLY_REFUNDED");
    assert.deepEqual(await svc.refundOrder(o.id, 701, "TEST", staff, "NEFT-BACK-2"), { ok: false, error: "amount", left: 700 });
    const rf = await db.refund.findFirstOrThrow({ where: { orderId: o.id } });
    assert.equal(rf.method, "MANUAL");
    assert.equal(rf.reference, "NEFT-BACK-1");
    assert.equal(await audits("REFUND_RECORDED_MANUAL", o.id), 1);
  });

  test("unpaid transfers are cancelled after the hold, but not while a receipt waits to be checked", async () => {
    await db.order.updateMany({ where: { status: "PENDING" }, data: { paymentDueAt: new Date(Date.now() + 30 * 86_400_000) } });
    const unpaid = await order("BANK_TRANSFER");
    await svc.startManual(unpaid, "BANK_TRANSFER");
    const withProof = await order("BANK_TRANSFER");
    await svc.startManual(withProof, "BANK_TRANSFER");
    await svc.attachProof(withProof.id, { storedName: "p.enc", mime: "image/png" });
    const r = await svc.expireUnpaidOrders(new Date(Date.now() + 4 * 86_400_000));
    assert.equal(r.cancelled, 1);
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: unpaid.id } })).status, "CANCELLED");
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: withProof.id } })).status, "PENDING", "waits for staff");
    assert.equal((await svc.attachProof(unpaid.id, { storedName: "x.enc", mime: "image/png" })).ok, false, "no uploads to a cancelled order");

    // The money arrives after the cancellation: staff record it and the order is flagged for a refund.
    assert.deepEqual(await svc.verifyManualPayment(unpaid.id, { amount: 1000, bankReference: "UTR-LATE-1", receivedOn: today(), note: "" }, staff), { ok: true, lateForCancelled: true });
    assert.equal((await db.order.findUniqueOrThrow({ where: { id: unpaid.id } })).paymentStatus, "REFUND_REQUESTED");
  });

  test("hold days stay within 1–14", async () => {
    await methods.saveManualDetails(BANK, {}, 7);
    assert.equal(await methods.manualHoldDays(), 7);
    await db.clinicSetting.update({ where: { key: "pay.manualHoldDays" }, data: { value: "40" } });
    assert.equal(await methods.manualHoldDays(), methods.MANUAL_HOLD_DEFAULT);
  });
});

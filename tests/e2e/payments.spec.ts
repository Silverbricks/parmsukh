// Online payments (Release 2, 17 Dec 2026): Razorpay and Stripe in the browser against the local stand-ins
// (tests/helpers/fake-pay.mjs) with TEST keys. No request reaches a real provider and no real money can move.
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { latestCode, staffLogin } from "./staff";
import { signStripeWebhook, signRazorpayWebhook } from "../helpers/fake-pay.mjs";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(async () => {
  await db.country.update({ where: { code: "IN" }, data: { paymentProvider: "" } });
  await db.$disconnect();
});

const setProvider = (p: "" | "RAZORPAY" | "STRIPE") => db.country.update({ where: { code: "IN" }, data: { paymentProvider: p } });
const stock = async (productId: string) => (await db.productBatch.aggregate({ where: { productId }, _sum: { quantity: true } }))._sum.quantity!;

async function checkoutAsGuest(page: Page, email: string, qty = 1) {
  const p = await db.product.findUniqueOrThrow({ where: { slug: "published-herbal" } });
  await page.goto("/");
  await page.evaluate(([item]) => localStorage.setItem("parmsukh_cart_v1", JSON.stringify([item])),
    [{ productId: p.id, quantity: qty, name: p.name, price: p.price, mrp: p.mrp, slug: p.slug }] as const);
  await page.goto("/checkout");
  await expect(page.getByText(p.name).first()).toBeVisible();
  await expect(page.getByTestId("test-mode-badge")).toBeVisible();
  await expect(page.locator("[data-testid^=method-] input").first()).toBeChecked(); // the country's gateway, chosen first
  await page.fill("input[name=name]", "TEST Online Buyer");
  await page.fill("input[name=mobile]", "9811100088");
  await page.fill("input[name=line1]", "1 Test Road");
  await page.fill("input[name=city]", "Bathinda");
  await page.fill("input[name=state]", "Punjab");
  await page.fill("input[name=pinCode]", "151001");
  const since = Date.now();
  await page.fill("input[name=email]", email);
  await page.getByRole("button", { name: "Send code" }).click();
  await page.fill("input[name=otp]", await latestCode(email, since));
  await page.getByRole("button", { name: "Place order and pay" }).click();
  return p;
}
const orderOf = (email: string) => db.order.findFirstOrThrow({ where: { email }, orderBy: { createdAt: "desc" } });

test("Admin › Online payments shows both providers in TEST mode with their webhook addresses", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/payments");
  await expect(page.getByTestId("provider-state-RAZORPAY")).toHaveText("On – TEST mode");
  await expect(page.getByTestId("provider-state-STRIPE")).toHaveText("On – TEST mode");
  await expect(page.getByTestId("provider-RAZORPAY")).toContainText("/api/payments/webhook/razorpay");
  await expect(page.getByTestId("provider-STRIPE")).toContainText("/api/payments/webhook/stripe");
  await expect(page.locator("body")).not.toContainText("rzp-fake-key-secret"); // secrets never shown
});

test("only checkout allows the payment window: its script, frames and browser payment methods", async ({ request }) => {
  const checkout = (await request.get("/checkout")).headers();
  expect(checkout["content-security-policy"]).toContain("https://checkout.razorpay.com");
  expect(checkout["permissions-policy"]).toContain('payment=(self "https://api.razorpay.com" "https://checkout.razorpay.com")');
  expect(checkout["cross-origin-opener-policy"]).toBe("same-origin-allow-popups");
  for (const p of ["/", "/shop", "/hi/shop"]) {
    const h = (await request.get(p)).headers();
    expect(h["content-security-policy"]).not.toContain("razorpay");
    expect(h["permissions-policy"]).toContain("payment=()");
    expect(h["cross-origin-opener-policy"]).toBe("same-origin");
  }
});

test("no provider chosen for the country: checkout offers cash on delivery only", async ({ page }) => {
  await setProvider("");
  const p = await db.product.findUniqueOrThrow({ where: { slug: "published-herbal" } });
  await page.goto("/");
  await page.evaluate(([item]) => localStorage.setItem("parmsukh_cart_v1", JSON.stringify([item])), [{ productId: p.id, quantity: 1, name: p.name, price: p.price, mrp: p.mrp, slug: p.slug }] as const);
  await page.goto("/checkout");
  await expect(page.getByText(p.name).first()).toBeVisible();
  await expect(page.locator("[data-testid^=method-]")).toHaveCount(0);
  await expect(page.getByLabel("Cash on delivery")).toBeChecked();
});

test("Razorpay: paid in the payment window, confirmed by the server, stock taken once", async ({ page }) => {
  await setProvider("RAZORPAY");
  const email = "rzp-ok@example.com";
  const product = await db.product.findUniqueOrThrow({ where: { slug: "published-herbal" } });
  const before = await stock(product.id);
  await checkoutAsGuest(page, email, 2);
  await expect(page.getByTestId("fake-razorpay")).toBeVisible();
  await expect(page.getByTestId("test-payment")).toBeVisible();
  const pending = await orderOf(email);
  expect(pending.status).toBe("PENDING");
  expect(pending.paymentMethod).toBe("RAZORPAY");
  expect(await stock(product.id)).toBe(before - 2); // held while the customer pays
  await expect(page.getByTestId("fake-rzp-amount")).toContainText(`INR ${(pending.total).toFixed(2)}`);
  await page.getByTestId("fake-rzp-pay").click();
  await expect(page.getByTestId("order-done")).toBeVisible();
  const o = await orderOf(email);
  expect(o.paymentStatus).toBe("PAID");
  expect(o.status).toBe("CONFIRMED");
  const pay = await db.payment.findFirstOrThrow({ where: { refId: o.id } });
  expect(pay).toMatchObject({ provider: "RAZORPAY", mode: "TEST", status: "PAID", amount: o.total });
  expect(await stock(product.id)).toBe(before - 2);
  expect(await page.evaluate(() => localStorage.getItem("parmsukh_cart_v1"))).toMatch(/^(\[\]|null)$/);

  // The provider's webhook arrives afterwards and again: nothing changes twice.
  const body = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id: pay.providerPaymentId, order_id: pay.providerOrderId } } } });
  const send = () => page.request.post("/api/payments/webhook/razorpay", { data: body, headers: { "content-type": "application/json", "x-razorpay-signature": signRazorpayWebhook(body), "x-razorpay-event-id": `evt_e2e_${o.id}` } });
  expect(await (await send()).json()).toMatchObject({ received: true, outcome: "paid" });
  expect(await (await send()).json()).toMatchObject({ received: true, outcome: "duplicate" });
  const forged = await page.request.post("/api/payments/webhook/razorpay", { data: body, headers: { "content-type": "application/json", "x-razorpay-signature": "00".repeat(32) } });
  expect(forged.status()).toBe(400);
  expect(await db.auditLog.count({ where: { action: "PAYMENT_RECEIVED", entityId: o.id } })).toBe(1);
});

test("Razorpay: a failed payment can be retried; a forged reply in the browser is not taken as payment", async ({ page }) => {
  const email = "rzp-retry@example.com";
  await checkoutAsGuest(page, email);
  await page.getByTestId("fake-rzp-fail").click();
  await expect(page.getByTestId("online-pay")).toHaveAttribute("data-phase", "failed");
  // The browser's word is not taken for the failure either: the server records it from the provider's signed webhook.
  expect((await orderOf(email)).paymentStatus).toBe("PENDING");
  const rzpOrder = (await db.payment.findFirstOrThrow({ where: { refId: (await orderOf(email)).id } })).providerOrderId;
  const state = await (await page.request.get("http://127.0.0.1:2632/__pay/state")).json();
  const failed = state.rzpPayments.find((x: { order_id: string; status: string }) => x.order_id === rzpOrder && x.status === "failed");
  const body = JSON.stringify({ event: "payment.failed", payload: { payment: { entity: { id: failed.id, order_id: rzpOrder, error_description: failed.error_description } } } });
  const r = await page.request.post("/api/payments/webhook/razorpay", { data: body, headers: { "content-type": "application/json", "x-razorpay-signature": signRazorpayWebhook(body), "x-razorpay-event-id": `evt_fail_${rzpOrder}` } });
  expect(await r.json()).toMatchObject({ outcome: "failed" });
  expect((await orderOf(email)).paymentStatus).toBe("FAILED");

  await page.getByRole("button", { name: /^Pay ₹/ }).click();
  await page.getByTestId("fake-rzp-badsig").click();
  await expect(page.getByTestId("online-pay")).toHaveAttribute("data-phase", "unconfirmed");
  const o = await orderOf(email);
  expect(o.paymentStatus).not.toBe("PAID");
  expect(await db.auditLog.count({ where: { action: "PAYMENT_SIGNATURE_REJECTED", entityId: o.id } })).toBe(1);
});

test("Razorpay: closing the window keeps the order waiting; paying later works", async ({ page }) => {
  const email = "rzp-close@example.com";
  await checkoutAsGuest(page, email);
  await page.getByTestId("fake-rzp-close").click();
  await expect(page.getByTestId("online-pay")).toHaveAttribute("data-phase", "dismissed");
  await expect(page.getByTestId("online-pay")).toContainText("held for 30 minutes");
  expect((await orderOf(email)).status).toBe("PENDING");
  await page.getByRole("button", { name: /^Pay ₹/ }).click();
  await page.getByTestId("fake-rzp-pay").click();
  await expect(page.getByTestId("order-done")).toBeVisible();
  expect((await orderOf(email)).paymentStatus).toBe("PAID");
});

test("Stripe: back from the hosted page without paying, resume, pay; the return address alone proves nothing", async ({ page }) => {
  await setProvider("STRIPE");
  const email = "stripe-ok@example.com";
  await checkoutAsGuest(page, email);
  await expect(page.getByTestId("fake-stripe-amount")).toBeVisible();
  const o = await orderOf(email);
  expect(o.paymentMethod).toBe("STRIPE");
  const pay = await db.payment.findFirstOrThrow({ where: { refId: o.id } });

  // Someone types the success address by hand: still unpaid.
  await page.goto(`/checkout/return?order=${o.id}&session_id=${pay.providerOrderId}`);
  await expect(page.getByTestId("online-pay")).toHaveAttribute("data-phase", "unconfirmed");
  expect((await orderOf(email)).paymentStatus).toBe("PENDING");

  await page.getByRole("button", { name: /^Pay ₹/ }).click();
  await page.getByTestId("fake-stripe-cancel").click();
  await expect(page.getByTestId("online-pay")).toHaveAttribute("data-phase", "dismissed");
  await page.getByRole("button", { name: /^Pay ₹/ }).click();
  await page.getByTestId("fake-stripe-pay").click();
  await expect(page.getByTestId("order-done")).toBeVisible();
  expect(await orderOf(email)).toMatchObject({ paymentStatus: "PAID", status: "CONFIRMED" });

  const body = JSON.stringify({ id: `evt_e2e_${o.id}`, type: "checkout.session.completed", data: { object: { id: pay.providerOrderId } } });
  const send = () => page.request.post("/api/payments/webhook/stripe", { data: body, headers: { "content-type": "application/json", "stripe-signature": signStripeWebhook(body) } });
  expect(await (await send()).json()).toMatchObject({ outcome: "paid" });
  expect(await (await send()).json()).toMatchObject({ outcome: "duplicate" });
  expect((await page.request.post("/api/payments/webhook/stripe", { data: body, headers: { "stripe-signature": signStripeWebhook(body, 1_000_000) } })).status()).toBe(400);
  expect(await db.auditLog.count({ where: { action: "PAYMENT_RECEIVED", entityId: o.id } })).toBe(1);
});

test("staff: online order shows its TEST payment, refund through the provider, status choices follow payment", async ({ page }) => {
  const paid = await orderOf("rzp-ok@example.com");
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto(`/admin/orders/${paid.id}`);
  const panel = page.getByTestId("order-payments");
  await expect(panel.getByTestId("payment-test")).toBeVisible();
  await panel.locator("input[name=amount]").fill("10");
  await panel.locator("input[name=reason]").fill("TEST partial refund");
  await panel.getByRole("button", { name: "Refund through the provider" }).click();
  await expect(page.getByText("Refund of ₹10 processed by the provider.")).toBeVisible();
  await expect(page.getByTestId("refund-row")).toHaveCount(1);
  expect((await orderOf("rzp-ok@example.com")).paymentStatus).toBe("PARTLY_REFUNDED");
  expect(await db.auditLog.count({ where: { action: "REFUND_REQUESTED", entityId: paid.id } })).toBe(1);

  // An online order still waiting for payment can only be cancelled by staff.
  const waiting = await orderOf("rzp-retry@example.com");
  expect(waiting.status).toBe("PENDING");
  await page.goto(`/admin/orders/${waiting.id}`);
  const options = await page.locator("select[name=status] option").allTextContents();
  expect(options.sort()).toEqual(["Cancelled", "Pending"]);
});

test("unpaid orders past the 30-minute hold are released and their stock returned", async ({ page }) => {
  await setProvider("RAZORPAY");
  const email = "rzp-expire@example.com";
  const product = await checkoutAsGuest(page, email, 3);
  await expect(page.getByTestId("fake-razorpay")).toBeVisible();
  const o = await orderOf(email);
  const held = await stock(product.id);
  await db.order.update({ where: { id: o.id }, data: { paymentDueAt: new Date(Date.now() - 60_000) } });

  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/payments");
  await page.getByRole("button", { name: "Check open payments with the provider" }).click();
  await expect(page.getByText(/unpaid order\(s\) released/)).toBeVisible();
  const after = await orderOf(email);
  expect(after.status).toBe("CANCELLED");
  expect(await stock(product.id)).toBe(held + 3);
  expect((await db.payment.findFirstOrThrow({ where: { refId: o.id } })).status).toBe("EXPIRED");
});

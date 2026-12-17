// Payment methods per country, bank transfer and PayPal in the browser (Release 3, 17 Dec 2026). PayPal runs against the
// local stand-in (tests/helpers/fake-pay.mjs) with TEST settings; bank transfers are TEST orders confirmed by TEST staff.
import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { latestCode, staffLogin } from "./staff";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(async () => {
  await db.country.update({ where: { code: "IN" }, data: { paymentMethods: "", paymentProvider: "" } });
  await db.$disconnect();
});
const MAIL_DIR = path.resolve("tmp-e2e/mail");
const orderOf = (email: string) => db.order.findFirstOrThrow({ where: { email }, orderBy: { createdAt: "desc" } });
const today = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10); // IST, as the form's date limit

/** The newest email to `to` after `since` whose subject matches. */
async function mailTo(to: string, subject: RegExp, since: number) {
  for (let i = 0; i < 100; i++) {
    const files = fs.existsSync(MAIL_DIR) ? fs.readdirSync(MAIL_DIR).filter((f) => f.endsWith(".json")).sort().reverse() : [];
    for (const f of files) {
      if (Number(f.split("-")[0]) < since - 1000) break;
      const m = JSON.parse(fs.readFileSync(path.join(MAIL_DIR, f), "utf8"));
      if (String(m.to).toLowerCase().includes(to) && subject.test(String(m.subject))) return m as { subject: string; text: string };
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`no "${subject}" email to ${to}`);
}

async function fillCheckout(page: Page, email: string) {
  const p = await db.product.findUniqueOrThrow({ where: { slug: "published-herbal" } });
  await page.goto("/");
  await page.evaluate(([item]) => localStorage.setItem("parmsukh_cart_v1", JSON.stringify([item])),
    [{ productId: p.id, quantity: 1, name: p.name, price: p.price, mrp: p.mrp, slug: p.slug }] as const);
  await page.goto("/checkout");
  await expect(page.getByText(p.name).first()).toBeVisible();
  await page.fill("input[name=name]", "TEST Method Buyer");
  await page.fill("input[name=mobile]", "9811100077");
  await page.fill("input[name=line1]", "1 Test Road");
  await page.fill("input[name=city]", "Bathinda");
  await page.fill("input[name=state]", "Punjab");
  await page.fill("input[name=pinCode]", "151001");
  const since = Date.now();
  await page.fill("input[name=email]", email);
  await page.getByRole("button", { name: "Send code" }).click();
  await page.fill("input[name=otp]", await latestCode(email, since));
}

test("Super Admin switches methods on per country and enters the bank details; checkout offers only ready methods", async ({ page }) => {
  await db.country.update({ where: { code: "IN" }, data: { paymentMethods: "", paymentProvider: "" } });
  await db.clinicSetting.deleteMany({ where: { key: { startsWith: "pay.bank." } } }); // TEST database only
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/countries");
  const form = page.getByTestId("methods-IN").locator("xpath=ancestor::form");
  await page.getByTestId("pm-IN-PAYPAL").check();
  await page.getByTestId("pm-IN-BANK_TRANSFER").check();
  await page.getByTestId("pm-IN-PAYID").check();
  await form.getByRole("button", { name: "Save" }).click();
  await expect(form.getByText(/saved/i)).toBeVisible();
  expect((await db.country.findUniqueOrThrow({ where: { code: "IN" } })).paymentMethods).toBe("PAYPAL,BANK_TRANSFER,PAYID");

  await page.goto("/admin/payments");
  await expect(page.getByTestId("provider-state-PAYPAL")).toHaveText("On – TEST mode");
  await expect(page.getByTestId("provider-PAYPAL")).toContainText("/api/payments/webhook/paypal");
  await expect(page.getByTestId("manual-state-BANK_TRANSFER")).toContainText("details missing");
  await expect(page.getByTestId("manual-state-PAYID")).toContainText("Australian dollars");
  await expect(page.locator("body")).not.toContainText("FAKE-paypal-client-secret"); // secrets never shown

  // Bank details missing: checkout offers PayPal and cash on delivery, not the transfer.
  await fillCheckout(page, "methods-a@example.com");
  await expect(page.getByTestId("method-PAYPAL")).toBeVisible();
  await expect(page.getByTestId("method-BANK_TRANSFER")).toHaveCount(0);
  await expect(page.getByTestId("method-PAYID")).toHaveCount(0);

  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/payments");
  const manual = page.getByTestId("manual-methods");
  await manual.locator("input[name=bank_accountName]").fill("TEST PARMSUKH Store");
  await manual.locator("input[name=bank_bankName]").fill("TEST Bank");
  await manual.locator("input[name=bank_accountNumber]").fill("000111222333");
  await manual.locator("input[name=bank_ifsc]").fill("TEST0000001");
  await manual.locator("input[name=holdDays]").fill("3");
  await manual.getByRole("button", { name: "Save payment details" }).click();
  await expect(page.getByText("Payment details saved.")).toBeVisible();
  await expect(page.getByTestId("manual-state-BANK_TRANSFER")).toContainText("ready");
  expect(await db.auditLog.count({ where: { action: "PAYMENT_DETAILS_SAVED" } })).toBeGreaterThan(0);
});

test("only a Super Admin can change bank details: an order manager sees them read-only", async ({ page }) => {
  const email = "test-order-manager@example.com";
  if (!(await db.user.findUnique({ where: { email } }))) {
    await db.user.create({ data: { role: "ORDER_MANAGER", name: "TEST Order Manager", email, passwordHash: await bcrypt.hash("order_manager test passphrase", 10) } });
  }
  await staffLogin(page, email, "ORDER_MANAGER", /\/admin/);
  await page.goto("/admin/payments");
  await expect(page.getByTestId("manual-methods")).toContainText("Only a Super Admin can change bank and PayID details.");
  await expect(page.getByTestId("manual-methods").locator("input[name=bank_accountNumber]")).toHaveCount(0);
});

test("bank transfer: instructions with the order number as reference, receipt upload never pays, staff confirm against the statement", async ({ page, browser }) => {
  const email = "bank-ok@example.com";
  await fillCheckout(page, email);
  await page.getByTestId("method-BANK_TRANSFER").locator("input").check();
  const since = Date.now();
  await page.getByRole("button", { name: "Place order", exact: true }).click();
  const box = page.getByTestId("manual-pay");
  await expect(box).toBeVisible();
  await expect(box).toHaveAttribute("data-method", "BANK_TRANSFER");
  const o = await orderOf(email);
  await expect(page.getByTestId("pay-reference")).toHaveText(o.number);
  await expect(page.getByTestId("pay-details")).toContainText("000111222333");
  expect(o.status).toBe("PENDING");
  expect(o.paymentMethod).toBe("BANK_TRANSFER");

  // The receipt: stored encrypted, staff alerted, the order still waits.
  await box.locator("input[type=file]").setInputFiles({ name: "receipt.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64") });
  await box.getByRole("button", { name: "Send receipt" }).click();
  await expect(box.getByText(/your receipt has been received/)).toBeVisible();
  const mid = await orderOf(email);
  expect(mid.paymentStatus).toBe("PENDING");
  expect(mid.status).toBe("PENDING");

  // The emailed link brings the details back, for a guest in another browser.
  const mail = await mailTo(email, /How to pay for order/, since);
  const link = mail.text.match(/https?:\/\/\S+\/checkout\/pay\?order=\S+?&t=[0-9a-f]{32}/)?.[0];
  expect(link, "instructions email carries the payment-details link").toBeTruthy();
  const other = await browser.newContext();
  const guest = await other.newPage();
  await guest.goto(new URL(link!).pathname + new URL(link!).search);
  await expect(guest.getByTestId("pay-reference")).toHaveText(o.number);
  await guest.goto(`/checkout/pay?order=${o.id}&t=${"0".repeat(32)}`);
  await expect(guest.getByTestId("manual-pay")).toHaveCount(0); // wrong token: not found

  // Staff: the receipt is there, but only the bank statement check marks it paid, with the exact amount.
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/payments");
  await expect(page.getByTestId("awaiting-transfers")).toContainText(o.number);
  await page.goto(`/admin/orders/${o.id}`);
  await expect(page.getByTestId("proof-link")).toBeVisible();
  const proof = await page.request.get(await page.getByTestId("proof-link").locator("a").getAttribute("href") ?? "");
  expect(proof.status()).toBe(200);
  expect(proof.headers()["content-type"]).toBe("image/png");
  expect(await guest.request.get(`/api/admin/payment-proof/${(await db.payment.findFirstOrThrow({ where: { refId: o.id } })).id}`).then((r) => r.status())).not.toBe(200);

  const verify = page.getByTestId("verify-form");
  await verify.locator("input[name=amount]").fill(String(o.total - 1));
  await verify.locator("input[name=bankReference]").fill("UTR-TEST-0001");
  await verify.locator("input[name=receivedOn]").fill(today());
  await verify.getByRole("button", { name: "Mark payment received" }).click();
  await expect(page.getByText(`The amount must be exactly ₹${o.total}`)).toBeVisible();
  expect((await orderOf(email)).paymentStatus).toBe("PENDING");
  await verify.locator("input[name=amount]").fill(String(o.total));
  await verify.getByRole("button", { name: "Mark payment received" }).click();
  // The check form closes once paid; the payment shows who checked it and when.
  await expect(page.getByTestId("verified-note")).toContainText("Checked against the bank statement");
  await expect(page.getByTestId("verify-form")).toHaveCount(0);
  const paid = await orderOf(email);
  expect(paid.paymentStatus).toBe("PAID");
  expect(paid.status).toBe("CONFIRMED");
  expect(await db.auditLog.count({ where: { action: "MANUAL_PAYMENT_VERIFIED", entityId: o.id } })).toBe(1);
  await mailTo(email, /Payment received/, since);

  // The link afterwards says the order is no longer waiting.
  await guest.goto(new URL(link!).pathname + new URL(link!).search);
  await expect(guest.getByTestId("manual-pay-closed")).toBeVisible();
  await other.close();

  // A refund is recorded with the reference of the money sent back.
  await page.goto(`/admin/orders/${o.id}`);
  const panel = page.getByTestId("order-payments");
  await panel.locator("input[name=amount]").last().fill("10");
  await panel.locator("input[name=reason]").fill("TEST partial refund");
  await panel.locator("input[name=reference]").fill("NEFT-BACK-TEST-1");
  await panel.getByRole("button", { name: "Record refund paid" }).click();
  await expect(page.getByTestId("refund-row")).toHaveCount(1);
  expect((await orderOf(email)).paymentStatus).toBe("PARTLY_REFUNDED");
});

test("PayPal: approve on PayPal's page, captured and confirmed by the server; the return address alone proves nothing", async ({ page }) => {
  const email = "paypal-ok@example.com";
  await fillCheckout(page, email);
  await page.getByTestId("method-PAYPAL").locator("input").check();
  await expect(page.getByTestId("method-PAYPAL").getByTestId("test-mode-badge")).toBeVisible();
  await page.getByRole("button", { name: "Place order and pay" }).click();
  await expect(page.getByTestId("fake-paypal-amount")).toBeVisible();
  const o = await orderOf(email);
  await expect(page.getByTestId("fake-paypal-amount")).toHaveText(`INR ${o.total.toFixed(2)}`);

  const approvalPage = page.url();

  // Typing the return address before approving does not pay the order.
  const pp = await db.payment.findFirstOrThrow({ where: { refId: o.id } });
  await page.goto(`/checkout/return?order=${o.id}&provider=paypal&token=${pp.providerOrderId}`);
  await expect(page.getByTestId("order-done")).toHaveCount(0);
  expect((await orderOf(email)).paymentStatus).toBe("PENDING");

  await page.goto(approvalPage);
  await page.getByTestId("fake-paypal-approve").click();
  await expect(page.getByTestId("order-done")).toBeVisible();
  await expect(page.getByTestId("order-done")).toContainText(o.number);
  const paid = await orderOf(email);
  expect(paid.paymentStatus).toBe("PAID");
  expect(paid.status).toBe("CONFIRMED");
  const pay = await db.payment.findFirstOrThrow({ where: { refId: o.id } });
  expect(pay.status).toBe("PAID");
  expect(pay.mode).toBe("TEST");
  expect(pay.providerPaymentId).toMatch(/^CAPFAKE/);
  expect(await db.auditLog.count({ where: { action: "PAYMENT_RECEIVED", entityId: o.id } })).toBe(1);

  // Staff refund through PayPal.
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto(`/admin/orders/${o.id}`);
  const panel = page.getByTestId("order-payments");
  await expect(panel.getByTestId("payment-test")).toBeVisible();
  await panel.locator("input[name=amount]").fill(String(o.total));
  await panel.locator("input[name=reason]").fill("TEST full refund");
  await panel.getByRole("button", { name: "Refund through the provider" }).click();
  await expect(page.getByTestId("refund-row")).toHaveCount(1);
  expect((await orderOf(email)).paymentStatus).toBe("REFUNDED");
});

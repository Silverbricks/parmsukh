// Store policies (owner's wording, published in Admin) and cash on delivery per country (17 Dec 2026),
// including the first browser test of a complete guest checkout (order placed, stock taken, policies shown).
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { latestCode, staffLogin } from "./staff";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.afterAll(() => db.$disconnect());
test.describe.configure({ mode: "serial" });

const GUEST = "cod-guest@example.com";

async function fillCart(page: Page, qty = 2) {
  const p = await db.product.findUniqueOrThrow({ where: { slug: "published-herbal" } });
  await page.goto("/");
  await page.evaluate(([item]) => localStorage.setItem("parmsukh_cart_v1", JSON.stringify([item])),
    [{ productId: p.id, quantity: qty, name: p.name, price: p.price, mrp: p.mrp, slug: p.slug }] as const);
  await page.goto("/checkout");
  await expect(page.getByText(p.name).first()).toBeVisible();
  return p;
}

async function fillAddress(page: Page) {
  await page.fill("input[name=name]", "COD Guest");
  await page.fill("input[name=mobile]", "9811100077");
  await page.fill("input[name=line1]", "1 Test Road");
  await page.fill("input[name=city]", "Bathinda");
  await page.fill("input[name=state]", "Punjab");
  await page.fill("input[name=pinCode]", "151001");
}

test("policies stay hidden until published; publishing adds the page, footer link and sitemap entry", async ({ page, request }) => {
  expect((await request.get("/policies/refunds")).status()).toBe(404);
  expect((await request.get("/policies/not-a-policy")).status()).toBe(404);
  await page.goto("/");
  await expect(page.getByTestId("footer-policy-refunds")).toHaveCount(0);

  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/policies");
  const box = page.getByTestId("policy-refunds");
  await expect(page.getByTestId("policy-state-refunds")).toHaveText("Not published");
  // Publishing with no text is refused.
  await box.locator("input[name=published]").check();
  await box.getByRole("button", { name: "Save policy" }).click();
  await expect(box.getByText("Add the policy text before publishing it.")).toBeVisible();
  await box.locator("textarea[name=text]").fill("## Returns\n\nTEST wording entered by the owner for the browser test.\n\n## Refunds\n\nRefunds go back to the original payment method.");
  await box.getByRole("button", { name: "Save policy" }).click();
  await expect(box.getByText("Refund and returns policy saved and published.")).toBeVisible();

  const r = await request.get("/policies/refunds");
  expect(r.status()).toBe(200);
  await page.goto("/policies/refunds");
  await expect(page.getByRole("heading", { name: "Refund and returns policy" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Returns", exact: true })).toBeVisible();
  await expect(page.getByTestId("footer-policy-refunds")).toBeVisible();
  expect((await request.get("/policies/shipping")).status()).toBe(404);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/policies/refunds");
  expect(sitemap).not.toContain("/policies/shipping");
  expect(await db.auditLog.count({ where: { action: "POLICY_PUBLISHED", entityId: "refunds" } })).toBe(1);
});

test("guest checkout with cash on delivery: order placed, stock taken, policies linked", async ({ page }) => {
  const p = await fillCart(page, 2);
  const stockBefore = (await db.productBatch.aggregate({ where: { productId: p.id }, _sum: { quantity: true } }))._sum.quantity!;
  await expect(page.getByTestId("checkout-policies")).toContainText("Refund and returns policy");
  await expect(page.getByLabel("Cash on delivery")).toBeChecked();
  await fillAddress(page);
  const since = Date.now();
  await page.fill("input[name=email]", GUEST);
  await page.getByRole("button", { name: "Send code" }).click();
  await page.fill("input[name=otp]", await latestCode(GUEST, since));
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByText("Order confirmed", { exact: false }).first()).toBeVisible();
  const order = await db.order.findFirstOrThrow({ where: { email: GUEST }, include: { items: true } });
  expect(order.paymentMethod).toBe("COD");
  expect(order.paymentStatus).toBe("PENDING");
  expect(order.items.reduce((n, i) => n + i.quantity, 0)).toBe(2);
  const stockAfter = (await db.productBatch.aggregate({ where: { productId: p.id }, _sum: { quantity: true } }))._sum.quantity!;
  expect(stockAfter).toBe(stockBefore - 2);
});

test("cash on delivery switched off or over its limit: checkout says so and the server refuses", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/countries");
  const india = page.getByTestId("country-IN");
  await india.getByTestId("cod-IN").uncheck();
  await india.getByRole("button", { name: "Save" }).click();
  await expect.poll(async () => (await db.country.findUniqueOrThrow({ where: { code: "IN" } })).codEnabled).toBe(false);

  const before = await db.order.count();
  await fillCart(page, 1);
  await expect(page.getByTestId("cod-unavailable")).toBeVisible();
  await expect(page.getByRole("button", { name: "Place order" })).toHaveCount(0);
  // Even a form sent without the button (as a script could) is refused by the server.
  await fillAddress(page);
  await page.locator("form:has(input[name=lines])").evaluate((f: HTMLFormElement) => f.requestSubmit());
  await expect(page.getByText("Cash on delivery is not available for this country yet").last()).toBeVisible();
  expect(await db.order.count()).toBe(before);

  // On again, with a limit below this order's total.
  await page.goto("/admin/countries");
  await india.getByTestId("cod-IN").check();
  await india.locator("input[name=codMaxOrder]").fill("100");
  await india.getByRole("button", { name: "Save" }).click();
  await expect.poll(async () => (await db.country.findUniqueOrThrow({ where: { code: "IN" } })).codMaxOrder).toBe(100);
  await fillCart(page, 1);
  await expect(page.getByTestId("cod-block")).toContainText("Cash on delivery is available for orders up to ₹100");
  await expect(page.getByRole("button", { name: "Place order" })).toHaveCount(0);

  // Back to the default: on, no limit.
  await db.country.update({ where: { code: "IN" }, data: { codEnabled: true, codMaxOrder: 0 } });
});

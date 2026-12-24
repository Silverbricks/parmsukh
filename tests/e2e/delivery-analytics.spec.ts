// Addendum AD phase 8: delivery analytics. Counts only, no addresses; no open or click tracking. Synthetic TEST
// delivery rows (masked fake addresses) in the isolated e2e database only.
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const TAG = "test_analytics";
test.afterAll(async () => {
  await db.emailDelivery.deleteMany({ where: { tag: TAG } });
  await db.smsDelivery.deleteMany({ where: { tag: TAG } });
  await db.$disconnect();
});

test("Super Admin sees delivery figures by type and by day, with the no-tracking notice; addresses never appear", async ({ page }) => {
  const row = (status: string, daysAgo = 0) => ({ tag: TAG, toMasked: "te***@example.com", toHash: "TEST-hash", status, createdAt: new Date(Date.now() - daysAgo * 864e5) });
  await db.emailDelivery.createMany({ data: [row("DELIVERED"), row("DELIVERED"), row("DELIVERED"), row("BOUNCED"), row("DELIVERED", 20)] });
  await db.smsDelivery.createMany({ data: [{ tag: TAG, provider: "msg91", toMasked: "98******01", toHash: "TEST-hash", status: "FAILED" }] });

  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/notifications");
  await page.getByRole("link", { name: "Delivery analytics" }).first().click();
  await expect(page).toHaveURL(/\/admin\/notifications\/analytics$/);
  await expect(page.getByTestId("delivery-analytics")).toHaveAttribute("data-days", "30");
  await expect(page.getByTestId("no-tracking")).toContainText("no open or click tracking");

  const typeRow = page.getByTestId("email-by-type").locator("tr", { hasText: TAG });
  await expect(typeRow.locator("td").nth(1)).toHaveText("5");
  await expect(typeRow.locator("td").nth(2)).toHaveText("1");
  await expect(page.getByTestId("sms-by-type").locator("tr", { hasText: TAG }).locator("td").nth(2)).toHaveText("1");

  // The figures match the database for the period.
  const since = new Date(Date.now() - 30 * 864e5);
  const accepted = await db.emailDelivery.count({ where: { createdAt: { gte: since }, status: { in: ["SENT", "DELIVERED", "DELAYED", "BOUNCED", "COMPLAINED"] } } });
  const delivered = await db.emailDelivery.count({ where: { createdAt: { gte: since }, status: "DELIVERED" } });
  await expect(page.getByTestId("email-delivery-value")).toHaveText(`${Math.round((delivered / accepted) * 1000) / 10}%`);

  // Seven days leaves out the email from 20 days ago.
  await page.getByTestId("period-7").click();
  await expect(page.getByTestId("delivery-analytics")).toHaveAttribute("data-days", "7");
  await expect(page.getByTestId("email-by-type").locator("tr", { hasText: TAG }).locator("td").nth(1)).toHaveText("4");
  await expect(page.getByTestId("analytics-daily").locator("tbody tr")).toHaveCount(7);
  await expect(page.locator("body")).not.toContainText("te***@example.com");
  await expect(page.locator("body")).not.toContainText("98******01");
});

test("staff without the notifications permission cannot open it", async ({ page }) => {
  await staffLogin(page, "writer@example.com", "CONTENT_WRITER", /\/admin/);
  await page.goto("/admin/notifications/analytics");
  await expect(page).not.toHaveURL(/\/admin\/notifications\/analytics/);
});

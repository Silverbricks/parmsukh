// Addendum AD – Communication & Content Management Centre (owner master command, 23 Dec 2026). P1: notification rules
// per category (locked categories cannot be weakened, even by a crafted request), the outbox honours a rule, failed
// emails are retried automatically and by hand (audited), and the Control Centre home shows each role only its modules.
// Fictional TEST accounts and addresses in the isolated e2e database; email goes to the local fake Resend server only.
import path from "node:path";
import { execFileSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const DB_URL = `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}`;
const db = new PrismaClient({ datasources: { db: { url: DB_URL } } });
const RESEND = "http://127.0.0.1:2632";
const resendMode = (mode: string, times = -1) => fetch(`${RESEND}/__mode`, { method: "POST", body: JSON.stringify({ mode, times }) });
const lastAudit = (action: string) => db.auditLog.findFirst({ where: { action }, orderBy: { createdAt: "desc" } });

test.afterAll(async () => {
  await resendMode("ok", 0);
  await db.notificationRule.deleteMany({});
  await db.$disconnect();
});

test("rules: locked categories are fixed on the page; switching a topic off stops its messages", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/notifications/rules");
  for (const c of ["ACCOUNT", "SECURITY", "RECEIPTS"]) await expect(page.getByTestId(`locked-${c}`)).toBeVisible();
  await expect(page.getByTestId("locked-GENERAL")).toHaveCount(0);
  // A locked category offers only CRITICAL and HIGH.
  await expect(page.getByTestId("rule-SECURITY").locator("select option")).toHaveText(["Critical", "High"]);
  await expect(page.getByTestId("rule-SECURITY").getByRole("checkbox", { name: "SECURITY on" })).toBeDisabled();

  await page.getByRole("checkbox", { name: "GENERAL on" }).uncheck();
  await page.getByRole("button", { name: "Save rules" }).click();
  await expect(page.getByText("Saved 1 change(s).")).toBeVisible();
  expect(await db.notificationRule.findUnique({ where: { category: "GENERAL" } })).toMatchObject({ enabled: false });
  expect((await lastAudit("NOTIFICATION_RULES_SAVED"))?.meta).toContain("GENERAL: off");

  // An announcement (GENERAL, in-app) now reaches nobody; switched back on, it reaches members again.
  const send = async (subject: string) => {
    await page.goto("/admin/notifications");
    await page.locator("input[name=subject]").fill(subject);
    await page.locator("textarea[name=message]").fill("TEST announcement for the rules check.");
    await page.getByRole("button", { name: "Send to all members" }).click();
    await expect(page.getByText(/Sent to \d+ member\(s\)\./)).toBeVisible();
  };
  await send("TEST rule off");
  expect(await db.notification.count({ where: { subject: "TEST rule off" } })).toBe(0);
  await page.goto("/admin/notifications/rules");
  await page.getByRole("checkbox", { name: "GENERAL on" }).check();
  await page.getByRole("button", { name: "Save rules" }).click();
  await expect(page.getByText("Saved 1 change(s).")).toBeVisible();
  await send("TEST rule on");
  expect(await db.notification.count({ where: { subject: "TEST rule on", channel: "IN_APP", category: "GENERAL" } })).toBeGreaterThan(0);
  await db.notification.deleteMany({ where: { subject: { in: ["TEST rule off", "TEST rule on"] } } });
});

test("a crafted request that switches a locked category off is refused, saves nothing and is audited", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/notifications/rules");
  await page.locator('input[type=hidden][name="SECURITY:enabled"]').evaluate((el) => el.remove());
  await page.getByRole("checkbox", { name: "GENERAL on" }).uncheck(); // a change that must NOT be saved with it
  await page.getByRole("button", { name: "Save rules" }).click();
  await expect(page.getByText("Account, security and receipt notifications cannot be switched off.")).toBeVisible();
  expect(await db.notificationRule.findUnique({ where: { category: "SECURITY" } })).toBeNull();
  expect(await db.notificationRule.findUnique({ where: { category: "GENERAL" } })).toMatchObject({ enabled: true });
  const a = await lastAudit("NOTIFICATION_RULE_REFUSED");
  expect(a?.entityId).toBe("SECURITY");
  expect(a?.meta).toContain("lockedOff");
});

test("failed emails: retried automatically with the reason kept, then once more by hand (audited)", async ({ page }) => {
  const row = await db.notification.create({
    data: { channel: "EMAIL", email: "retry.test@example.com", subject: "TEST retry notice", message: "TEST: your order has shipped.", category: "ORDERS", priority: "NORMAL", status: "FAILED", attempts: 1, nextAttemptAt: new Date(Date.now() - 60_000) },
  });
  const runJob = () => JSON.parse(execFileSync(process.execPath, ["node_modules/tsx/dist/cli.mjs", "--conditions=react-server", "tests/e2e/run-notification-retry.mts"], {
    env: { ...process.env, DATABASE_URL: DB_URL, RESEND_API_KEY: "re_test_0123456789abcdef", RESEND_FROM_EMAIL: "Parmsukh <noreply@parmsukh.com>", RESEND_API_BASE: RESEND },
  }).toString().trim().split("\n").pop()!) as { sent: number; failed: number };

  await resendMode("reject403");
  expect(await runJob()).toEqual({ sent: 0, failed: 1 });
  let r = await db.notification.findUniqueOrThrow({ where: { id: row.id } });
  expect(r.status).toBe("FAILED");
  expect(r.attempts).toBe(2);
  expect(r.failureReason).toContain("not verified");
  expect(r.failureReason).not.toContain("@");
  // NORMAL priority: the second retry waits about 30 minutes; a run now does nothing.
  expect(Math.round((r.nextAttemptAt!.getTime() - Date.now()) / 60_000)).toBeGreaterThanOrEqual(29);
  expect(await runJob()).toEqual({ sent: 0, failed: 0 });

  // Automatic retries used up: the history page offers one more by hand.
  await db.notification.update({ where: { id: row.id }, data: { attempts: 4, nextAttemptAt: null } });
  await resendMode("ok", 0);
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/notifications/history");
  const item = page.getByTestId(`failed-${row.id}`);
  await expect(item).toContainText("TEST retry notice");
  await expect(item).toContainText("re***@example.com");
  await expect(item).not.toContainText("retry.test@example.com");
  await expect(item).toContainText("No automatic retries left.");
  await item.getByRole("button", { name: "Retry now" }).click();
  await expect(page.getByText("The email was sent.")).toBeVisible();
  await expect(page).toHaveURL(/retried=sent/);
  r = await db.notification.findUniqueOrThrow({ where: { id: row.id } });
  expect(r).toMatchObject({ status: "SENT", attempts: 5, failureReason: null });
  expect(r.providerMessageId).toBeTruthy();
  const a = await lastAudit("NOTIFICATION_RETRY");
  expect(a?.entityId).toBe(row.id);
  expect(a?.meta).toContain("sent");
  await expect(page.getByTestId("history-cat-ORDERS")).toBeVisible();
  await db.notification.delete({ where: { id: row.id } });
});

test("Control Centre home: each role sees only its modules; rules and history stay closed to others", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/control-centre");
  for (const k of ["notifications", "email", "messages", "cms", "announcements", "translations"]) await expect(page.getByTestId(`cc-${k}`)).toBeVisible();
  await expect(page.getByTestId("cc-notifications-facts")).toContainText("Failed notifications:");
  await page.getByTestId("cc-notifications").getByRole("link", { name: "Notification rules" }).click();
  await expect(page).toHaveURL(/\/admin\/notifications\/rules$/);

  await staffLogin(page, "writer@example.com", "CONTENT_WRITER", /\/admin/);
  await page.goto("/admin/control-centre");
  await expect(page.getByTestId("cc-cms")).toBeVisible();
  await expect(page.getByTestId("cc-cms").getByRole("link", { name: "Knowledge Centre" })).toBeVisible();
  await expect(page.getByTestId("cc-cms").getByRole("link", { name: "CMS control centre" })).toHaveCount(0);
  await expect(page.getByTestId("cc-cms-facts")).toHaveCount(0);
  for (const k of ["notifications", "email", "messages", "announcements", "translations"]) await expect(page.getByTestId(`cc-${k}`)).toHaveCount(0);
  for (const p of ["/admin/notifications/rules", "/admin/notifications/history"]) {
    await page.goto(p);
    await expect(page).not.toHaveURL(new RegExp(`${p}$`));
  }
});

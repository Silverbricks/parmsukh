// Staff sign-in by emailed code (owner "Easy Login" decision, 20 Dec 2026), on the test server started with
// STAFF_2FA=email (playwright.config.ts, port 3101). Every staff sign-in needs the password AND the emailed code; the
// authenticator app is optional; a Super Admin gets single-use recovery codes for when email fails. The same accounts on
// the default server (authenticator mode) must still set up the authenticator. Fictional TEST accounts only.
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { latestCode } from "./staff";

const EMAIL_MODE = "http://localhost:3101", DEFAULT_MODE = "http://localhost:3100";
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const SUPER = "test-emailmode-super@example.com", RECEPTION = "test-emailmode-reception@example.com";
const PW = "email mode staff passphrase";
test.describe.configure({ mode: "serial" });
let recovery: string[] = [];

test.beforeAll(async () => {
  const passwordHash = await bcrypt.hash(PW, 10);
  for (const [email, role, name] of [[SUPER, "SUPER_ADMIN", "TEST Emailmode Super"], [RECEPTION, "RECEPTIONIST", "TEST Emailmode Reception"]] as const)
    await db.user.upsert({ where: { email }, update: {}, create: { email, role, name, passwordHash, active: true, emailVerifiedAt: new Date() } });
});

async function password(page: Page, base: string, email: string) {
  await page.goto(`${base}/staff-login`);
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", PW);
  const since = Date.now();
  await page.click("button[type=submit]");
  return since;
}

test("Super Admin: password, then the emailed code; recovery codes are shown once; no authenticator needed", async ({ page }) => {
  const since = await password(page, EMAIL_MODE, SUPER);
  const step = page.getByTestId("staff-code-step");
  await expect(step).toBeVisible();
  await expect(page.getByTestId("code-recovery-help")).toBeVisible();
  // The password alone opens nothing (checked in a second tab, so this one keeps its code step).
  const other = await page.context().newPage();
  await other.goto(`${EMAIL_MODE}/admin`);
  await expect(other).toHaveURL(/\/staff-login/);
  await other.close();
  await page.fill("input[name=code]", await latestCode(SUPER, since));
  await step.getByRole("button", { name: "Verify and sign in" }).click();
  await expect(page.getByTestId("totp-recovery")).toContainText("As Super Admin you also get recovery codes");
  recovery = await page.getByTestId("recovery-codes").locator("li").allInnerTexts();
  expect(recovery.length).toBeGreaterThanOrEqual(8);
  await page.getByTestId("totp-continue").click();
  await expect(page).toHaveURL(/\/admin/);
  await expect(page.getByTestId("mfa-off")).toHaveCount(0); // emailed codes are on
  const u = await db.user.findUniqueOrThrow({ where: { email: SUPER } });
  expect(u.totpEnabledAt).toBeNull();
  expect(u.totpRecovery).not.toContain(recovery[0]); // stored hashed
  expect(await db.auditLog.count({ where: { action: "STAFF_RECOVERY_CODES_ISSUED", entityId: u.id } })).toBe(1);
});

test("Super Admin: a recovery code works once in place of the emailed code", async ({ page }) => {
  await password(page, EMAIL_MODE, SUPER);
  const step = page.getByTestId("staff-code-step");
  await page.fill("input[name=code]", "aaaaa-aaaaa");
  await step.getByRole("button", { name: "Verify and sign in" }).click();
  await expect(page.getByText("That recovery code is not right")).toBeVisible();
  await page.fill("input[name=code]", recovery[0]);
  await step.getByRole("button", { name: "Verify and sign in" }).click();
  await expect(page).toHaveURL(/\/admin/);
  const u = await db.user.findUniqueOrThrow({ where: { email: SUPER } });
  const login = await db.auditLog.findFirst({ where: { action: "LOGIN", entityId: u.id }, orderBy: { createdAt: "desc" } });
  expect(login?.meta ?? "").toContain("recovery-code");
  // Used up: the same code is refused next time.
  await page.context().clearCookies();
  await password(page, EMAIL_MODE, SUPER);
  await page.fill("input[name=code]", recovery[0]);
  await page.getByTestId("staff-code-step").getByRole("button", { name: "Verify and sign in" }).click();
  await expect(page.getByText("That recovery code is not right")).toBeVisible();
});

test("other staff: password and emailed code; the session is not accepted by a server in authenticator mode", async ({ page }) => {
  const since = await password(page, EMAIL_MODE, RECEPTION);
  const step = page.getByTestId("staff-code-step");
  await expect(step).toBeVisible();
  await expect(page.getByTestId("code-recovery-help")).toBeVisible();
  await page.fill("input[name=code]", await latestCode(RECEPTION, since));
  await step.getByRole("button", { name: "Verify and sign in" }).click();
  await expect(page).toHaveURL(/\/admin/);
  expect((await db.user.findUniqueOrThrow({ where: { email: RECEPTION } })).totpRecovery).toBeNull(); // codes are for Super Admins
  // Cookies are shared by host, not port: the default-mode server refuses this session (no authenticator yet).
  await page.goto(`${DEFAULT_MODE}/admin`);
  await expect(page).toHaveURL(/\/staff-login/);
  // ...and there the same account must set up the authenticator after the emailed code.
  await page.context().clearCookies();
  const since2 = await password(page, DEFAULT_MODE, RECEPTION);
  const code = page.getByTestId("staff-code-step"), enrol = page.getByTestId("staff-totp-enrol");
  await expect(code.or(enrol)).toBeVisible();
  if (await code.isVisible()) {
    await page.fill("input[name=code]", await latestCode(RECEPTION, since2));
    await code.getByRole("button").click();
  }
  await expect(enrol).toBeVisible();
});

test("patient accounts cannot use the staff sign-in in email mode", async ({ page }) => {
  const patient = await db.user.findFirstOrThrow({ where: { role: "PATIENT", email: { not: null }, passwordHash: { not: null } } });
  await page.goto(`${EMAIL_MODE}/staff-login`);
  await page.fill("input[name=email]", patient.email!);
  await page.fill("input[name=password]", "whatever passphrase");
  await page.click("button[type=submit]");
  await expect(page.getByTestId("staff-code-step")).toHaveCount(0);
  await expect(page).toHaveURL(/\/staff-login/);
});

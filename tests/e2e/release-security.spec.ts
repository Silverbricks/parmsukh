// Release readiness 13 Dec 2026, in the browser: every staff account sets up an authenticator app at its first
// sign-in (after the emailed code); codes cannot be replayed; recovery codes work once; a Super Admin can reset a lost
// authenticator (never their own) and sign an account out everywhere; security alerts go to the configured address;
// the audit log can be searched and exported (export audited). Synthetic accounts only.
import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { latestCode, nextTotp, savedTotp, staffLogin } from "./staff";
import { stepAt, totpCode } from "../../src/lib/totp";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(async () => { await db.$disconnect(); });

const STAFF = { email: "mfa.desk@example.com", password: "mfa desk passphrase 42", name: "Mfa Testdesk" };
const ALERTS = "security.alerts@example.com";
const MAIL_DIR = path.resolve("tmp-e2e/mail");

/** Emails to `to` since `since` (fake mail server folder). */
function mailsTo(to: string, since: number) {
  if (!fs.existsSync(MAIL_DIR)) return [];
  return fs.readdirSync(MAIL_DIR).filter((f) => f.endsWith(".json") && Number(f.split("-")[0]) >= since - 1000)
    .map((f) => JSON.parse(fs.readFileSync(path.join(MAIL_DIR, f), "utf8")) as { to: string | string[]; subject: string; text?: string })
    .filter((m) => (Array.isArray(m.to) ? m.to.join(",") : String(m.to)).toLowerCase().includes(to));
}

async function passwordStep(page: Page) {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", STAFF.email);
  await page.fill("input[name=password]", STAFF.password);
  await page.click("button[type=submit]");
}

test.beforeAll(async () => {
  await db.user.create({ data: { role: "RECEPTIONIST", name: STAFF.name, email: STAFF.email, passwordHash: await bcrypt.hash(STAFF.password, 10) } });
});

test("Super Admin sets the security-alert address (only a Super Admin can)", async ({ page }) => {
  await staffLogin(page, "platform@example.com", "PLATFORM_ADMIN", /\/admin/);
  await page.goto("/admin/settings");
  await expect(page.getByTestId("security-alerts")).toContainText("Only a Super Admin can change this address");
  await expect(page.getByTestId("security-alerts").locator("input[name=security_alert_email]")).toHaveCount(0);
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/settings");
  const box = page.getByTestId("security-alerts");
  await box.locator("input[name=security_alert_email]").fill(ALERTS);
  await box.getByRole("button", { name: "Save" }).click();
  await expect(box).toContainText("Settings saved");
  expect((await db.clinicSetting.findUnique({ where: { key: "security_alert_email" } }))?.value).toBe(ALERTS);
});

test("first sign-in: emailed code, then authenticator set-up with recovery codes; later sign-ins ask for the authenticator only", async ({ page }) => {
  let since = Date.now();
  await passwordStep(page);
  await expect(page.getByTestId("staff-code-step")).toBeVisible();
  await page.fill("input[name=code]", await latestCode(STAFF.email, since));
  await page.getByTestId("staff-code-step").getByRole("button").click();
  // No session yet: the admin area is still closed until the authenticator is set up.
  const enrol = page.getByTestId("staff-totp-enrol");
  await expect(enrol).toBeVisible();
  const secret = (await page.getByTestId("totp-secret").innerText()).replace(/\s/g, "");
  expect(secret).toMatch(/^[A-Z2-7]{32}$/);
  await expect(enrol.getByRole("link", { name: "Open in authenticator app" })).toHaveAttribute("href", /^otpauth:\/\/totp\/PARMSUKH%3Amfa\.desk%40example\.com\?secret=/);
  const pending = await db.user.findUniqueOrThrow({ where: { email: STAFF.email } });
  expect(pending.totpEnabledAt).toBeNull();
  expect(pending.totpPendingEnc).not.toContain(secret); // stored encrypted
  // A wrong code keeps the set-up screen.
  await page.fill("input[name=code]", String((Number(totpCode(secret, stepAt(Date.now()))) + 500_000) % 1_000_000).padStart(6, "0"));
  await enrol.getByRole("button").click();
  await expect(enrol).toContainText("not right");
  since = Date.now();
  await page.fill("input[name=code]", await nextTotp(STAFF.email, secret));
  await enrol.getByRole("button").click();
  const rec = page.getByTestId("totp-recovery");
  await expect(rec).toBeVisible();
  const codes = (await page.getByTestId("recovery-codes").locator("li").allInnerTexts()).map((c) => c.trim());
  expect(codes).toHaveLength(8);
  fs.writeFileSync(path.resolve("tmp-e2e/totp/recovery.json"), JSON.stringify(codes));
  await page.getByTestId("totp-continue").click();
  await expect(page).toHaveURL(/\/admin/);
  const on = await db.user.findUniqueOrThrow({ where: { email: STAFF.email } });
  expect(on.totpEnabledAt).not.toBeNull();
  expect(on.totpPendingEnc).toBeNull();
  expect(on.totpRecovery).not.toContain(codes[0]); // only hashes are kept
  expect(await db.auditLog.count({ where: { action: "STAFF_TOTP_ENROLLED", entityId: on.id } })).toBe(1);
  await expect.poll(() => mailsTo(ALERTS, since).some((m) => m.subject.includes("authenticator set up") && (m.text ?? "").includes(STAFF.name))).toBe(true);

  // Next sign-in: straight to the authenticator (no emailed code), and a used code cannot be replayed.
  since = Date.now();
  await passwordStep(page);
  const step = page.getByTestId("staff-totp-step");
  await expect(step).toBeVisible();
  const last = savedTotp(STAFF.email)!;
  await page.fill("input[name=code]", totpCode(last.secret, last.last));
  await step.getByRole("button").click();
  await expect(step).toContainText("already used");
  await page.fill("input[name=code]", await nextTotp(STAFF.email));
  await step.getByRole("button").click();
  await expect(page).toHaveURL(/\/admin/);
  expect(mailsTo(STAFF.email, since).filter((m) => /sign-in code/i.test(m.subject + (m.text ?? "")))).toHaveLength(0);
});

test("a recovery code signs in once and raises a security alert", async ({ page }) => {
  const codes = JSON.parse(fs.readFileSync(path.resolve("tmp-e2e/totp/recovery.json"), "utf8")) as string[];
  const since = Date.now();
  await passwordStep(page);
  await page.fill("input[name=code]", codes[2]);
  await page.getByTestId("staff-totp-step").getByRole("button").click();
  await expect(page).toHaveURL(/\/admin/);
  await passwordStep(page);
  await page.fill("input[name=code]", codes[2]);
  await page.getByTestId("staff-totp-step").getByRole("button").click();
  await expect(page.getByTestId("staff-totp-step")).toContainText("not right");
  const u = await db.user.findUniqueOrThrow({ where: { email: STAFF.email } });
  expect(JSON.parse(u.totpRecovery!)).toHaveLength(7);
  await expect.poll(() => mailsTo(ALERTS, since).some((m) => m.subject.includes("recovery code used"))).toBe(true);
});

test("Super Admin resets a lost authenticator (with a reason, never their own) and signs an account out everywhere", async ({ page, browser }) => {
  // The staff member is signed in on another device.
  const other = await browser.newContext();
  const otherPage = await other.newPage();
  await otherPage.goto("/staff-login");
  await otherPage.fill("input[name=email]", STAFF.email);
  await otherPage.fill("input[name=password]", STAFF.password);
  await otherPage.click("button[type=submit]");
  await otherPage.fill("input[name=code]", await nextTotp(STAFF.email));
  await otherPage.getByTestId("staff-totp-step").getByRole("button").click();
  await expect(otherPage).toHaveURL(/\/admin/);

  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/staff");
  await expect(page.getByTestId(`totp-${STAFF.email}`)).toContainText("Set up");
  const box = page.getByTestId("staff-security");
  const me = await db.user.findUniqueOrThrow({ where: { email: "super@example.com" } });
  // Not one's own authenticator.
  await box.locator("select[name=id]").selectOption(me.id);
  await box.locator("select[name=op]").selectOption("resetTotp");
  await box.locator("input[name=reason]").fill("Testing the own-account rule");
  await box.getByRole("button", { name: "Apply" }).click();
  await expect(box).toContainText("cannot reset your own authenticator");
  // A reason is required.
  const target = await db.user.findUniqueOrThrow({ where: { email: STAFF.email } });
  await box.locator("select[name=id]").selectOption(target.id);
  await box.locator("select[name=op]").selectOption("resetTotp");
  await box.locator("input[name=reason]").fill("short");
  await box.getByRole("button", { name: "Apply" }).click();
  await expect(box).toContainText("Give a reason");
  const since = Date.now();
  await box.locator("input[name=reason]").fill("Phone lost on 13 Dec, confirmed by phone call");
  await box.getByRole("button", { name: "Apply" }).click();
  await expect(box).toContainText("was reset");
  const after = await db.user.findUniqueOrThrow({ where: { id: target.id } });
  expect(after.totpEnabledAt).toBeNull();
  expect(after.totpSecretEnc).toBeNull();
  expect(after.sessionVersion).toBe(target.sessionVersion + 1);
  await expect.poll(() => mailsTo(ALERTS, since).some((m) => m.subject.includes("authenticator reset"))).toBe(true);
  // The other device was signed out by the reset.
  await otherPage.goto("/admin");
  await expect(otherPage).toHaveURL(/\/staff-login/);

  // Next sign-in sets the authenticator up again (after the emailed code).
  const s2 = Date.now();
  await otherPage.goto("/staff-login");
  await otherPage.fill("input[name=email]", STAFF.email);
  await otherPage.fill("input[name=password]", STAFF.password);
  await otherPage.click("button[type=submit]");
  await otherPage.fill("input[name=code]", await latestCode(STAFF.email, s2));
  await otherPage.getByTestId("staff-code-step").getByRole("button").click();
  await expect(otherPage.getByTestId("staff-totp-enrol")).toBeVisible();
  const secret = (await otherPage.getByTestId("totp-secret").innerText()).replace(/\s/g, "");
  await otherPage.fill("input[name=code]", await nextTotp(STAFF.email, secret));
  await otherPage.getByTestId("staff-totp-enrol").getByRole("button").click();
  await otherPage.getByTestId("totp-continue").click();
  await expect(otherPage).toHaveURL(/\/admin/);

  // Sign out everywhere.
  await page.goto("/admin/staff");
  await box.locator("select[name=id]").selectOption(target.id);
  await box.locator("select[name=op]").selectOption("signout");
  await box.getByRole("button", { name: "Apply" }).click();
  await expect(box).toContainText("signed out on every device");
  await otherPage.goto("/admin");
  await expect(otherPage).toHaveURL(/\/staff-login/);
  await other.close();
  expect(await db.auditLog.count({ where: { entityId: target.id, action: { in: ["STAFF_TOTP_RESET", "USER_SIGNED_OUT_EVERYWHERE"] } } })).toBe(2);
});

test("a Platform Admin cannot reset authenticators", async ({ page }) => {
  await staffLogin(page, "platform@example.com", "PLATFORM_ADMIN", /\/admin/);
  await page.goto("/admin/staff");
  await expect(page.getByTestId("staff-security").locator("select[name=op] option[value=resetTotp]")).toHaveCount(0);
});

test("repeated wrong authenticator codes stop the sign-in and alert the admins", async ({ page }) => {
  // A separate account, so earlier wrong codes in this file do not count towards its limit.
  const LOCK = "mfa.lock@example.com";
  await db.user.create({ data: { role: "RECEPTIONIST", name: "Mfa Testlock", email: LOCK, passwordHash: await bcrypt.hash("receptionist test passphrase", 10) } });
  await staffLogin(page, LOCK, "RECEPTIONIST", /\/admin/); // sets the authenticator up
  const since = Date.now();
  const lockStep = async () => {
    await page.context().clearCookies();
    await page.goto("/staff-login");
    await page.fill("input[name=email]", LOCK);
    await page.fill("input[name=password]", "receptionist test passphrase");
    await page.click("button[type=submit]");
  };
  await lockStep();
  const step = page.getByTestId("staff-totp-step");
  for (let i = 0; i < 4; i++) {
    await page.fill("input[name=code]", "000000");
    await step.getByRole("button").click();
    await expect(step).toContainText("not right");
  }
  await page.fill("input[name=code]", "000000");
  await step.getByRole("button").click();
  await expect(page.getByText(/Too many failed attempts/)).toBeVisible();
  await expect.poll(() => mailsTo(ALERTS, since).some((m) => m.subject.includes("authenticator codes failing") && (m.text ?? "").includes("Mfa Testlock"))).toBe(true);
  // Even the right code now waits for the lock to pass.
  await lockStep();
  await page.fill("input[name=code]", await nextTotp(LOCK));
  await step.getByRole("button").click();
  await expect(page.getByText(/Too many failed attempts/)).toBeVisible();
  await expect(page).not.toHaveURL(/\/admin/);
});

test("audit log: search by staff member, action and dates; export is audited and limited to senior admins", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  const today = new Date().toISOString().slice(0, 10);
  await page.goto(`/admin/audit?action=STAFF_TOTP_RESET&from=${today}&to=${today}`);
  await expect(page.getByTestId("audit-count")).toContainText("of 1 matching");
  await page.goto("/admin/audit?user=Mfa%20Testdesk&q=enrolled");
  await expect(page.locator("table")).toContainText("Staff Totp Enrolled");
  await page.goto("/admin/audit?from=2000-01-01&to=2000-01-02");
  await expect(page.getByTestId("audit-count")).toContainText("of 0 matching");
  await page.goto("/admin/audit?action=STAFF_TOTP_RESET");
  const href = await page.getByTestId("audit-export").getAttribute("href");
  expect(href).toContain("action=STAFF_TOTP_RESET");
  const res = await page.request.get(href!);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("text/csv");
  const csv = await res.text();
  expect(csv.split("\r\n")).toHaveLength(2);
  expect(csv).toContain("STAFF_TOTP_RESET");
  expect(await db.auditLog.count({ where: { action: "AUDIT_LOG_EXPORTED" } })).toBeGreaterThan(0);
  // Without audit:export the link is absent and the file is refused.
  await db.user.upsert({
    where: { email: "clinicadmin@example.com" }, update: {},
    create: { role: "DOCTOR_ADMIN", name: "Clinic Admin", email: "clinicadmin@example.com", passwordHash: await bcrypt.hash("doctor_admin test passphrase", 10) },
  });
  await staffLogin(page, "clinicadmin@example.com", "DOCTOR_ADMIN", /\/admin/);
  expect((await page.request.get("/api/admin/audit/export")).status()).toBe(403);
});

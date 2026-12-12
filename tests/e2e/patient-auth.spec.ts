// End-to-end tests of patient registration and authentication in a real browser against the production
// build. Emails go to a local fake Resend API (see playwright.config.ts) – nothing is sent.
import { expect, test, type Page } from "@playwright/test";
import { submitStaffLogin } from "./staff";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { fillAddress } from "./address";

const MAIL_DIR = path.resolve("tmp-e2e/mail");
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const PW = "correct horse battery";
const NEW_PW = "a different long passphrase";

type Mail = { to: string[]; subject: string; text: string; html: string; file: string };
const RESEND = "http://127.0.0.1:2632";
const resendMode = (mode: string, times = -1) => fetch(`${RESEND}/__mode`, { method: "POST", body: JSON.stringify({ mode, times }) });
function mailsTo(email: string): Mail[] {
  return fs.readdirSync(MAIL_DIR).sort().map((f) => ({ ...JSON.parse(fs.readFileSync(path.join(MAIL_DIR, f), "utf8")), file: f }))
    .filter((m: Mail) => m.to.includes(email));
}
async function waitForMail(email: string, kind: "verify-email" | "reset-password" | "confirm-email-change", after = 0) {
  for (let i = 0; i < 50; i++) {
    const m = mailsTo(email).slice(after).reverse().find((x) => x.text.includes(`/${kind}/`));
    if (m) return m.text.match(new RegExp(`https?://[^\\s"<>]+/${kind}/([A-Za-z0-9_-]{43})`))![0];
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`no ${kind} mail for ${email}`);
}

async function register(page: Page, o: { email: string; mobile: string; first?: string; password?: string }) {
  await page.goto("/register");
  await page.fill("input[name=firstName]", o.first ?? "Test");
  await page.fill("input[name=lastName]", "Patient");
  await page.fill("input[name=dob]", "1990-05-20");
  await fillAddress(page);
  await page.fill("input[name=mobile]", o.mobile);
  await page.fill("input[name=email]", o.email);
  await page.fill("input[name=password]", o.password ?? PW);
  await page.fill("input[name=confirmPassword]", o.password ?? PW);
  await page.check("input[name=consent_PRIVACY_POLICY]");
  await page.check("input[name=consent_HEALTH_DATA]");
  await page.click("button:has-text('Create account')");
}
async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", password);
  await page.click("button:has-text('Log in')");
}

test.describe.configure({ mode: "serial" });
test.afterAll(async () => { await db.$disconnect(); });

const ALICE = "alice@example.com";

test("registration sends a confirmation link; unverified accounts cannot log in or open the dashboard", async ({ page }) => {
  await register(page, { email: ALICE, mobile: "9822200001", first: "Alice" });
  await expect(page.getByText(`We've sent a confirmation link to ${ALICE}`)).toBeVisible();
  const link = await waitForMail(ALICE, "verify-email");
  expect(link).toMatch(/^http:\/\/localhost:3100\/verify-email\//);
  expect(mailsTo(ALICE).at(-1)!.text).toContain("expires in 30 minutes");

  const u = await db.user.findUniqueOrThrow({ where: { email: ALICE } });
  expect(u.emailVerifiedAt).toBeNull();
  expect(u.passwordHash).not.toContain(PW);
  expect(await db.patient.findUnique({ where: { userId: u.id } })).toBeNull(); // no patient record until confirmed

  await login(page, ALICE, PW);
  await expect(page.getByText("Please confirm your email address before logging in")).toBeVisible();
  await expect(page.getByRole("button", { name: "Resend confirmation email" })).toBeVisible();
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login/);
  expect((await page.request.get("/api/me/export")).status()).toBe(401);
});

test("resend is rate limited (one link per minute)", async ({ page }) => {
  const before = mailsTo(ALICE).length;
  await page.goto("/verify-email");
  await page.fill("input[name=email]", ALICE);
  await page.click("button:has-text('Resend confirmation email')");
  await expect(page.getByText("If there is an unconfirmed account")).toBeVisible();
  await page.waitForTimeout(1500);
  expect(mailsTo(ALICE).length).toBe(before); // registration email was < 60 s ago: nothing new sent
  // Same generic answer for an unknown address (does not reveal which emails have accounts).
  await page.fill("input[name=email]", "nobody@example.com");
  await page.click("button:has-text('Resend confirmation email')");
  await expect(page.getByText("If there is an unconfirmed account for nobody@example.com")).toBeVisible();
});

test("verification link: opening it does not use it, confirming works once", async ({ page }) => {
  const link = await waitForMail(ALICE, "verify-email");
  await page.goto(link);
  await page.goto(link); // e.g. an email scanner opened it first
  await expect(page.getByRole("button", { name: "Confirm my email address" })).toBeVisible();
  await page.click("button:has-text('Confirm my email address')");
  await expect(page).toHaveURL(/\/login\?verified=1/);
  await expect(page.getByText("Your email address is confirmed")).toBeVisible();
  const u = await db.user.findUniqueOrThrow({ where: { email: ALICE }, include: { patient: true } });
  expect(u.emailVerifiedAt).not.toBeNull();
  expect(u.patient?.mobile).toBe("9822200001");
  await expect.poll(() => mailsTo(ALICE).some((m) => m.subject === "Welcome to PARMSUKH" && m.text.includes(u.patient!.patientCode))).toBe(true);
  await page.goto(link);
  await expect(page.getByText("This link has already been used")).toBeVisible();
});

test("login, dashboard and logout", async ({ page }) => {
  await login(page, ALICE, "wrong password here");
  await expect(page.getByText("Incorrect email or password")).toBeVisible();
  await login(page, ALICE, PW);
  await expect(page).toHaveURL(/\/account/);
  expect((await page.request.get("/api/me/export")).status()).toBe(200);
  await page.goto("/account/profile");
  await expect(page.getByText(`Login email: ${ALICE}`)).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).first().click();
  await page.waitForURL((u) => !u.pathname.startsWith("/account"));
  expect((await page.context().cookies()).some((c) => c.name === "ps_session")).toBe(false);
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login/);
  expect((await page.request.get("/api/me/export")).status()).toBe(401);
});

test("password recovery: single use, signs out other devices, old password stops working", async ({ page, browser }) => {
  const other = await browser.newContext();
  const otherPage = await other.newPage();
  await login(otherPage, ALICE, PW);
  await expect(otherPage).toHaveURL(/\/account/);

  const before = mailsTo(ALICE).length;
  await page.goto("/forgot-password");
  await page.fill("input[name=email]", ALICE);
  await page.click("button:has-text('Email me a reset link')");
  await expect(page.getByText(`If a patient account exists for ${ALICE}`)).toBeVisible();
  const link = await waitForMail(ALICE, "reset-password", before);

  await page.goto(link);
  await page.fill("input[name=password]", "short");
  await page.fill("input[name=confirmPassword]", "short");
  await page.click("button:has-text('Set new password')");
  await expect(page.getByText("at least 8 characters")).toBeVisible(); // a bad password does not use up the link
  await page.fill("input[name=password]", NEW_PW);
  await page.fill("input[name=confirmPassword]", NEW_PW);
  await page.click("button:has-text('Set new password')");
  await expect(page).toHaveURL(/\/login\?reset=1/);

  await otherPage.goto("/account");
  await expect(otherPage).toHaveURL(/\/login/); // the other device was signed out
  await other.close();

  await page.goto(link);
  await expect(page.getByText("This link has already been used")).toBeVisible();
  await login(page, ALICE, PW);
  await expect(page.getByText("Incorrect email or password")).toBeVisible();
  await login(page, ALICE, NEW_PW);
  await expect(page).toHaveURL(/\/account/);
  expect(mailsTo(ALICE).some((m) => m.subject === "PARMSUKH security notice: password changed")).toBe(true);
});

test("expired reset links are rejected", async ({ page }) => {
  await db.authToken.deleteMany({ where: { user: { email: ALICE }, purpose: "RESET_PASSWORD" } }); // clear the rate limit
  const before = mailsTo(ALICE).length;
  await page.goto("/forgot-password");
  await page.fill("input[name=email]", ALICE);
  await page.click("button:has-text('Email me a reset link')");
  const link = await waitForMail(ALICE, "reset-password", before);
  await db.authToken.updateMany({ where: { user: { email: ALICE }, purpose: "RESET_PASSWORD", usedAt: null }, data: { expiresAt: new Date(Date.now() - 1000) } });
  await page.goto(link);
  await expect(page.getByText("This link has expired")).toBeVisible();
  await expect(page.locator("input[name=password]")).toHaveCount(0);
});

test("email change needs the password and a link sent to the new address", async ({ page }) => {
  const NEW = "alice.new@example.com";
  await login(page, ALICE, NEW_PW);
  await expect(page).toHaveURL(/\/account/);
  await page.goto("/account/profile");
  await page.fill("input[name=newEmail]", NEW);
  await page.fill("form:has(input[name=newEmail]) input[name=password]", "not my password!");
  await page.click("button:has-text('Send confirmation link')");
  await expect(page.getByText("Your password is incorrect")).toBeVisible();
  await page.fill("form:has(input[name=newEmail]) input[name=password]", NEW_PW);
  await page.click("button:has-text('Send confirmation link')");
  await expect(page.getByText(`We've sent a confirmation link to ${NEW}`)).toBeVisible();
  expect((await db.user.findUniqueOrThrow({ where: { email: ALICE } })).email).toBe(ALICE); // unchanged until confirmed
  expect(mailsTo(ALICE).some((m) => m.subject === "PARMSUKH security notice: email change requested")).toBe(true);

  const link = await waitForMail(NEW, "confirm-email-change");
  await page.goto(link);
  await page.click("button:has-text('Confirm new email address')");
  await expect(page).toHaveURL(/\/account\/profile\?email=changed/);
  await expect(page.getByText(`Login email: ${NEW}`)).toBeVisible();
  await page.goto(link);
  await expect(page.getByText("This link has already been used")).toBeVisible();

  await page.context().clearCookies();
  await login(page, ALICE, NEW_PW);
  await expect(page.getByText("Incorrect email or password")).toBeVisible();
  await login(page, NEW, NEW_PW);
  await expect(page).toHaveURL(/\/account/);
});

test("existing accounts from before email verification keep their data and can set a password", async ({ page }) => {
  const LEGACY = "legacy@example.com";
  await login(page, LEGACY, "any password at all");
  await expect(page.getByText("use “Forgot password” to set one")).toBeVisible();

  await page.goto("/forgot-password");
  await page.fill("input[name=email]", LEGACY);
  await page.click("button:has-text('Email me a reset link')");
  const link = await waitForMail(LEGACY, "reset-password");
  await page.goto(link);
  await page.fill("input[name=password]", "old account new passphrase");
  await page.fill("input[name=confirmPassword]", "old account new passphrase");
  await page.click("button:has-text('Set new password')");
  await expect(page).toHaveURL(/\/login\?reset=1/);
  await login(page, LEGACY, "old account new passphrase");
  await expect(page).toHaveURL(/\/account/);
  await expect(page.getByText("PAR-LEG001").first()).toBeVisible();
  const p = await db.patient.findUniqueOrThrow({ where: { patientCode: "PAR-LEG001" }, include: { appointments: true, user: true } });
  expect(p.appointments.map((a) => a.ref)).toEqual(["APT-LEGACY1"]);
  expect(p.user?.emailVerifiedAt).not.toBeNull();
});

test("a session stops working when the account is deactivated or its email becomes unverified", async ({ page }) => {
  await login(page, "legacy@example.com", "old account new passphrase");
  await expect(page).toHaveURL(/\/account/);
  await db.user.update({ where: { email: "legacy@example.com" }, data: { emailVerifiedAt: null } });
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login/);
  expect((await page.request.get("/api/me/export")).status()).toBe(401);
  await db.user.update({ where: { email: "legacy@example.com" }, data: { emailVerifiedAt: new Date(), active: false } });
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login/);
  await db.user.update({ where: { email: "legacy@example.com" }, data: { active: true } });
});

test("cannot register with a mobile number on file for a different email", async ({ page }) => {
  await register(page, { email: "impostor@example.com", mobile: "9811100002" });
  // Security audit 2026-12-12: the page gives the same reply as a fresh registration (no account enumeration);
  // nothing is created, and the explanation goes only to the inbox.
  await expect(page.getByText("We've sent a confirmation link to impostor@example.com")).toBeVisible();
  expect(await db.auditLog.count({ where: { action: "REGISTER_BLOCKED" } })).toBeGreaterThan(0);
  expect(await db.user.findUnique({ where: { email: "impostor@example.com" } })).toBeNull();
});

test("weak passwords and mismatched confirmation are refused", async ({ page }) => {
  await register(page, { email: "weak@example.com", mobile: "9822200009", password: "password123" });
  await expect(page.getByText("too easy to guess")).toBeVisible();
  await expect(page.locator("input[name=email]")).toHaveValue("weak@example.com"); // typed details are kept after an error
  await expect(page.locator("input[name=mobile]")).toHaveValue("9822200009");
  await expect(page.locator("input[name=password]")).toHaveValue(""); // passwords are never sent back
  expect(await db.user.findUnique({ where: { email: "weak@example.com" } })).toBeNull();
});

test("repeated failed logins are throttled", async ({ page }) => {
  for (let i = 0; i < 8; i++) {
    await login(page, "alice.new@example.com", `wrong-password-${i}`);
    await expect(page.getByText(/Incorrect email or password|Too many failed attempts/)).toBeVisible();
  }
  await login(page, "alice.new@example.com", NEW_PW); // even the right password is refused while throttled
  await expect(page.getByText("Too many failed attempts")).toBeVisible();
});

test("Resend failure during registration: clear error and no half-created account", async ({ page }) => {
  await resendMode("fail500", -1);
  try {
    await register(page, { email: "outage@example.com", mobile: "9822200011" });
    await expect(page.getByText("We couldn't send the confirmation email")).toBeVisible();
    expect(await db.user.findUnique({ where: { email: "outage@example.com" } })).toBeNull();
    expect(await db.user.findUnique({ where: { mobile: "9822200011" } })).toBeNull();
  } finally { await resendMode("ok", 0); }
  // Once Resend is back, the same person can register normally.
  await register(page, { email: "outage@example.com", mobile: "9822200011" });
  await expect(page.getByText("We've sent a confirmation link to outage@example.com")).toBeVisible();
});

test("expired verification link: refused, and a fresh link can be emailed from the page", async ({ page }) => {
  const E = "late@example.com";
  await register(page, { email: E, mobile: "9822200012" });
  const old = await waitForMail(E, "verify-email");
  await db.authToken.updateMany({ where: { user: { email: E } }, data: { expiresAt: new Date(Date.now() - 1000), createdAt: new Date(Date.now() - 31 * 60_000) } });
  await page.goto(old);
  await expect(page.getByText("This link has expired")).toBeVisible();
  await expect(page.getByRole("button", { name: "Confirm my email address" })).toHaveCount(0);
  const before = mailsTo(E).length;
  await page.click("button:has-text('Email me a new link')");
  await expect(page.getByText("If this account still needs confirming")).toBeVisible();
  const fresh = await waitForMail(E, "verify-email", before);
  expect(fresh).not.toBe(old);
  expect(mailsTo(E).at(-1)!.subject).toContain("expired");
  await page.goto(fresh);
  await page.click("button:has-text('Confirm my email address')");
  await expect(page).toHaveURL(/\/login\?verified=1/);
});

test("resend after the one-minute limit sends a new link and the old one stops working", async ({ page }) => {
  const E = "resend@example.com";
  await register(page, { email: E, mobile: "9822200013" });
  const first = await waitForMail(E, "verify-email");
  await db.authToken.updateMany({ where: { user: { email: E } }, data: { createdAt: new Date(Date.now() - 2 * 60_000) } });
  const before = mailsTo(E).length;
  await page.goto("/verify-email");
  await page.fill("input[name=email]", E);
  await page.click("button:has-text('Resend confirmation email')");
  const second = await waitForMail(E, "verify-email", before);
  expect(second).not.toBe(first);
  await page.goto(first);
  await expect(page.getByText(/already been used|not valid/)).toBeVisible();
  await login(page, E, PW);
  await expect(page.getByText("Please confirm your email address before logging in")).toBeVisible();
});

test("staff can restore access for an old patient with no email; the patient sets the password", async ({ page }) => {
  const E = "found.again@example.com";
  await page.goto("/staff-login");
  await page.fill("input[name=email]", "reception@example.com");
  await page.fill("input[name=password]", "reception test passphrase");
  await submitStaffLogin(page, "reception@example.com", /\/admin/);
  await page.goto("/admin/patients");
  await page.fill("input[name=patientCode]", "PAR-NOMAIL1");
  await page.fill("input[name=email]", E);
  await page.check("input[name=identityChecked]");
  await page.click("button:has-text('Save email & send link')");
  await expect(page.getByText(`A link to set a password was emailed to ${E}`)).toBeVisible();
  await page.context().clearCookies();

  const link = await waitForMail(E, "reset-password");
  await page.goto(link);
  await page.fill("input[name=password]", "my brand new passphrase");
  await page.fill("input[name=confirmPassword]", "my brand new passphrase");
  await page.click("button:has-text('Set new password')");
  await expect(page).toHaveURL(/\/login\?reset=1/);
  await login(page, E, "my brand new passphrase");
  await expect(page).toHaveURL(/\/account/);
  await expect(page.getByText("PAR-NOMAIL1").first()).toBeVisible();
  const audit = await db.auditLog.findFirst({ where: { action: "PATIENT_ACCESS_LINK_SENT" } });
  expect(audit?.role).toBe("RECEPTIONIST");
});

test("no tokens, codes or passwords are written to the outbox or audit log", async () => {
  const tokens = await db.authToken.findMany();
  const notes = JSON.stringify(await db.notification.findMany());
  const audit = JSON.stringify(await db.auditLog.findMany());
  for (const pw of [PW, NEW_PW, "old account new passphrase"]) { expect(notes).not.toContain(pw); expect(audit).not.toContain(pw); }
  expect(notes).not.toMatch(/(verify-email|reset-password|confirm-email-change)\/[A-Za-z0-9_-]{43}/);
  expect(tokens.length).toBeGreaterThan(0);
});

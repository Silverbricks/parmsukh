// End-to-end tests of patient registration and authentication in a real browser against the production
// build. Emails and text messages go to a local fake Resend/Twilio API (see playwright.config.ts) – nothing is sent.
// Commercial Launch SRS (16 Dec 2026): accounts are confirmed with 6-digit email codes (valid 5 minutes, 5 tries,
// single use, a new code replaces the old one); mobiles are confirmed with SMS codes.
import { expect, test, type Page } from "@playwright/test";
import { submitStaffLogin } from "./staff";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { fillAddress, fillRegistryBasics } from "./address";

const MAIL_DIR = path.resolve("tmp-e2e/mail");
const SMS_DIR = path.resolve("tmp-e2e/sms");
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const PW = "correct horse battery";
const NEW_PW = "a different long passphrase";

type Mail = { to: string[]; subject: string; text: string; html: string; file: string };
type Sms = { provider: string; to: string; body: string };
const RESEND = "http://127.0.0.1:2632";
const resendMode = (mode: string, times = -1) => fetch(`${RESEND}/__mode`, { method: "POST", body: JSON.stringify({ mode, times }) });
function mailsTo(email: string): Mail[] {
  return fs.readdirSync(MAIL_DIR).sort().map((f) => ({ ...JSON.parse(fs.readFileSync(path.join(MAIL_DIR, f), "utf8")), file: f }))
    .filter((m: Mail) => m.to.includes(email));
}
function smsTo(e164: string): Sms[] {
  if (!fs.existsSync(SMS_DIR)) return [];
  return fs.readdirSync(SMS_DIR).sort().map((f) => JSON.parse(fs.readFileSync(path.join(SMS_DIR, f), "utf8")) as Sms).filter((s) => s.to === e164);
}
const KIND = { confirm: "confirmation code", reset: "password reset code", change: "confirms your new" } as const;
/** The newest code of this kind emailed to `email` after the first `after` emails (the code is the subject's first word). */
async function waitForCode(email: string, kind: keyof typeof KIND, after = 0) {
  for (let i = 0; i < 50; i++) {
    const m = mailsTo(email).slice(after).reverse().find((x) => x.subject.includes(KIND[kind]));
    if (m) return m.subject.match(/^(\d{6}) /)![1];
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`no ${kind} code for ${email}`);
}
const codes = new Set<string>(); // every code seen, to check none is ever stored or logged
const remember = (c: string) => { codes.add(c); return c; };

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
  await fillRegistryBasics(page);
  await page.click("button:has-text('Register now')");
}
async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", password);
  await page.click("button:has-text('Log in')");
}
/** On a page showing the code box (after registering, or /verify-email after typing the email). */
async function enterCode(page: Page, code: string, button = "Confirm my email address") {
  await page.locator("input[name=code]").first().fill(code);
  await page.click(`button:has-text('${button}')`);
}
async function verifyByPage(page: Page, email: string, code: string) {
  await page.goto("/verify-email");
  await page.locator("[data-testid=verify-code] input[name=email]").fill(email);
  await enterCode(page, code);
}
const wrongFor = (code: string) => (code === "000000" ? "111111" : "000000");

test.describe.configure({ mode: "serial" });
test.afterAll(async () => { await db.$disconnect(); });

const ALICE = "alice@example.com";

test("registration emails a 6-digit code (no link that carries it); unverified accounts cannot log in", async ({ page }) => {
  await register(page, { email: ALICE, mobile: "9822200001", first: "Alice" });
  await expect(page.getByText(`We've sent a 6-digit code to ${ALICE}`)).toBeVisible();
  await expect(page.locator("[data-testid=verify-code] input[name=code]")).toBeVisible();
  const code = remember(await waitForCode(ALICE, "confirm"));
  const mail = mailsTo(ALICE).at(-1)!;
  expect(mail.text).toContain(code);
  expect(mail.text).toContain("expires in 5 minutes");
  expect(mail.text).toContain("http://localhost:3100/verify-email"); // the button opens the code page…
  expect(mail.html).not.toMatch(new RegExp(`href="[^"]*${code}`)); // …and never carries the code

  const u = await db.user.findUniqueOrThrow({ where: { email: ALICE } });
  expect(u.emailVerifiedAt).toBeNull();
  expect(u.passwordHash).not.toContain(PW);
  expect(await db.patient.findUnique({ where: { userId: u.id } })).toBeNull(); // no patient record until confirmed
  const tok = await db.authToken.findFirstOrThrow({ where: { userId: u.id, purpose: "VERIFY_EMAIL" } });
  expect(tok.tokenHash).not.toContain(code); // stored hashed, never as typed
  expect(tok.expiresAt.getTime() - tok.createdAt.getTime()).toBe(5 * 60_000);

  await login(page, ALICE, PW);
  await expect(page.getByText("Please confirm your email address before logging in")).toBeVisible();
  await expect(page.getByRole("button", { name: "Send a new code" })).toBeVisible();
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login/);
  expect((await page.request.get("/api/me/export")).status()).toBe(401);
});

test("a new code at most once a minute, with the same answer for unknown addresses", async ({ page }) => {
  const before = mailsTo(ALICE).length;
  await page.goto("/verify-email");
  await page.locator("[data-testid=resend-code] input[name=email]").fill(ALICE);
  await page.click("button:has-text('Send a new code')");
  await expect(page.getByText("If there is an unconfirmed account")).toBeVisible();
  await page.waitForTimeout(1500);
  expect(mailsTo(ALICE).length).toBe(before); // the registration email was < 60 s ago: nothing new sent
  await page.goto("/verify-email");
  await page.locator("[data-testid=resend-code] input[name=email]").fill("nobody@example.com");
  await page.click("button:has-text('Send a new code')");
  await expect(page.getByText("If there is an unconfirmed account for nobody@example.com")).toBeVisible();
});

test("confirming: a wrong code is refused, the right one works once", async ({ page }) => {
  const code = await waitForCode(ALICE, "confirm");
  await verifyByPage(page, ALICE, wrongFor(code));
  await expect(page.getByText("That code is not right or has expired")).toBeVisible();
  // An unknown address gets exactly the same answer.
  await verifyByPage(page, "nobody@example.com", code);
  await expect(page.getByText("That code is not right or has expired")).toBeVisible();
  await verifyByPage(page, ALICE, code);
  await expect(page).toHaveURL(/\/login\?verified=1/);
  await expect(page.getByText("Your email address is confirmed")).toBeVisible();
  const u = await db.user.findUniqueOrThrow({ where: { email: ALICE }, include: { patient: true } });
  expect(u.emailVerifiedAt).not.toBeNull();
  expect(u.patient?.mobile).toBe("9822200001");
  await expect.poll(() => mailsTo(ALICE).some((m) => m.subject === "Welcome to PARMSUKH" && m.text.includes(u.patient!.patientCode))).toBe(true);
  await verifyByPage(page, ALICE, code); // used up
  await expect(page.getByText("That code is not right or has expired")).toBeVisible();
  expect(await db.auditLog.count({ where: { action: "CODE_REJECTED" } })).toBeGreaterThan(0);
  expect(await db.auditLog.count({ where: { action: "CODE_ACCEPTED" } })).toBeGreaterThan(0);
});

test("five wrong tries burn the code; then even the right code is refused", async ({ page }) => {
  const E = "burn@example.com";
  await register(page, { email: E, mobile: "9822200014" });
  const code = remember(await waitForCode(E, "confirm"));
  for (let i = 0; i < 4; i++) {
    await enterCode(page, wrongFor(code));
    await expect(page.getByText("That code is not right or has expired")).toBeVisible();
  }
  await enterCode(page, wrongFor(code));
  await expect(page.getByText("Too many wrong tries for this code")).toBeVisible();
  await enterCode(page, code);
  await expect(page.getByText(/Too many wrong tries|not right or has expired/)).toBeVisible();
  expect((await db.user.findUniqueOrThrow({ where: { email: E } })).emailVerifiedAt).toBeNull();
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

test("password recovery by code: single use, signs out other devices, old password stops working", async ({ page, browser }) => {
  const other = await browser.newContext();
  const otherPage = await other.newPage();
  await login(otherPage, ALICE, PW);
  await expect(otherPage).toHaveURL(/\/account/);

  const before = mailsTo(ALICE).length;
  await page.goto("/forgot-password");
  await page.fill("input[name=email]", ALICE);
  await page.click("button:has-text('Email me a reset code')");
  await expect(page.getByText(`If a patient account exists for ${ALICE}`)).toBeVisible();
  const code = remember(await waitForCode(ALICE, "reset", before));

  const form = page.locator("[data-testid=reset-code]");
  await form.locator("input[name=code]").fill(code);
  await form.locator("input[name=password]").fill("short");
  await form.locator("input[name=confirmPassword]").fill("short");
  await page.click("button:has-text('Set new password')");
  // Patients need 6+ characters since the owner's "Easy Login" decision (20 Dec 2026; was 8).
  await expect(page.getByText("at least 6 characters")).toBeVisible(); // a bad password does not use a try of the code
  await form.locator("input[name=code]").fill(code);
  await form.locator("input[name=password]").fill(NEW_PW);
  await form.locator("input[name=confirmPassword]").fill(NEW_PW);
  await page.click("button:has-text('Set new password')");
  await expect(page).toHaveURL(/\/login\?reset=1/);

  await otherPage.goto("/account");
  await expect(otherPage).toHaveURL(/\/login/); // the other device was signed out
  await other.close();

  // The code cannot be used again (the page from the email's button asks for the address too).
  await page.goto("/reset-password");
  await page.fill("input[name=email]", ALICE);
  await page.fill("input[name=code]", code);
  await page.fill("input[name=password]", "yet another passphrase");
  await page.fill("input[name=confirmPassword]", "yet another passphrase");
  await page.click("button:has-text('Set new password')");
  await expect(page.getByText("That code is not right or has expired")).toBeVisible();
  await login(page, ALICE, PW);
  await expect(page.getByText("Incorrect email or password")).toBeVisible();
  await login(page, ALICE, NEW_PW);
  await expect(page).toHaveURL(/\/account/);
  expect(mailsTo(ALICE).some((m) => m.subject === "PARMSUKH security notice: password changed")).toBe(true);
});

test("an expired reset code is refused", async ({ page }) => {
  await db.authToken.deleteMany({ where: { user: { email: ALICE }, purpose: "RESET_PASSWORD" } }); // clear the one-minute wait
  const before = mailsTo(ALICE).length;
  await page.goto("/forgot-password");
  await page.fill("input[name=email]", ALICE);
  await page.click("button:has-text('Email me a reset code')");
  const code = remember(await waitForCode(ALICE, "reset", before));
  await db.authToken.updateMany({ where: { user: { email: ALICE }, purpose: "RESET_PASSWORD", usedAt: null }, data: { expiresAt: new Date(Date.now() - 1000) } });
  const form = page.locator("[data-testid=reset-code]");
  await form.locator("input[name=code]").fill(code);
  await form.locator("input[name=password]").fill("an expired attempt here");
  await form.locator("input[name=confirmPassword]").fill("an expired attempt here");
  await page.click("button:has-text('Set new password')");
  await expect(page.getByText("That code is not right or has expired")).toBeVisible();
  await login(page, ALICE, NEW_PW); // the password did not change
  await expect(page).toHaveURL(/\/account/);
});

test("email change needs the password and a code sent to the new address", async ({ page }) => {
  const NEW = "alice.new@example.com";
  await login(page, ALICE, NEW_PW);
  await expect(page).toHaveURL(/\/account/);
  await page.goto("/account/profile");
  await page.fill("input[name=newEmail]", NEW);
  await page.fill("form:has(input[name=newEmail]) input[name=password]", "not my password!");
  await page.click("button:has-text('Send a confirmation code')");
  await expect(page.getByText("Your password is incorrect")).toBeVisible();
  await page.fill("form:has(input[name=newEmail]) input[name=password]", NEW_PW);
  await page.click("button:has-text('Send a confirmation code')");
  await expect(page.getByText(`We've sent a 6-digit code to ${NEW}`)).toBeVisible();
  expect((await db.user.findUniqueOrThrow({ where: { email: ALICE } })).email).toBe(ALICE); // unchanged until confirmed
  expect(mailsTo(ALICE).some((m) => m.subject === "PARMSUKH security notice: email change requested")).toBe(true);

  const code = remember(await waitForCode(NEW, "change"));
  // After a reload the pending code can still be typed in.
  await page.reload();
  const box = page.locator("[data-testid=email-change-code]");
  await box.locator("input[name=code]").fill(wrongFor(code));
  await box.getByRole("button", { name: "Confirm new email address" }).click();
  await expect(page.getByText("That code is not right or has expired")).toBeVisible();
  await box.locator("input[name=code]").fill(code);
  await box.getByRole("button", { name: "Confirm new email address" }).click();
  await expect(page).toHaveURL(/\/account\/profile\?email=changed/);
  await expect(page.getByText(`Login email: ${NEW}`)).toBeVisible();
  await expect(page.locator("[data-testid=email-change-code]")).toHaveCount(0);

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
  await page.click("button:has-text('Email me a reset code')");
  const code = remember(await waitForCode(LEGACY, "reset"));
  const form = page.locator("[data-testid=reset-code]");
  await form.locator("input[name=code]").fill(code);
  await form.locator("input[name=password]").fill("old account new passphrase");
  await form.locator("input[name=confirmPassword]").fill("old account new passphrase");
  await page.click("button:has-text('Set new password')");
  await expect(page).toHaveURL(/\/login\?reset=1/);
  await login(page, LEGACY, "old account new passphrase");
  await expect(page).toHaveURL(/\/account/);
  await expect(page.getByText("PAR-LEG001").first()).toBeVisible();
  const p = await db.patient.findUniqueOrThrow({ where: { patientCode: "PAR-LEG001" }, include: { appointments: true, user: true } });
  expect(p.appointments.map((a) => a.ref)).toEqual(["APT-LEGACY1"]);
  expect(p.user?.emailVerifiedAt).not.toBeNull();
});

test("mobile number confirmed by SMS code: wrong code refused, nothing readable logged", async ({ page }) => {
  const MOBILE = "+919811100001";
  await login(page, "legacy@example.com", "old account new passphrase");
  await expect(page).toHaveURL(/\/account/);
  await page.goto("/account/profile");
  await expect(page.getByTestId("mobile-status")).toContainText("Not confirmed");
  await page.getByRole("button", { name: "Text me a confirmation code" }).click();
  await expect(page.getByText("We've sent a 6-digit code by SMS")).toBeVisible();
  let sms: Sms | undefined;
  await expect.poll(() => { sms = smsTo(MOBILE).at(-1); return !!sms; }).toBe(true);
  expect(sms!.provider).toBe("twilio");
  const code = remember(sms!.body.match(/^(\d{6}) is your PARMSUKH verification code/)![1]);
  const box = page.getByTestId("mobile-verify");
  await box.locator("input[name=code]").fill(wrongFor(code));
  await box.getByRole("button", { name: "Confirm mobile number" }).click();
  await expect(page.getByText("That code is not right or has expired. Check the latest SMS")).toBeVisible();
  await box.locator("input[name=code]").fill(code);
  await box.getByRole("button", { name: "Confirm mobile number" }).click();
  // The profile refreshes after the save: the form gives way to the "Verified" badge.
  await expect(page.getByTestId("mobile-status")).toContainText("Verified");
  await expect(page.getByTestId("mobile-verify")).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId("mobile-status")).toContainText("Verified");
  expect((await db.user.findUniqueOrThrow({ where: { email: "legacy@example.com" } })).mobileVerifiedAt).not.toBeNull();
  const log = await db.smsDelivery.findMany({ where: { tag: "otp" } });
  expect(log.length).toBeGreaterThan(0);
  expect(log.at(-1)!.status).toBe("SENT");
  expect(log.at(-1)!.toMasked).not.toContain("9811100001");
  expect(JSON.stringify(log)).not.toContain(code);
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
  await expect(page.getByText("We've sent a 6-digit code to impostor@example.com")).toBeVisible();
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
  await expect(page.getByText("We've sent a 6-digit code to outage@example.com")).toBeVisible();
});

test("expired confirmation code: refused, and a new code can be sent from the same page", async ({ page }) => {
  const E = "late@example.com";
  await register(page, { email: E, mobile: "9822200012" });
  const old = remember(await waitForCode(E, "confirm"));
  await db.authToken.updateMany({ where: { user: { email: E } }, data: { expiresAt: new Date(Date.now() - 1000), createdAt: new Date(Date.now() - 6 * 60_000) } });
  await enterCode(page, old);
  await expect(page.getByText("That code is not right or has expired")).toBeVisible();
  const before = mailsTo(E).length;
  await page.click("button:has-text('Send a new code')");
  await expect(page.getByText("If there is an unconfirmed account")).toBeVisible();
  const fresh = remember(await waitForCode(E, "confirm", before));
  await enterCode(page, fresh);
  await expect(page).toHaveURL(/\/login\?verified=1/);
});

test("a new code replaces the old one", async ({ page }) => {
  const E = "resend@example.com";
  await register(page, { email: E, mobile: "9822200013" });
  const first = remember(await waitForCode(E, "confirm"));
  await db.authToken.updateMany({ where: { user: { email: E } }, data: { createdAt: new Date(Date.now() - 2 * 60_000) } });
  const before = mailsTo(E).length;
  await page.click("button:has-text('Send a new code')");
  const second = remember(await waitForCode(E, "confirm", before));
  if (second !== first) {
    await verifyByPage(page, E, first);
    await expect(page.getByText("That code is not right or has expired")).toBeVisible();
  }
  await login(page, E, PW);
  await expect(page.getByText("Please confirm your email address before logging in")).toBeVisible();
  await verifyByPage(page, E, second);
  await expect(page).toHaveURL(/\/login\?verified=1/);
});

test("staff can restore access for an old patient with no email; the patient sets the password with the code", async ({ page }) => {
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
  await expect(page.getByText(`A 6-digit code to set a password was emailed to ${E}`)).toBeVisible();
  await page.context().clearCookies();

  const code = remember(await waitForCode(E, "reset"));
  await page.goto("/reset-password");
  await page.fill("input[name=email]", E);
  await page.fill("input[name=code]", code);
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

test("old emailed links lead to the code pages", async ({ page }) => {
  await page.goto(`/verify-email/${"A".repeat(43)}`);
  await expect(page).toHaveURL(/\/verify-email$/);
  await page.goto(`/reset-password/${"A".repeat(43)}`);
  await expect(page).toHaveURL(/\/reset-password$/);
});

test("no codes or passwords are written to the outbox, audit log or delivery logs", async () => {
  const notes = JSON.stringify(await db.notification.findMany());
  const audit = JSON.stringify(await db.auditLog.findMany());
  const logs = JSON.stringify([await db.emailDelivery.findMany(), await db.smsDelivery.findMany()]);
  for (const pw of [PW, NEW_PW, "old account new passphrase"]) { expect(notes).not.toContain(pw); expect(audit).not.toContain(pw); }
  expect(codes.size).toBeGreaterThan(5);
  for (const c of codes) for (const text of [notes, audit, logs]) expect(text).not.toMatch(new RegExp(`(^|[^0-9A-Za-z])${c}([^0-9A-Za-z]|$)`));
  expect(await db.authToken.count()).toBeGreaterThan(0);
});

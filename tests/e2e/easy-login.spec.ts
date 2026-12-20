// Owner "Easy Login" decision (20 Dec 2026): patients choose email + password or an emailed 6-digit code on one page;
// registration may skip the password; patient passwords need 6+ characters (12+ encouraged); the email can be
// remembered on the device (never the password). Fictional TEST people only.
import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { fillAddress, fillRegistryBasics } from "./address";

const MAIL_DIR = path.resolve("tmp-e2e/mail");
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const EMAIL = "test-codeonly@example.com";
test.describe.configure({ mode: "serial" });

type Mail = { to: string[]; subject: string; text: string; html: string };
const mailsTo = (email: string): Mail[] => fs.readdirSync(MAIL_DIR).sort()
  .map((f) => JSON.parse(fs.readFileSync(path.join(MAIL_DIR, f), "utf8")) as Mail).filter((m) => m.to.includes(email));
async function codeFor(email: string, subject: string, after: number) {
  for (let i = 0; i < 50; i++) {
    const m = mailsTo(email).slice(after).reverse().find((x) => x.subject.includes(subject));
    if (m) return m.subject.match(/^(\d{6}) /)![1];
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`no "${subject}" email for ${email}`);
}
async function askForCode(page: Page, email: string) {
  await page.goto("/login");
  await page.getByTestId("login-tab-code").click();
  await page.locator("[data-testid=login-code-request] input[name=email]").fill(email);
  await page.getByRole("button", { name: "Send code" }).click();
  await expect(page.getByTestId("login-code-step")).toBeVisible();
  await expect(page.getByText(`If ${email} has a PARMSUKH patient account`)).toBeVisible();
}

test("register without a password, then sign in with an emailed code", async ({ page }) => {
  const before = fs.existsSync(MAIL_DIR) ? mailsTo(EMAIL).length : 0;
  await page.goto("/register");
  await expect(page.getByText("Password (optional)")).toBeVisible();
  await page.fill("input[name=firstName]", "Codeonly");
  await page.fill("input[name=lastName]", "Testpatient");
  await fillAddress(page);
  await page.fill("input[name=mobile]", "9833300011");
  await page.fill("input[name=email]", EMAIL);
  await fillRegistryBasics(page);
  await page.click("button:has-text('Register now')");
  const confirm = await codeFor(EMAIL, "confirmation code", before);
  await page.locator("[data-testid=verify-code] input[name=code]").fill(confirm);
  await page.click("button:has-text('Confirm my email')");
  await expect(page).toHaveURL(/\/login\?verified=1/);
  const u = await db.user.findUniqueOrThrow({ where: { email: EMAIL } });
  expect(u.passwordHash).toBeNull();
  expect(u.emailVerifiedAt).not.toBeNull();

  // The password option cannot sign in an account that has no password.
  await page.locator("[data-testid=login-password-form] input[name=email]").fill(EMAIL);
  await page.locator("[data-testid=login-password-form] input[name=password]").fill("anything-at-all");
  await page.click("button:has-text('Log in')");
  await expect(page.getByText("Incorrect email or password")).toBeVisible();
  await expect(page).toHaveURL(/\/login/);

  const sent = mailsTo(EMAIL).length;
  await askForCode(page, EMAIL);
  const code = await codeFor(EMAIL, "sign-in code", sent);
  await expect(page.getByTestId("login-code-resend")).toBeDisabled(); // a new code only after 60 seconds
  await expect(page.getByText(/You can ask for a new code in \d+ seconds/)).toBeVisible();
  const wrong = code === "000000" ? "111111" : "000000";
  await page.locator("[data-testid=login-code-form] input[name=code]").fill(wrong);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByTestId("login-code-step")).toContainText(/not right|expired/i);
  await page.locator("[data-testid=login-code-form] input[name=code]").fill(code);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/account/);
  const login = await db.auditLog.findFirst({ where: { action: "LOGIN", entityId: u.id }, orderBy: { createdAt: "desc" } });
  expect(login?.meta ?? "").toContain("email-code");

  // No password yet: it is created with a code to the email, and the email cannot be changed until then.
  await page.goto("/account/profile");
  await expect(page.getByTestId("create-password")).toBeVisible();
  await expect(page.getByTestId("email-needs-password")).toBeVisible();

  // The same code cannot be used twice.
  await page.context().clearCookies();
  await page.goto("/login?method=code");
  await page.locator("[data-testid=login-code-request] input[name=email]").fill(EMAIL);
  await page.getByRole("button", { name: "Send code" }).click(); // within 60 s: same reply, no new email
  await page.locator("[data-testid=login-code-form] input[name=code]").fill(code);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByTestId("login-code-step")).toContainText(/not right|expired/i);
  await expect(page).toHaveURL(/\/login/);
  for (const m of mailsTo(EMAIL)) expect(m.subject + m.text + m.html).not.toContain(u.id); // what the patient reads carries no account ids
});

test("an expired sign-in code is refused", async ({ page }) => {
  // Wait out the 60-second gap from the previous test's code before asking again.
  const u = await db.user.findUniqueOrThrow({ where: { email: EMAIL } });
  await db.authToken.updateMany({ where: { userId: u.id, purpose: "SIGN_IN" }, data: { createdAt: new Date(Date.now() - 120_000) } });
  const sent = mailsTo(EMAIL).length;
  await askForCode(page, EMAIL);
  const code = await codeFor(EMAIL, "sign-in code", sent);
  await db.authToken.updateMany({ where: { userId: u.id, purpose: "SIGN_IN", usedAt: null }, data: { expiresAt: new Date(Date.now() - 1000) } });
  await page.locator("[data-testid=login-code-form] input[name=code]").fill(code);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByTestId("login-code-step")).toContainText(/not right|expired/i);
  await expect(page).toHaveURL(/\/login/);
});

test("unknown addresses and staff accounts get the same reply and no email", async ({ page }) => {
  const staff = await db.user.findFirstOrThrow({ where: { role: "SUPER_ADMIN", email: { not: null } } });
  for (const email of ["nobody-here@example.com", staff.email!]) {
    const before = fs.existsSync(MAIL_DIR) ? mailsTo(email).length : 0;
    await askForCode(page, email);
    await page.waitForTimeout(800);
    expect(mailsTo(email).length).toBe(before);
  }
  expect(await db.auditLog.count({ where: { action: "SIGNIN_CODE_REFUSED" } })).toBeGreaterThanOrEqual(2);
});

test("password: show/hide, 6-character minimum with a stronger-password hint, common passwords refused; email remembered", async ({ page }) => {
  // The patient without a password creates one through "Forgot password" (a code to the email).
  const u = await db.user.findUniqueOrThrow({ where: { email: EMAIL } });
  await db.authToken.updateMany({ where: { userId: u.id }, data: { createdAt: new Date(Date.now() - 120_000) } });
  const before = mailsTo(EMAIL).length;
  await page.goto("/forgot-password");
  await page.fill("input[name=email]", EMAIL);
  await page.click("button:has-text('Email me a reset code')");
  const code = await codeFor(EMAIL, "password reset code", before);
  const form = page.locator("[data-testid=reset-code]");
  await form.locator("input[name=code]").fill(code);
  await form.locator("input[name=password]").fill("monkey"); // 6 characters, but on the common list
  await form.locator("input[name=confirmPassword]").fill("monkey");
  await page.click("button:has-text('Set new password')");
  await expect(page.getByText("too easy to guess")).toBeVisible();
  const pw = form.locator("input[name=password]");
  await form.locator("input[name=code]").fill(code);
  await pw.fill("gk7#qm");
  await expect(page.getByTestId("pw-stronger")).toBeVisible(); // allowed, but 12+ is stronger
  await expect(pw).toHaveAttribute("type", "password");
  await form.getByRole("button", { name: "Show password" }).first().click();
  await expect(pw).toHaveAttribute("type", "text");
  await form.getByRole("button", { name: "Hide password" }).first().click();
  await expect(pw).toHaveAttribute("type", "password");
  await form.locator("input[name=confirmPassword]").fill("gk7#qm");
  await page.click("button:has-text('Set new password')");
  await expect(page).toHaveURL(/\/login\?reset=1/);

  await page.locator("[data-testid=login-password-form] input[name=email]").fill(EMAIL);
  await page.locator("[data-testid=login-password-form] input[name=password]").fill("gk7#qm");
  await page.getByTestId("remember-email").check();
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
  expect(await page.evaluate(() => localStorage.getItem("parmsukh.rememberEmail"))).toBe(EMAIL);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain("gk7#qm"); // never the password
  await page.context().clearCookies();
  await page.goto("/login");
  await expect(page.locator("[data-testid=login-password-form] input[name=email]")).toHaveValue(EMAIL);
  await page.getByTestId("login-tab-code").click();
  await expect(page.locator("[data-testid=login-code-request] input[name=email]")).toHaveValue(EMAIL);
});

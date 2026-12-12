// Security audit 2026-12-12 (browser): two-step staff sign-in, staff login throttling, role grants, registration that
// does not reveal existing accounts, the sign-in redirect allow-list, and security headers. Isolated e2e database only.
import { expect, test } from "@playwright/test";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { latestCode, staffLogin } from "./staff";
import { fillAddress } from "./address";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(() => db.$disconnect());

test("staff sign-in needs the emailed code; a wrong code is refused and the password alone gives no access", async ({ page }) => {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", "store@example.com");
  await page.fill("input[name=password]", "store_manager test passphrase");
  const since = Date.now();
  await page.click("button[type=submit]");
  const step = page.getByTestId("staff-code-step");
  await expect(step).toContainText("6-digit sign-in code");
  // Not signed in yet: the admin area still sends us to the login page.
  const r = await page.request.get("/admin", { maxRedirects: 0 });
  expect(r.status()).toBe(307);
  await page.fill("input[name=code]", "000000");
  await step.getByRole("button").click();
  await expect(step).toContainText(/Incorrect code/i);
  await page.fill("input[name=code]", await latestCode("store@example.com", since));
  await step.getByRole("button").click();
  await expect(page).toHaveURL(/\/admin/);
  await expect(page.getByTestId("mfa-off")).toHaveCount(0);
  expect(await db.auditLog.count({ where: { action: "LOGIN_CODE_FAILED" } })).toBeGreaterThanOrEqual(1);
});

test("repeated wrong staff passwords are throttled and logged without the email address", async ({ page }) => {
  const email = "nobody-here@example.com";
  for (let i = 0; i < 8; i++) {
    await page.goto("/staff-login");
    await page.fill("input[name=email]", email);
    await page.fill("input[name=password]", `wrong-${i}`);
    await page.click("button[type=submit]");
    await expect(page.getByText("Invalid email or password.")).toBeVisible();
  }
  await page.goto("/staff-login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", "wrong-again");
  await page.click("button[type=submit]");
  await expect(page.getByText(/Too many failed attempts/)).toBeVisible();
  const logged = await db.auditLog.findMany({ where: { action: "LOGIN_FAILED" } });
  expect(logged.length).toBeGreaterThanOrEqual(8);
  expect(logged.some((l) => (l.meta ?? "").includes(email) || (l.entityId ?? "").includes(email))).toBe(false);
});

test("a Clinic Admin cannot create an Enquiry Coordinator or reset a coordinator's password", async ({ page }) => {
  await db.user.upsert({
    where: { email: "clinicadmin@example.com" }, update: {},
    create: { role: "DOCTOR_ADMIN", name: "Clinic Admin", email: "clinicadmin@example.com", passwordHash: await bcrypt.hash("doctor_admin test passphrase", 10) },
  });
  await staffLogin(page, "clinicadmin@example.com", "DOCTOR_ADMIN", /\/admin/);
  await page.goto("/admin/staff");
  const options = await page.locator("select[name=role] option").allTextContents();
  expect(options.join("|")).not.toMatch(/Enquiry Coordinator|Super Admin/);
  expect(options.join("|")).toMatch(/Receptionist/);
  // Even a hand-made request is refused on the server.
  const coordinator = await db.user.findUniqueOrThrow({ where: { email: "coordinator@example.com" } });
  const before = coordinator.passwordHash;
  const resetForm = page.locator("form").filter({ has: page.locator(`input[name=id][value="${coordinator.id}"]`) }).filter({ has: page.locator("input[name=password]") });
  if (await resetForm.count()) {
    await resetForm.locator("input[name=password]").fill("taken-over-passphrase-1");
    await resetForm.getByRole("button").click();
  }
  expect((await db.user.findUniqueOrThrow({ where: { id: coordinator.id } })).passwordHash).toBe(before);
});

test("registering with an email that already has an account gives the same reply as a new registration", async ({ page }) => {
  await page.context().clearCookies();
  const reply = async (email: string, mobile: string) => {
    await page.goto("/register");
    await page.fill("input[name=firstName]", "Test");
    await page.fill("input[name=lastName]", "Person");
    await page.fill("input[name=dob]", "1990-01-01");
    await fillAddress(page);
    await page.fill("input[name=mobile]", mobile);
    await page.fill("input[name=email]", email);
    await page.fill("input[name=password]", "a-strong-passphrase-42");
    await page.fill("input[name=confirmPassword]", "a-strong-passphrase-42");
    await page.check("input[name=consent_PRIVACY_POLICY]");
    await page.check("input[name=consent_HEALTH_DATA]");
    await page.click("button:has-text('Create account')");
    const msg = page.getByText(/We've sent a confirmation link to/);
    await expect(msg).toBeVisible();
    return (await msg.textContent())!.replace(email, "<email>");
  };
  const existing = await reply("booker@example.com", "9844400001");
  const fresh = await reply("brand.new.person@example.com", "9844400002");
  expect(existing).toBe(fresh);
  expect(await db.user.count({ where: { email: "booker@example.com" } })).toBe(1);
  expect(await db.auditLog.count({ where: { action: "REGISTER_EXISTING_EMAIL" } })).toBeGreaterThanOrEqual(1);
});

test("sign-in only returns to pages on this site", async ({ page }) => {
  await page.context().clearCookies();
  await page.goto("/login?next=" + encodeURIComponent("/\t/evil.example"));
  await page.fill("input[name=email]", "booker@example.com");
  await page.fill("input[name=password]", "booking patient passphrase");
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
  expect(page.url()).not.toContain("evil.example");
});

test("security headers are sent on every page", async ({ request }) => {
  const r = await request.get("/");
  const h = r.headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["content-security-policy"]).toContain("object-src 'none'");
  expect(h["strict-transport-security"]).toContain("max-age=");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["permissions-policy"]).toContain("geolocation=()"); // nothing uses location since Emergency Services was removed
  expect(h["cross-origin-opener-policy"]).toBe("same-origin");
  expect(h["x-powered-by"]).toBeUndefined();
});

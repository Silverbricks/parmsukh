// Patient Registry SRS (2026-12-12): registration with title, gender, optional address and health concerns; versioned
// consent; admin registry tiles, table actions, read-only Registration Preview (original vs later changes), Edit with
// a recorded reason, Add patient with duplicate detection, identity check, login switch, and History. No clinical data.
import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { staffLogin } from "./staff";

const MAIL_DIR = path.resolve("tmp-e2e/mail");
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.afterAll(async () => { await db.$disconnect(); });
test.describe.configure({ mode: "serial" });

const EMAIL = "registry.person@example.com";
const PW = "registry person passphrase";

/** The 6-digit confirmation code emailed to `email` (the code is the subject's first word; codes replaced links on 16 Dec 2026). */
async function verifyCode(email: string) {
  for (let i = 0; i < 50; i++) {
    const files = fs.readdirSync(MAIL_DIR).sort().reverse();
    for (const f of files) {
      const m = JSON.parse(fs.readFileSync(path.join(MAIL_DIR, f), "utf8"));
      const code = String(m.subject).match(/^(\d{6}) is your PARMSUKH confirmation code/)?.[1];
      if (m.to.includes(email) && code) return code;
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("no verification mail");
}

test("register page offers Register Now, Log In and Continue as Guest; a partial address is refused", async ({ page }) => {
  await page.goto("/register");
  const opts = page.getByTestId("access-options");
  await expect(opts).toContainText("Register now");
  await expect(opts.locator("a[href='/login']")).toBeVisible();
  await expect(page.getByTestId("guest-options").locator("a[href='/appointments/book']")).toBeVisible();
  await expect(page.locator("footer a[href='/terms']")).toBeVisible();
  // Only a city: the address is optional as a whole, but once started it must be complete.
  await page.selectOption("select[name=title]", "MS");
  await page.selectOption("select[name=gender]", "FEMALE");
  await page.fill("input[name=firstName]", "Partial");
  await page.fill("input[name=lastName]", "Address");
  await page.fill("input[name=email]", "partial.address@example.com");
  await page.fill("input[name=mobile]", "9855500009");
  await page.fill("input[name=password]", PW);
  await page.fill("input[name=confirmPassword]", PW);
  await page.fill("input[name=city]", "Bathinda");
  await page.check("input[name=consent_TERMS_PRIVACY]");
  await page.click("button:has-text('Register now')");
  // The country may be pre-selected from the device time zone; the next missing part is then named instead.
  await expect(page.getByText(/^Choose your (country|state, province or territory).$/)).toBeVisible();
  expect(await db.user.count({ where: { email: "partial.address@example.com" } })).toBe(0);
});

test("registration stores title, gender, encrypted concerns, the original submission and versioned consent", async ({ page }) => {
  await page.goto("/register");
  await page.selectOption("select[name=title]", "MR");
  await page.selectOption("select[name=gender]", "MALE");
  await page.fill("input[name=firstName]", "John");
  await page.fill("input[name=middleName]", "David");
  await page.fill("input[name=lastName]", "Smith");
  await page.fill("input[name=email]", EMAIL);
  await page.fill("input[name=mobile]", "9855500001");
  await page.fill("input[name=password]", PW);
  await page.fill("input[name=confirmPassword]", PW);
  await page.check("input[name=concerns][value=WEIGHT]");
  await page.check("input[name=concerns][value=DIGESTIVE]");
  await page.check("input[name=concerns][value=OTHER]");
  await page.fill("input[name=otherConcern]", "Low energy in the afternoon");
  await page.fill("textarea[name=comments]", "Interested in improving general health and lifestyle.");
  await page.check("input[name=consent_TERMS_PRIVACY]");
  await page.click("button:has-text('Register now')");
  await expect(page.getByText(`We've sent a 6-digit code to ${EMAIL}`)).toBeVisible();
  await page.locator("[data-testid=verify-code] input[name=code]").fill(await verifyCode(EMAIL));
  await page.click("button:has-text('Confirm my email address')");
  await expect(page).toHaveURL(/\/login\?verified=1/);

  const p = await db.patient.findFirstOrThrow({ where: { email: EMAIL }, include: { consents: true } });
  expect(p).toMatchObject({ title: "MR", middleName: "David", lastName: "Smith", gender: "MALE", registrationMethod: "ONLINE", termsVersion: "2026-12-12", privacyVersion: "2026-12-12" });
  expect(p.patientCode).toMatch(/^PAR-\d{6}$/);
  // Encrypted at rest: no readable concern text in the database.
  expect(p.concernsEnc).toMatch(/^v1:/);
  expect(p.originalEnc).toMatch(/^v1:/);
  expect(p.concernsEnc + p.originalEnc).not.toContain("Low energy");
  const terms = p.consents.find((c) => c.type === "TERMS");
  expect(terms).toMatchObject({ granted: true, version: "2026-12-12" });
  expect(p.consents.find((c) => c.type === "PRIVACY_POLICY")).toMatchObject({ granted: true, version: "2026-12-12" });
  expect(p.consents.find((c) => c.type === "HEALTH_DATA")?.granted).toBe(false);
});

test("admin registry: tiles, table and the read-only Registration Preview without clinical data", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/patients");
  await expect(page.getByTestId("registry-stats")).toContainText("Total patients");
  await expect(page.getByTestId("registry-stats")).toContainText("Guest registrations");
  const p = await db.patient.findFirstOrThrow({ where: { email: EMAIL } });
  const row = page.getByTestId(`patient-${p.patientCode}`);
  await expect(row).toContainText("Mr John David Smith");
  await expect(row).toContainText("Male");
  await expect(row).toContainText("Active");
  await expect(row).toContainText("Verified");
  for (const a of ["Preview", "Edit", "Verify", "Manage", "Account", "History"]) await expect(row.getByRole("link", { name: a, exact: true })).toBeVisible();
  await row.getByRole("link", { name: "Preview", exact: true }).click();
  const pv = page.getByTestId("registration-preview");
  await expect(pv.getByTestId("preview-personal")).toContainText("David");
  await expect(pv.getByTestId("preview-concerns")).toContainText("Weight management / Obesity");
  await expect(pv.getByTestId("preview-concerns")).toContainText("Low energy in the afternoon");
  await expect(pv.getByTestId("preview-concerns")).toContainText("Interested in improving general health");
  await expect(pv.getByTestId("preview-consent")).toContainText("Online");
  await expect(pv.getByTestId("preview-consent")).toContainText("version 2026-12-12");
  await expect(pv).toContainText("Clinical case history, diagnosis, prescriptions and treatment notes are not displayed here.");
  await expect(pv.getByTestId("preview-changes")).toContainText("No changes since registration.");
  expect(await db.auditLog.count({ where: { action: "PATIENT_REGISTRATION_PREVIEW", entityId: p.id } })).toBeGreaterThan(0);
});

test("Edit needs a reason, keeps the original submission and shows the change separately; History lists it", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  const p = await db.patient.findFirstOrThrow({ where: { email: EMAIL } });
  await page.goto(`/admin/patients/${p.id}/edit`);
  await expect(page.locator("input[name=email]")).toHaveAttribute("readonly", "");
  await page.fill("input[name=middleName]", "Daniel");
  await page.fill("input[name=reason]", "Patient phoned to correct the middle name");
  await page.click("button:has-text('Save')");
  await expect(page.getByText("Changes saved and recorded.")).toBeVisible();
  await page.goto(`/admin/patients/${p.id}`);
  await expect(page.getByTestId("preview-personal")).toContainText("David"); // as submitted
  await expect(page.getByTestId("preview-current")).toContainText("Mr John Daniel Smith");
  await expect(page.getByTestId("preview-changes")).toContainText("Middle name: David → Daniel");
  await expect(page.getByTestId("preview-changes")).toContainText("Patient phoned to correct the middle name");
  const change = await db.patientRecordChange.findFirstOrThrow({ where: { patientId: p.id } });
  expect(change.diffEnc + change.reasonEnc).not.toContain("Daniel");
  await page.goto(`/admin/patients/${p.id}/history`);
  await expect(page.getByTestId("history-table")).toContainText("Details changed");
});

test("Add patient: duplicates are refused; a new record is created with the identity check recorded", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/patients/new");
  const fill = async (mobile: string, email: string) => {
    await page.selectOption("select[name=title]", "MRS");
    await page.selectOption("select[name=gender]", "FEMALE");
    await page.fill("input[name=firstName]", "Walk");
    await page.fill("input[name=lastName]", "In");
    await page.fill("input[name=mobile]", mobile);
    await page.fill("input[name=email]", email);
    await page.check("input[name=identityChecked]");
  };
  // The online registration's number (its dialling code follows the browser's time zone, so read it back).
  const existing = await db.patient.findFirstOrThrow({ where: { email: EMAIL } });
  await fill(existing.mobile, "walk.in@example.com");
  await page.click("button:has-text('Create patient record')");
  await expect(page.getByText(`already registered to ${existing.patientCode}`)).toBeVisible();
  await fill("9855500002", EMAIL.toUpperCase());
  await page.click("button:has-text('Create patient record')");
  await expect(page.getByText(`already on record ${existing.patientCode}`)).toBeVisible();
  await fill("9855500002", "walk.in@example.com");
  await page.click("button:has-text('Create patient record')");
  await expect(page).toHaveURL(/\/admin\/patients\/[a-z0-9]+\?created=1/);
  await expect(page.getByTestId("preview-consent")).toContainText("Admin-created");
  await expect(page.getByTestId("preview-consent")).toContainText("Checked in person");
  const p = await db.patient.findUniqueOrThrow({ where: { mobile: "9855500002" } });
  expect(p).toMatchObject({ registrationMethod: "ADMIN", userId: null });
  expect(p.identityCheckedAt).not.toBeNull();
  await page.goto("/admin/patients?status=GUEST");
  await expect(page.getByTestId(`patient-${p.patientCode}`)).toContainText("Guest (no account)");
});

test("Account: switching the login off signs the patient out and blocks login; switching on restores it", async ({ page, browser }) => {
  const p = await db.patient.findFirstOrThrow({ where: { email: EMAIL } });
  const patientCtx = await browser.newContext();
  const pp = await patientCtx.newPage();
  await pp.goto("/login");
  await pp.fill("input[name=email]", EMAIL);
  await pp.fill("input[name=password]", PW);
  await pp.click("button:has-text('Log in')");
  await expect(pp).toHaveURL(/\/account/);

  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto(`/admin/patients/${p.id}/account`);
  await expect(page.getByTestId("account-status")).toContainText("Never shown or emailed");
  const toggle = page.getByTestId("login-toggle");
  await toggle.locator("input[name=reason]").fill("Patient asked to pause access");
  await toggle.getByRole("button", { name: "Switch off login" }).click();
  await expect(page.getByText("Portal login switched off.")).toBeVisible();
  await pp.goto("/account");
  await expect(pp).toHaveURL(/\/login/);
  await pp.fill("input[name=email]", EMAIL);
  await pp.fill("input[name=password]", PW);
  await pp.click("button:has-text('Log in')");
  await expect(pp.getByText("This account has been deactivated")).toBeVisible();

  await page.reload();
  await page.getByTestId("login-toggle").locator("input[name=reason]").fill("Access restored after phone call");
  await page.getByTestId("login-toggle").getByRole("button", { name: "Switch on login" }).click();
  await expect(page.getByText("Portal login switched on.")).toBeVisible();
  await patientCtx.close();
});

test("Receptionist can preview and record an identity check, but cannot switch logins off", async ({ page }) => {
  await staffLogin(page, "reception@example.com", "RECEPTION"); // seeded password: "reception test passphrase"
  const p = await db.patient.findFirstOrThrow({ where: { email: EMAIL } });
  await page.goto(`/admin/patients/${p.id}`);
  await expect(page.getByTestId("registration-preview")).toBeVisible();
  await page.goto(`/admin/patients/${p.id}/account`);
  await expect(page.getByTestId("login-toggle")).toHaveCount(0);
  await page.selectOption("#verify select[name=identityMethod]", "PHONE");
  await page.check("#verify input[name=confirm]");
  await page.click("#verify button:has-text('Record identity check')");
  await expect(page.getByText("Identity check recorded.")).toBeVisible();
  expect((await db.patient.findUniqueOrThrow({ where: { id: p.id } })).identityMethod).toBe("PHONE");
});

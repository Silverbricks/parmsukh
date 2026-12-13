// Release readiness 13 Dec 2026, final functional review: areas the owner listed that had no browser test yet.
// - Practitioner suspension and reinstatement (with a reason; hidden from search and booking while suspended).
// - Notification preferences: a patient switches health emails off; a plan change then arrives in the app only.
// Synthetic accounts only.
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { staffLogin } from "./staff";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(async () => { await db.$disconnect(); });

async function doctor(email: string, name: string, code: string, extra: Record<string, unknown>) {
  const u = await db.user.create({ data: { role: "DOCTOR", name, email, emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash("doctor test passphrase", 10) } });
  return (await db.doctor.create({ data: {
    userId: u.id, code, slug: code.toLowerCase(), qualifications: "Test", specialisations: "", registrationNo: `REG-${code}`, registrationBody: "Test Council", fee: 500,
    registrationExpiry: "2099-12-31", category: "HERBAL", systems: "HERBAL", practiceType: "NATURAL", active: true, ...extra,
  } })).id;
}

async function patientLogin(page: Page, email: string, password: string) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", password);
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
}

test("a practitioner is suspended with a reason, disappears from search and booking, and is reinstated", async ({ page }) => {
  const NAME = "Suspendtest Herbalist";
  const id = await doctor("suspend.doc@example.com", NAME, "DOC-SUS1", { status: "APPROVED", verified: true, bookingMode: "INSTANT", inPersonAvailable: false });
  // A complete profile, so reinstatement passes the same checks as approval.
  for (const kind of ["QUALIFICATION", "REGISTRATION"]) {
    await db.practitionerDocument.create({ data: { doctorId: id, kind, title: kind, fileName: `${kind}.pdf`, storedName: `test-${kind}`, mimeType: "application/pdf", sizeBytes: 10, status: "VERIFIED" } });
  }
  await db.doctorAvailability.create({ data: { doctorId: id, weekday: 1, startTime: "10:00", endTime: "13:00" } });
  const slug = "doc-sus1";
  await page.goto("/find-care/practitioners?q=suspendtest");
  await expect(page.locator("main")).toContainText(NAME);

  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto(`/admin/practitioners/${id}`);
  const suspend = page.locator("form", { has: page.getByRole("button", { name: "Suspend" }) });
  await expect(suspend.locator("textarea[name=note]")).toHaveAttribute("required", "");
  await suspend.locator("textarea[name=note]").fill("Registration under investigation by the council");
  await suspend.getByRole("button", { name: "Suspend" }).click();
  await expect(page.getByRole("button", { name: "Reinstate" })).toBeVisible();
  expect((await db.doctor.findUniqueOrThrow({ where: { id } })).status).toBe("SUSPENDED");

  await page.context().clearCookies();
  await page.goto("/find-care/practitioners?q=suspendtest");
  await expect(page.locator("main")).not.toContainText(NAME);
  expect((await page.goto(`/practitioners/${slug}`))?.status()).toBe(404);
  await page.goto("/appointments/book");
  await expect(page.locator("body")).not.toContainText(NAME);
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto(`/admin/practitioners/${id}`);
  await page.getByRole("button", { name: "Reinstate" }).click();
  await expect(page.getByRole("button", { name: "Suspend" })).toBeVisible();
  expect((await db.doctor.findUniqueOrThrow({ where: { id } })).status).toBe("APPROVED");
  await page.context().clearCookies();
  await page.goto("/find-care/practitioners?q=suspendtest");
  await expect(page.locator("main")).toContainText(NAME);
  expect(await db.auditLog.count({ where: { entityId: id, action: { in: ["PRACTITIONER_SUSPEND", "PRACTITIONER_REINSTATE"] } } })).toBe(2);
});

test("notification preferences: with health emails off, a plan change arrives in the app only", async ({ page }) => {
  const P = { email: "prefs.patient@example.com", password: "prefs patient passphrase 5" };
  const u = await db.user.create({ data: { role: "PATIENT", name: "Prefs Testpatient", email: P.email, mobile: "9855500077", emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash(P.password, 10) } });
  const patientId = (await db.patient.create({ data: { patientCode: "PAR-PRF001", userId: u.id, firstName: "Prefs", lastName: "Testpatient", mobile: "9855500077", email: P.email } })).id;
  const doctorId = await doctor("prefs.doc@example.com", "Dr Prefs Herbal", "DOC-PRF1", { status: "APPROVED", verified: true, clinicalPermissions: "TREATMENT_PLAN,VIEW_PATIENTS,CASE_HISTORY" });
  const admin = await db.user.findFirstOrThrow({ where: { email: "super@example.com" } });
  await db.patientCareAssignment.create({ data: { patientId, doctorId, assignedById: admin.id } });
  await db.consent.create({ data: { patientId, type: "TREATMENT", granted: true, source: "TEST", version: "2026-12-13" } });

  await patientLogin(page, P.email, P.password);
  await page.goto("/account/notifications/settings");
  await page.getByTestId("pref-HEALTH").getByRole("checkbox", { name: "HEALTH EMAIL" }).uncheck();
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByText(/saved/i).first()).toBeVisible();
  // Locked categories (security) cannot be switched off.
  await expect(page.getByTestId("pref-SECURITY").getByRole("checkbox", { name: "SECURITY EMAIL" })).toBeDisabled();

  await staffLogin(page, "prefs.doc@example.com", "DOCTOR", /\/practitioner/);
  await page.goto(`/practitioner/patients/${patientId}?tab=plans`);
  const form = page.getByTestId("plan-form");
  await form.locator("textarea[name=goals]").fill("Steady energy through the day");
  await form.getByRole("button", { name: "Save plan" }).click();
  await expect(page.getByTestId("plan-v1")).toContainText("Steady energy");

  const rows = await db.notification.findMany({ where: { OR: [{ userId: u.id }, { email: P.email }], subject: "Your treatment plan was updated" } });
  expect(rows.map((r) => r.channel)).toEqual(["IN_APP"]);
  await patientLogin(page, P.email, P.password);
  await page.goto("/account/notifications");
  await expect(page.getByTestId("notification-list")).toContainText("Dr Prefs Herbal has updated your treatment plan");
  await expect(page.getByTestId("notification-list")).not.toContainText("Steady energy");
});

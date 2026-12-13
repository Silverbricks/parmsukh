// Clinical Management SRS (2026-12-13): consent gating, care assignment and transfer with reason, case history and
// improvement, consultations with the red-flag screen, permission-gated recommendations with versioned amendments,
// treatment plans, follow-ups, timeline, record-sharing consent, break-glass with alert, and consent withdrawal.
// Synthetic patient and practitioners only.
import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { staffLogin } from "./staff";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });

const PATIENT = { email: "clinical.patient@example.com", password: "clinical patient passphrase 7", code: "PAR-CLN001" };
const HOMOEO = { email: "clinical.homoeo@example.com", name: "Dr Clinica Homoeo", code: "DOC-CLN1" };
const PHYSIO = { email: "clinical.physio@example.com", name: "Clinica Physio", code: "DOC-CLN2" };
const OTHER = { email: "clinical.other@example.com", name: "Dr Clinica Other", code: "DOC-CLN3" };
const REMEDY = "Arnica montana testremedy";
let patientId = "";
const ids: Record<string, string> = {};

async function doctor(o: typeof HOMOEO, extra: { category: string; systems: string; practiceType: string; clinicalPermissions: string | null }) {
  const u = await db.user.create({ data: { role: "DOCTOR", name: o.name, email: o.email, emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash("doctor test passphrase", 10) } });
  const d = await db.doctor.create({ data: {
    userId: u.id, code: o.code, slug: o.code.toLowerCase(), qualifications: "Test", specialisations: "", registrationNo: `REG-${o.code}`, registrationBody: "Test Council",
    fee: 500, verified: true, status: "APPROVED", active: true, registrationExpiry: "2099-12-31", ...extra,
  } });
  await db.doctorAvailability.createMany({ data: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({ doctorId: d.id, weekday, startTime: "09:00", endTime: "17:00" })) });
  return d.id;
}

test.beforeAll(async () => {
  const u = await db.user.create({ data: { role: "PATIENT", name: "Clinica Testpatient", email: PATIENT.email, mobile: "9844400071", emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash(PATIENT.password, 10) } });
  patientId = (await db.patient.create({ data: { patientCode: PATIENT.code, userId: u.id, firstName: "Clinica", lastName: "Testpatient", mobile: "9844400071", email: PATIENT.email, dob: "1985-04-02" } })).id;
  ids.homoeo = await doctor(HOMOEO, { category: "HOMOEOPATHIC", systems: "HOMOEOPATHY", practiceType: "NATURAL", clinicalPermissions: "REMEDY_PRESCRIPTION,TREATMENT_PLAN,DIET_PLAN,LIFESTYLE_GUIDANCE,VIEW_PATIENTS,CASE_HISTORY,CONSULTATION_NOTES,APPOINTMENTS,AVAILABILITY" });
  ids.physio = await doctor(PHYSIO, { category: "PHYSIOTHERAPIST", systems: "PHYSIOTHERAPY", practiceType: "PHYSIOTHERAPY", clinicalPermissions: null });
  ids.other = await doctor(OTHER, { category: "HOMOEOPATHIC", systems: "HOMOEOPATHY", practiceType: "NATURAL", clinicalPermissions: null });
});
test.afterAll(async () => { await db.$disconnect(); });

async function patientLogin(page: Page) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.fill("input[name=email]", PATIENT.email);
  await page.fill("input[name=password]", PATIENT.password);
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
}
const record = (page: Page, tab = "overview") => page.goto(`/practitioner/patients/${patientId}?tab=${tab}`);

test("admin assigns care with a reason; without consent the practitioner can read but not write; others get 404", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto(`/admin/manage-patients/${patientId}`);
  await expect(page.getByTestId("clinical-status")).toBeVisible();
  const care = page.getByTestId("care-assignment");
  await care.locator("select[name=doctorId]").selectOption({ label: `${HOMOEO.name} (${HOMOEO.code})` });
  await care.locator("input[name=reason]").fill("New patient referral to homoeopathy");
  await care.getByRole("button", { name: "Assign care" }).click();
  await expect(care).toContainText("Care assigned.");
  await expect(care).toContainText(`Currently with: ${HOMOEO.name}`);
  const a = await db.patientCareAssignment.findFirstOrThrow({ where: { patientId, doctorId: ids.homoeo, active: true } });
  expect(a.reasonEnc).not.toContain("referral");

  await staffLogin(page, HOMOEO.email, "DOCTOR", /\/practitioner/);
  await page.goto("/practitioner/patients");
  await expect(page.getByTestId("my-patients")).toContainText(PATIENT.code);
  await record(page, "history");
  await expect(page.getByTestId("consent-missing")).toBeVisible();
  await expect(page.getByTestId("add-entry")).toHaveCount(0);

  await staffLogin(page, OTHER.email, "DOCTOR", /\/practitioner/);
  expect((await record(page))?.status()).toBe(404);
  await page.goto("/practitioner/patients");
  await expect(page.locator("body")).not.toContainText(PATIENT.code);
  expect(await db.auditLog.count({ where: { action: "CLINICAL_ACCESS_DENIED", entityId: patientId } })).toBeGreaterThan(0);
});

test("patient gives versioned treatment consent", async ({ page }) => {
  await patientLogin(page);
  await page.goto("/account/privacy");
  const box = page.getByTestId("consent-TREATMENT");
  await expect(box).toContainText("Not given");
  await box.locator("input[name=confirm]").check();
  await box.getByRole("button", { name: "Give consent" }).click();
  await expect(page.getByTestId("consent-TREATMENT")).toContainText("Given on");
  const c = await db.consent.findFirstOrThrow({ where: { patientId, type: "TREATMENT" }, orderBy: { createdAt: "desc" } });
  expect(c.granted).toBe(true);
  expect(c.version).toBe("2026-12-13");
});

test("practitioner records history, consultation with red flags, a versioned prescription, plan, follow-up and timeline", async ({ page }) => {
  await staffLogin(page, HOMOEO.email, "DOCTOR", /\/practitioner/);
  await record(page, "history");
  const entry = page.getByTestId("add-entry");
  await entry.locator("select[name=kind]").selectOption("IMPROVEMENT");
  await entry.locator("select[name=level]").selectOption("BETTER");
  await entry.locator("textarea[name=text]").fill("Sleeping better this week");
  await entry.getByRole("button", { name: "Add to case history" }).click();
  await expect(page.getByTestId("case-entries")).toContainText("Sleeping better this week");

  await record(page, "consultations");
  await page.getByTestId("start-consultation").getByRole("button", { name: "Start a consultation" }).click();
  await expect(page.getByText("Consultation started.")).toBeVisible();
  const cc = await db.careConsultation.findFirstOrThrow({ where: { patientId } });
  const card = page.getByTestId(`consultation-${cc.number}`);
  await card.locator("textarea[name=complaint]").fill("Chest pain on climbing stairs");
  await card.getByRole("button", { name: "Save notes" }).click();
  await expect(card.getByTestId("consultation-flags")).toBeVisible();
  const saved = await db.careConsultation.findUniqueOrThrow({ where: { id: cc.id } });
  expect(saved.notesEnc).not.toContain("Chest");
  expect(JSON.parse(saved.safetyFlags).length).toBeGreaterThan(0);

  await record(page, "recommendations");
  const form = page.getByTestId("new-recommendation");
  await form.locator("select[name=kind]").selectOption("REMEDY_PRESCRIPTION");
  await form.locator("select[name=system]").selectOption("HOMOEOPATHY");
  await form.locator("input[name=itemName]").first().fill(REMEDY);
  await form.locator("input[name=itemPotency]").first().fill("30C");
  await form.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Draft saved.")).toBeVisible();
  const rx = await db.carePrescription.findFirstOrThrow({ where: { patientId } });
  expect(rx.bodyEnc).not.toContain("Arnica");
  const v1 = page.getByTestId(`rec-${rx.number}-v1`);
  await v1.locator("input[name=share]").check();
  await v1.getByRole("button", { name: "Issue" }).click();
  await expect(v1).toContainText("Issued");
  const amend = v1.locator("details", { hasText: "Amend (issues a new version)" });
  await amend.locator("summary").click();
  await amend.locator("input[name=itemPotency]").first().fill("200C");
  await amend.locator("input[name=reason]").fill("Potency raised after review");
  await amend.getByRole("button", { name: "Amend (issues a new version)" }).click();
  await expect(page.getByTestId(`rec-${rx.number}-v2`)).toContainText("200C");
  await expect(page.getByTestId(`rec-${rx.number}-v1`)).toContainText("Replaced by a newer version");

  await record(page, "plans");
  await page.getByTestId("plan-form").locator("textarea[name=goals]").fill("Improve sleep and reduce stress");
  await page.getByTestId("plan-form").getByRole("button", { name: "Save plan" }).click();
  await expect(page.getByTestId("plan-v1")).toContainText("Improve sleep");

  await record(page, "followUps");
  const fu = page.getByTestId("add-followup");
  await fu.locator("input[name=dueDate]").fill("2099-01-15");
  await fu.locator("input[name=purpose]").fill("Review progress");
  await fu.getByRole("button", { name: "Add a follow-up" }).click();
  await expect(page.getByTestId("followups")).toContainText("Review progress");

  await record(page, "timeline");
  await expect(page.getByTestId("timeline")).toContainText(rx.number);
  await record(page);
  await expect(page.getByTestId("improvement")).toContainText("Better");
  expect(await db.auditLog.count({ where: { action: "CLINICAL_RECOMMENDATION_AMEND", entityId: patientId } })).toBe(1);
});

test("transfer to a physiotherapist: old practitioner loses access; sharing consent controls what the new one sees; no prescribing", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto(`/admin/manage-patients/${patientId}`);
  const care = page.getByTestId("care-assignment");
  await care.locator("select[name=doctorId]").selectOption({ label: `${PHYSIO.name} (${PHYSIO.code})` });
  await care.locator("input[name=reason]").fill("Needs rehabilitation for knee");
  await care.getByRole("button", { name: "Transfer care" }).click();
  await expect(care).toContainText("Care transferred.");
  const old = await db.patientCareAssignment.findFirstOrThrow({ where: { patientId, doctorId: ids.homoeo } });
  expect(old.active).toBe(false);
  expect(old.endedAt).not.toBeNull();

  await staffLogin(page, HOMOEO.email, "DOCTOR", /\/practitioner/);
  expect((await record(page))?.status()).toBe(404);

  await staffLogin(page, PHYSIO.email, "DOCTOR", /\/practitioner/);
  await record(page, "history");
  await expect(page.getByTestId("sharing-hidden")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Sleeping better this week");
  await record(page, "recommendations");
  const kinds = await page.getByTestId("new-recommendation").locator("select[name=kind] option").allTextContents();
  expect(kinds).toContain("Exercise plan");
  expect(kinds).not.toContain("Remedy prescription");

  await patientLogin(page);
  await page.goto("/account/privacy");
  const share = page.getByTestId("consent-RECORD_SHARING");
  await share.locator("input[name=confirm]").check();
  await share.getByRole("button", { name: "Give consent" }).click();
  await expect(page.getByTestId("consent-RECORD_SHARING")).toContainText("Given on");

  await staffLogin(page, PHYSIO.email, "DOCTOR", /\/practitioner/);
  await record(page, "history");
  await expect(page.getByTestId("case-entries")).toContainText("Sleeping better this week");
  await expect(page.getByTestId("sharing-hidden")).toHaveCount(0);
});

test("break-glass needs a full reason, alerts Super Admins, and is read-only and audited", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  expect((await page.goto(`/admin/manage-patients/${patientId}/record`))?.url()).toMatch(new RegExp(`/admin/manage-patients/${patientId}$`));
  const bg = page.getByTestId("break-glass");
  // The server refuses a short reason even when the browser's length check is bypassed.
  await bg.locator("input[name=reason]").evaluate((el) => el.removeAttribute("minlength"));
  await bg.locator("input[name=reason]").fill("checking");
  await bg.locator("input[name=confirm]").check();
  await bg.getByRole("button", { name: "Open emergency access" }).click();
  await expect(bg).toContainText("at least 15 characters");
  expect(await db.clinicalAccessGrant.count({ where: { patientId } })).toBe(0);
  await bg.locator("input[name=reason]").fill("Patient safety concern raised by family member");
  await bg.locator("input[name=confirm]").check();
  const since = Date.now();
  await bg.getByRole("button", { name: "Open emergency access" }).click();
  await expect(page).toHaveURL(new RegExp(`/admin/manage-patients/${patientId}/record`));
  await expect(page.getByTestId("break-glass-banner")).toBeVisible();
  await page.goto(`/admin/manage-patients/${patientId}/record?tab=recommendations`);
  await expect(page.locator("body")).toContainText(REMEDY);
  await expect(page.getByTestId("new-recommendation")).toHaveCount(0);
  expect(await db.auditLog.count({ where: { action: "CLINICAL_BREAK_GLASS", entityId: patientId } })).toBe(1);
  const mailDir = path.resolve("tmp-e2e/mail");
  await expect.poll(() => fs.readdirSync(mailDir).filter((f) => Number(f.split("-")[0]) >= since - 1000).map((f) => fs.readFileSync(path.join(mailDir, f), "utf8")).find((m) => m.includes("emergency record access")) ?? "").toContain(PATIENT.code);
  const alert = fs.readdirSync(mailDir).filter((f) => Number(f.split("-")[0]) >= since - 1000).map((f) => fs.readFileSync(path.join(mailDir, f), "utf8")).find((m) => m.includes("emergency record access"))!;
  expect(alert).not.toContain("Arnica");
  expect(alert).not.toContain("Clinica Testpatient");
  await page.goto(`/admin/manage-patients/${patientId}`);
  await expect(page.getByTestId("clinical-log")).toContainText("Emergency access opened");
});

test("withdrawing treatment consent stops new records", async ({ page }) => {
  await patientLogin(page);
  await page.goto("/account/privacy");
  await page.getByTestId("consent-TREATMENT").getByRole("button", { name: "Withdraw consent" }).click();
  await expect(page.getByTestId("consent-TREATMENT")).toContainText("Withdrawn on");
  await staffLogin(page, PHYSIO.email, "DOCTOR", /\/practitioner/);
  await record(page, "history");
  await expect(page.getByTestId("consent-missing")).toBeVisible();
  await expect(page.getByTestId("add-entry")).toHaveCount(0);
});

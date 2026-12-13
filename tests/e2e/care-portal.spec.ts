// Patient documents and the patient's "My care" page (Clinical Management SRS 2026-12-13): encrypted uploads with
// versions, practitioner access only when treating with permission and consent, shared-only recommendations for the
// patient, record-access history, and the data download. Synthetic patient and practitioners only.
import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { staffLogin } from "./staff";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });

const PATIENT = { email: "care.portal@example.com", password: "care portal passphrase 9", code: "PAR-CPT001" };
const DOC = { email: "care.doc@example.com", name: "Dr Careportal Herbal" };
const OTHER = { email: "care.other@example.com", name: "Dr Careportal Other" };
const PDF = Buffer.from("%PDF-1.4\n% synthetic test report\n1 0 obj << >> endobj\ntrailer << >>\n%%EOF\n");
let patientId = "";

async function doctor(o: typeof DOC, code: string, perms: string) {
  const u = await db.user.create({ data: { role: "DOCTOR", name: o.name, email: o.email, emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash("doctor test passphrase", 10) } });
  return (await db.doctor.create({ data: {
    userId: u.id, code, slug: code.toLowerCase(), qualifications: "Test", specialisations: "", registrationNo: `REG-${code}`, registrationBody: "Test Council", fee: 500,
    verified: true, status: "APPROVED", active: true, registrationExpiry: "2099-12-31", category: "HERBAL", systems: "HERBAL", practiceType: "NATURAL", clinicalPermissions: perms,
  } })).id;
}

test.beforeAll(async () => {
  const u = await db.user.create({ data: { role: "PATIENT", name: "Careportal Testpatient", email: PATIENT.email, mobile: "9855500081", emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash(PATIENT.password, 10) } });
  patientId = (await db.patient.create({ data: { patientCode: PATIENT.code, userId: u.id, firstName: "Careportal", lastName: "Testpatient", mobile: "9855500081", email: PATIENT.email } })).id;
  const doctorId = await doctor(DOC, "DOC-CPT1", "DIET_PLAN,LIFESTYLE_GUIDANCE,TREATMENT_PLAN,VIEW_PATIENTS,CASE_HISTORY,CONSULTATION_NOTES,PATIENT_DOCUMENTS");
  await doctor(OTHER, "DOC-CPT2", "VIEW_PATIENTS,PATIENT_DOCUMENTS");
  const admin = await db.user.findFirstOrThrow({ where: { email: "super@example.com" } });
  await db.patientCareAssignment.create({ data: { patientId, doctorId, assignedById: admin.id } });
  await db.consent.create({ data: { patientId, type: "TREATMENT", granted: true, source: "TEST", version: "2026-12-13" } });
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

test("patient uploads an encrypted document and a new version of it", async ({ page }) => {
  await patientLogin(page);
  await page.goto("/account/care");
  const up = page.getByTestId("upload-document");
  await up.locator("input[name=title]").fill("Blood test March");
  await up.locator("input[name=file]").setInputFiles({ name: "blood-test.pdf", mimeType: "application/pdf", buffer: PDF });
  await up.getByRole("button", { name: "Upload a document" }).click();
  await expect(up).toContainText("Document uploaded.");
  await expect(page.getByTestId("care-documents")).toContainText("Blood test March");
  const doc = await db.careDocument.findFirstOrThrow({ where: { patientId } });
  expect(doc.storedName).toMatch(/\.enc$/);
  expect(doc.titleEnc).not.toContain("Blood");
  const onDisk = fs.readFileSync(path.resolve("tmp-e2e/storage", doc.storedName));
  expect(onDisk.subarray(0, 4).toString()).not.toBe("%PDF");
  expect(onDisk.includes(Buffer.from("synthetic test report"))).toBe(false);

  await page.reload();
  await up.locator("input[name=title]").fill("Blood test March (corrected)");
  await up.locator("select[name=previousId]").selectOption({ label: "Blood test March (v1)" });
  await up.locator("input[name=file]").setInputFiles({ name: "blood-test-2.pdf", mimeType: "application/pdf", buffer: PDF });
  await up.getByRole("button", { name: "Upload a document" }).click();
  await expect(page.getByTestId("care-documents")).toContainText("Blood test March (corrected)");
  expect((await db.careDocument.findUniqueOrThrow({ where: { id: doc.id } })).replaced).toBe(true);
  expect(await db.careDocument.count({ where: { patientId, version: 2, previousId: doc.id } })).toBe(1);

  const res = await page.request.get(`/api/care-documents/${doc.id}`);
  expect(res.status()).toBe(200);
  expect((await res.body()).subarray(0, 4).toString()).toBe("%PDF");
});

test("a non-PDF file renamed to .pdf is refused", async ({ page }) => {
  await patientLogin(page);
  await page.goto("/account/care");
  const up = page.getByTestId("upload-document");
  await up.locator("input[name=title]").fill("Not a real pdf");
  await up.locator("input[name=file]").setInputFiles({ name: "evil.pdf", mimeType: "application/pdf", buffer: Buffer.from("MZ this is not a pdf") });
  await up.getByRole("button", { name: "Upload a document" }).click();
  await expect(up).toContainText("Only PDF, JPG, PNG or WEBP");
  expect(await db.careDocument.count({ where: { patientId } })).toBe(2);
});

test("treating practitioner opens and uploads documents and shares one recommendation; others cannot open files", async ({ page }) => {
  await staffLogin(page, DOC.email, "DOCTOR", /\/practitioner/);
  await page.goto(`/practitioner/patients/${patientId}?tab=documents`);
  await expect(page.getByTestId("care-documents")).toContainText("Blood test March (corrected)");
  const doc = await db.careDocument.findFirstOrThrow({ where: { patientId, version: 2 } });
  expect((await page.request.get(`/api/care-documents/${doc.id}`)).status()).toBe(200);
  const up = page.getByTestId("upload-document");
  await up.locator("input[name=title]").fill("Referral letter to dietitian");
  await up.locator("select[name=category]").selectOption("REFERRAL");
  await up.locator("input[name=file]").setInputFiles({ name: "referral.pdf", mimeType: "application/pdf", buffer: PDF });
  await up.getByRole("button", { name: "Upload a document" }).click();
  await expect(page.getByTestId("care-documents")).toContainText("Referral letter to dietitian");

  for (const [instructions, share] of [["Eat warm cooked meals and more fibre daily", true], ["Private draft guidance not for sharing", false]] as const) {
    await page.goto(`/practitioner/patients/${patientId}?tab=recommendations`);
    const form = page.getByTestId("new-recommendation");
    await form.locator("select[name=kind]").selectOption("DIET_PLAN");
    await form.locator("textarea[name=instructions]").fill(instructions);
    await form.getByRole("button", { name: "Save draft" }).click();
    await expect(page.getByText("Draft saved.")).toBeVisible();
    const rec = await db.carePrescription.findFirstOrThrow({ where: { patientId, status: "DRAFT" } });
    const card = page.getByTestId(`rec-${rec.number}-v1`);
    if (share) await card.locator("input[name=share]").check();
    await card.getByRole("button", { name: "Issue" }).click();
    await expect(card).toContainText("Issued");
  }

  await staffLogin(page, OTHER.email, "DOCTOR", /\/practitioner/);
  expect((await page.request.get(`/api/care-documents/${doc.id}`)).status()).toBe(404);
  await page.context().clearCookies();
  expect((await page.request.get(`/api/care-documents/${doc.id}`)).status()).toBe(401);
  expect(await db.auditLog.count({ where: { action: "CLINICAL_DOCUMENT_DENIED", entityId: patientId } })).toBeGreaterThan(0);
});

test("My care shows shared recommendations only, the care team, documents and who opened the record; export includes care", async ({ page }) => {
  await patientLogin(page);
  await page.goto("/account/care");
  await expect(page.getByTestId("care-team")).toContainText(DOC.name);
  await expect(page.getByTestId("shared-recommendations")).toContainText("Eat warm cooked meals");
  await expect(page.locator("body")).not.toContainText("Private draft guidance");
  await expect(page.getByTestId("care-documents")).toContainText("Referral letter to dietitian");
  await expect(page.getByTestId("record-access")).toContainText(DOC.name);
  const res = await page.request.get("/api/me/export");
  const data = await res.json();
  expect(data.care.recommendations).toHaveLength(1);
  expect(JSON.stringify(data.care)).toContain("Eat warm cooked meals");
  expect(JSON.stringify(data.care)).not.toContain("Private draft guidance");
  expect(data.care.documents.length).toBe(3);
});

test("follow-up reminders give the date and practitioner only, are sent once, and need current consent", async () => {
  const { execFileSync } = await import("node:child_process");
  const run = () => JSON.parse(execFileSync(process.execPath, ["node_modules/tsx/dist/cli.mjs", "--conditions=react-server", "tests/e2e/run-followup-reminders.mts"], {
    env: { ...process.env, DATABASE_URL: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}`, HEALTH_DATA_KEY: "e2e0000000000000000000000000000000000000000000000000000000000001", RESEND_API_KEY: "", RESEND_FROM_EMAIL: "" },
  }).toString().trim().split("\n").pop()!) as { sent: number };
  const doctorId = (await db.doctor.findFirstOrThrow({ where: { code: "DOC-CPT1" } })).id;
  const tomorrow = new Date(Date.now() + 5.5 * 3600_000 + 86_400_000).toISOString().slice(0, 10);
  const userId = (await db.patient.findUniqueOrThrow({ where: { id: patientId } })).userId!;
  // A second patient without treatment consent gets nothing.
  const u2 = await db.user.create({ data: { role: "PATIENT", name: "Noconsent Fu", email: "noconsent.fu@example.com", emailVerifiedAt: new Date() } });
  const p2 = await db.patient.create({ data: { patientCode: "PAR-CPT002", userId: u2.id, firstName: "Noconsent", lastName: "Fu", mobile: "9855500082", email: "noconsent.fu@example.com" } });
  await db.careFollowUp.createMany({ data: [
    { patientId, doctorId, dueDate: tomorrow, purposeEnc: "", createdById: userId },
    { patientId: p2.id, doctorId, dueDate: tomorrow, purposeEnc: "", createdById: userId },
  ] });
  expect(run().sent).toBe(1);
  const notes = await db.notification.findMany({ where: { userId, subject: "Follow-up reminder" } });
  expect(notes.length).toBeGreaterThan(0);
  expect(notes[0].message).toContain(DOC.name);
  expect(notes[0].message).not.toContain("Review");
  expect(await db.notification.count({ where: { userId: u2.id } })).toBe(0);
  expect(run().sent).toBe(0); // never twice
});

test("practitioner dashboard shows permissions in force, clinical workload and a registration expiry warning", async ({ page }) => {
  const soon = new Date(Date.now() + 5.5 * 3600_000 + 20 * 86_400_000).toISOString().slice(0, 10);
  await db.doctor.update({ where: { code: "DOC-CPT1" }, data: { registrationExpiry: soon } });
  await staffLogin(page, DOC.email, "DOCTOR", /\/practitioner/);
  await page.goto("/practitioner");
  await expect(page.getByTestId("registration-expiring")).toBeVisible();
  await expect(page.getByTestId("clinical-workload")).toContainText("My patients");
  const perms = page.getByTestId("my-permissions");
  await expect(perms).toContainText("Patient documents");
  await expect(perms).not.toContainText("Remedy prescription");
  await expect(page.getByTestId("my-activity")).not.toContainText("No activity yet.");
  await db.doctor.update({ where: { code: "DOC-CPT1" }, data: { registrationExpiry: "2099-12-31" } });
});

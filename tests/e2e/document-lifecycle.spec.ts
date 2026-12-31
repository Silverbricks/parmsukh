// Practitioner document lifecycle (PBS-SRS-REMEDIATION-001 Workstreams 3 and 4, 31 Dec 2026): uploads are sealed on
// disk and still download for the practitioner; deleting a document removes its file; a removal that fails is queued,
// shown to the Super Admin and retried; a file another record still mentions is never removed; one practitioner cannot
// delete another's document; the orphan report lists unused files and removes nothing.
// Isolated e2e database and storage folder; every person here is fictional.
import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { submitStaffLogin } from "./staff";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const STORAGE = path.resolve("tmp-e2e/storage");
const QUEUE = path.join(STORAGE, ".file-removal-queue.json");
test.describe.configure({ mode: "serial" });

const PW = "document lifecycle passphrase";
const A = "e2e-doclife.a@example.com", B = "e2e-doclife.b@example.com";
const PDF = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");
const onDisk = (name: string) => path.join(STORAGE, name);

async function makePractitioner(email: string, code: string) {
  const u = await db.user.create({ data: { role: "DOCTOR", name: `Doc ${code}`, email, emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash(PW, 10) } });
  return db.doctor.create({ data: { userId: u.id, code, slug: `e2e-${code.toLowerCase()}`, practiceType: "NATURAL", systems: "AYURVEDA", status: "DRAFT", verified: false, bookingMode: "INSTANT", qualifications: "", specialisations: "", fee: 0 } });
}
async function cleanUp() {
  const users = await db.user.findMany({ where: { email: { in: [A, B] } }, select: { id: true } });
  const ids = users.map((u) => u.id);
  const docs = await db.practitionerDocument.findMany({ where: { doctor: { userId: { in: ids } } }, select: { storedName: true } });
  for (const d of docs) fs.rmSync(onDisk(d.storedName), { force: true, recursive: true });
  await db.doctor.deleteMany({ where: { userId: { in: ids } } });
  await db.user.deleteMany({ where: { id: { in: ids } } });
  await db.clinicSetting.deleteMany({ where: { key: { startsWith: "e2e-doclife" } } });
}
let docA = "", docB = "";
test.beforeAll(async () => {
  await cleanUp();
  docA = (await makePractitioner(A, "DOC-DLA")).id;
  docB = (await makePractitioner(B, "DOC-DLB")).id;
});
test.afterAll(async () => { await cleanUp(); await db.$disconnect(); });

async function signIn(page: Page, email: string) {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", PW);
  await submitStaffLogin(page, email, /\/practitioner/);
}
async function asSuper(page: Page) {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", "super@example.com");
  await page.fill("input[name=password]", "super_admin test passphrase");
  await submitStaffLogin(page, "super@example.com", /\/admin/);
}
async function upload(page: Page, title: string) {
  await page.goto("/practitioner/profile");
  const form = page.locator("form", { has: page.locator("select[name=kind]") });
  await form.locator("select[name=kind]").selectOption("QUALIFICATION");
  await form.locator("input[name=title]").fill(title);
  await form.locator("input[type=file]").setInputFiles({ name: "certificate.pdf", mimeType: "application/pdf", buffer: PDF });
  await form.getByRole("button", { name: "Upload" }).click();
  await expect(page.getByText("Document uploaded.")).toBeVisible();
  return db.practitionerDocument.findFirstOrThrow({ where: { title }, orderBy: { createdAt: "desc" } });
}
async function remove(page: Page, title: string) {
  await page.goto("/practitioner/profile");
  await page.locator("li", { hasText: title }).getByRole("button", { name: "Remove" }).click();
  // The row disappears once the document is gone. (Its "Document removed." message lives inside that row, so it goes
  // with it: a small existing UI gap, recorded in the feature register.)
  await expect(page.locator("li", { hasText: title })).toHaveCount(0);
}
const audits = (action: string, entityId: string) => db.auditLog.findMany({ where: { action, entityId } });

test("an upload is sealed on disk and still downloads for the practitioner; another practitioner is refused", async ({ page }) => {
  await signIn(page, A);
  const doc = await upload(page, "Sealed certificate");
  expect(doc.storedName).toMatch(/^[a-f0-9]{32}\.enc$/);
  const raw = fs.readFileSync(onDisk(doc.storedName));
  expect(raw.subarray(0, 4).toString()).not.toBe("%PDF");
  expect(raw.includes(Buffer.from("trailer"))).toBe(false);
  const own = await page.request.get(`/api/practitioner-documents/${doc.id}`);
  expect(own.status()).toBe(200);
  expect(Buffer.from(await own.body()).equals(PDF)).toBe(true);
  await signIn(page, B);
  expect((await page.request.get(`/api/practitioner-documents/${doc.id}`)).status()).toBe(403);
});

test("one practitioner cannot delete another's document", async ({ page }) => {
  const target = await db.practitionerDocument.findFirstOrThrow({ where: { doctorId: docA, title: "Sealed certificate" } });
  await signIn(page, B);
  await upload(page, "B certificate");
  await page.goto("/practitioner/profile");
  const row = page.locator("li", { hasText: "B certificate" });
  await row.locator("input[name=id]").evaluate((el, id) => { (el as HTMLInputElement).value = id; }, target.id);
  await row.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText("Document removed.")).toBeVisible();
  expect(await db.practitionerDocument.count({ where: { id: target.id } })).toBe(1);
  expect(fs.existsSync(onDisk(target.storedName))).toBe(true);
  expect(await db.practitionerDocument.count({ where: { doctorId: docB, title: "B certificate" } })).toBe(1);
});

test("deleting a document removes its record and its file, with an audit entry", async ({ page }) => {
  await signIn(page, A);
  const doc = await db.practitionerDocument.findFirstOrThrow({ where: { doctorId: docA, title: "Sealed certificate" } });
  await remove(page, "Sealed certificate");
  expect(await db.practitionerDocument.count({ where: { id: doc.id } })).toBe(0);
  expect(fs.existsSync(onDisk(doc.storedName))).toBe(false);
  const a = await audits("PRACTITIONER_DOCUMENT_DELETED", doc.id);
  expect(a).toHaveLength(1);
  expect(JSON.parse(a[0].meta ?? "{}")).toMatchObject({ file: "removed" });
});

test("a file another record still mentions is kept", async ({ page }) => {
  await signIn(page, A);
  const doc = await upload(page, "Shared certificate");
  await db.clinicSetting.create({ data: { key: "e2e-doclife-ref", value: `see /files/${doc.storedName}` } });
  await remove(page, "Shared certificate");
  expect(await db.practitionerDocument.count({ where: { id: doc.id } })).toBe(0);
  expect(fs.existsSync(onDisk(doc.storedName))).toBe(true);
  expect(await audits("FILE_REMOVAL_SKIPPED_REFERENCED", doc.storedName)).toHaveLength(1);
  expect(JSON.parse((await audits("PRACTITIONER_DOCUMENT_DELETED", doc.id))[0].meta ?? "{}")).toMatchObject({ file: "referenced" });
  fs.rmSync(onDisk(doc.storedName), { force: true });
});

test("a failed removal is queued, shown to the Super Admin and removed on retry", async ({ page }) => {
  await signIn(page, A);
  const doc = await upload(page, "Stuck certificate");
  // Make the removal fail: a folder in place of the file cannot be removed as a file.
  fs.rmSync(onDisk(doc.storedName), { force: true });
  fs.mkdirSync(onDisk(doc.storedName));
  await remove(page, "Stuck certificate");
  expect(await db.practitionerDocument.count({ where: { id: doc.id } })).toBe(0);
  const queued = JSON.parse(fs.readFileSync(QUEUE, "utf8")) as { name: string; error: string; attempts: number }[];
  const entry = queued.find((q) => q.name === doc.storedName)!;
  expect(entry).toBeTruthy();
  expect(entry.error).toMatch(/^[A-Z]+$/);
  expect(JSON.stringify(queued)).not.toContain(STORAGE);
  expect(await audits("FILE_REMOVAL_QUEUED", doc.storedName)).toHaveLength(1);

  await asSuper(page);
  await page.goto("/admin/settings");
  const card = page.getByTestId("stored-files");
  await expect(card.getByTestId("files-waiting")).toContainText(doc.storedName);
  // Still failing: the retry counts another attempt and keeps it.
  await card.getByRole("button", { name: "Retry now" }).click();
  await expect(card.getByText(/Retry finished: 0 removed, \d+ still waiting\./)).toBeVisible();
  // The cause is gone (a plain file again): the next retry removes it.
  fs.rmdirSync(onDisk(doc.storedName));
  fs.writeFileSync(onDisk(doc.storedName), randomBytes(64));
  await page.goto("/admin/settings");
  await page.getByTestId("stored-files").getByRole("button", { name: "Retry now" }).click();
  await expect(page.getByTestId("stored-files").getByText(/Retry finished: 1 removed, 0 still waiting\./)).toBeVisible();
  expect(fs.existsSync(onDisk(doc.storedName))).toBe(false);
  expect(await audits("FILE_REMOVAL_DONE", doc.storedName)).toHaveLength(1);
  await page.reload();
  await expect(page.getByTestId("files-none")).toBeVisible();
});

test("the orphan report lists old unused files and removes nothing", async ({ page }) => {
  fs.mkdirSync(STORAGE, { recursive: true });
  const stray = `${randomBytes(16).toString("hex")}.pdf`, fresh = `${randomBytes(16).toString("hex")}.pdf`;
  fs.writeFileSync(onDisk(stray), PDF);
  fs.writeFileSync(onDisk(fresh), PDF);
  const tenDaysAgo = new Date(Date.now() - 10 * 86_400_000);
  fs.utimesSync(onDisk(stray), tenDaysAgo, tenDaysAgo);
  try {
    await asSuper(page);
    await page.goto("/admin/settings");
    const card = page.getByTestId("stored-files");
    await card.getByRole("button", { name: "Run the orphan report now" }).click();
    await expect(card.getByText(/Orphan report finished: \d+ stored file\(s\), [1-9]\d* not used by any record\./)).toBeVisible();
    await page.reload();
    await expect(page.getByTestId("orphan-list")).toContainText(stray);
    await expect(page.getByTestId("orphan-list")).not.toContainText(fresh);
    expect(fs.existsSync(onDisk(stray))).toBe(true);
    expect(fs.existsSync(onDisk(fresh))).toBe(true);
  } finally {
    fs.rmSync(onDisk(stray), { force: true });
    fs.rmSync(onDisk(fresh), { force: true });
  }
});

test("only the Super Admin sees the stored-files card", async ({ page }) => {
  await signIn(page, A);
  const r = await page.goto("/admin/settings");
  expect(page.url()).not.toMatch(/\/admin\/settings$/);
  expect(r?.status() ?? 0).not.toBe(500);
  await expect(page.getByTestId("stored-files")).toHaveCount(0);
});

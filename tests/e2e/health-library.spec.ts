// Natural Health & Treatment Library (owner request 22 Dec 2026, decisions 23 Dec 2026): /conditions moves to
// /health-library with 301s; premium sections are enforced on the server (locked text is never sent); members ask for
// access and the Super Admin grants, revokes it; safety (emergency signs, precautions, formula contraindications) is
// always free; formulas need practitioner approval by someone other than the author, and potency shows only once
// verified; emergency withdrawal takes an entry and its formulas down at once. Isolated e2e database only; every
// record below is a clearly labelled TEST record.
import { expect, test, type Page } from "@playwright/test";
import { submitStaffLogin } from "./staff";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(() => db.$disconnect());

const SLUG = "testlib-calm-gut";
const PATIENT = { email: "libtest.patient@example.com", password: "library test passphrase 4" };
const SECRET = { selfCare: "PREMIUMSECRET gentle routine text", guide: "PREMIUMGUIDE detailed guide text", homoeo: "HOMOEOSECRET traditional text" };
const FREE = { emergency: "FREEEMERGENCY severe pain with vomiting blood", precautions: "FREEPRECAUTION speak to a pharmacist first", contra: "CONTRAFREE avoid with kidney disease" };
let conditionId = "", formulaId = "", ownFormulaId = "";

async function staffLogin(page: Page, email: string, role: string) {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", `${role.toLowerCase()} test passphrase`);
  await submitStaffLogin(page, email, /\/admin/);
}
async function patientLogin(page: Page) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.fill("input[name=email]", PATIENT.email);
  await page.fill("input[name=password]", PATIENT.password);
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
}
const html = async (page: Page) => (await page.goto(`/health-library/${SLUG}`))!.text();

test.beforeAll(async () => {
  const superAdmin = await db.user.findFirstOrThrow({ where: { email: "super@example.com" } });
  const reviewer = await db.user.findFirstOrThrow({ where: { email: "reviewer@example.com" } });
  const c = await db.healthCondition.create({ data: {
    slug: SLUG, name: "Testlib calm gut", category: "DIGESTIVE", status: "PUBLISHED", access: "PREMIUM",
    summary: "Testlib calm gut is a TEST entry used by browser tests to describe a settled digestive system in general terms.",
    symptoms: "Occasional bloating.", selfCare: SECRET.selfCare, premiumGuide: SECRET.guide, homoeopathyInfo: SECRET.homoeo,
    precautions: FREE.precautions, seekHelp: "See a doctor if it lasts more than two weeks.", emergencySigns: FREE.emergency,
    sources: "Test source", practitionerSystems: "HOMOEOPATHY", authorId: superAdmin.id, reviewerId: reviewer.id, publishedAt: new Date(),
  } });
  conditionId = c.id;
  const base = {
    conditionId, system: "HOMOEOPATHY", preparation: "", potency: "30C", traditionalUse: "Traditionally referred to in TEST materia medica texts.",
    evidenceLabel: "TRADITIONAL", evidenceNote: "No controlled clinical trials; traditional use only (TEST).", contraindications: FREE.contra,
    interactions: "None known (TEST).", pregnancySafety: "AVOID", sources: "Test source", status: "IN_REVIEW", submittedAt: new Date(),
  };
  // Written by the content reviewer, so the Super Admin may approve it; the second is the Super Admin's own.
  formulaId = (await db.healthFormula.create({ data: { ...base, code: "PF-9001", name: "Testlib formula", ingredients: "Testherbum officinale", authorId: reviewer.id } })).id;
  ownFormulaId = (await db.healthFormula.create({ data: { ...base, code: "PF-9002", name: "Testlib own formula", ingredients: "Testherbum secundum", authorId: superAdmin.id } })).id;
  const u = await db.user.create({ data: { role: "PATIENT", name: "Libtest Testpatient", email: PATIENT.email, mobile: "9855500071", emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash(PATIENT.password, 10) } });
  await db.patient.create({ data: { patientCode: "PAR-LIB001", userId: u.id, firstName: "Libtest", lastName: "Testpatient", mobile: "9855500071", email: PATIENT.email } });
});

test("old /conditions addresses answer with a 301 to the health library", async ({ request }) => {
  for (const [from, to] of [["/conditions", "/health-library"], [`/conditions/${SLUG}`, `/health-library/${SLUG}`], ["/conditions/category/digestive-health", "/health-library/digestive-health"]]) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status(), from).toBe(301);
    expect(new URL(res.headers().location, "http://x").pathname, from).toBe(to);
  }
});

test("a premium guide is locked on the server; emergency signs and precautions stay free", async ({ page }) => {
  await page.context().clearCookies();
  const body = await html(page);
  for (const s of Object.values(SECRET)) expect(body).not.toContain(s); // never sent, not merely hidden
  expect(body).toContain(FREE.emergency);
  expect(body).toContain(FREE.precautions);
  await expect(page.getByTestId("premium-locked")).toBeVisible();
  await expect(page.getByTestId("premium-signin")).toHaveAttribute("href", new RegExp(`/login\\?next=.*${SLUG}`));
  await expect(page.getByTestId("standard-precautions").locator("li")).toHaveCount(8);
  for (const id of ["jump-free", "jump-unlock", "jump-precautions", "jump-consult"]) await expect(page.getByTestId(id)).toBeVisible();
  await expect(page.getByTestId("jump-homoeopathy")).toHaveCount(0);
  await expect(page.getByTestId("formula-details")).toHaveCount(0); // nothing approved yet
});

test("the author cannot approve their own formula; another approver can, and potency stays hidden unless verified", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto(`/admin/health-library/formulas/${ownFormulaId}`);
  await expect(page.getByTestId("formula-workflow")).toBeVisible();
  await expect(page.getByRole("button", { name: "Approve (practitioner sign-off)" })).toHaveCount(0);

  await page.goto(`/admin/health-library/formulas/${formulaId}`);
  const approve = page.locator("#formula-approve");
  await expect(approve.locator("input[name=potencyVerified]")).toBeVisible();
  await approve.locator("textarea[name=note]").fill("TEST approval: wording checked");
  await approve.getByRole("button", { name: "Approve (practitioner sign-off)" }).click();
  await expect.poll(async () => (await db.healthFormula.findUniqueOrThrow({ where: { id: formulaId } })).status).toBe("APPROVED");
  const f = await db.healthFormula.findUniqueOrThrow({ where: { id: formulaId } });
  expect(f.potencyVerified).toBe(false);
  expect(f.approverId).not.toBe(f.authorId);
  expect(await db.auditLog.count({ where: { entity: "HealthFormula", entityId: formulaId, action: "FORMULA_APPROVE" } })).toBe(1);

  // Library staff see the premium sections; the approved formula shows without a potency.
  await page.goto(`/health-library/${SLUG}`);
  await expect(page.getByTestId("formula-PF-9001")).toContainText("Testherbum officinale");
  await expect(page.getByTestId("formula-potency")).toHaveCount(0);
  await expect(page.getByTestId("formula-PF-9002")).toHaveCount(0); // not approved
});

test("formula safety is free to read while the formula itself is premium", async ({ page }) => {
  await page.context().clearCookies();
  const body = await html(page);
  expect(body).toContain(FREE.contra);
  expect(body).not.toContain("Testherbum officinale");
  await expect(page.getByTestId("formula-safety")).toContainText("Testlib formula");
  await expect(page.getByTestId("formula-details")).toHaveCount(0);
});

test("search finds an entry by an approved formula's ingredient and by medicine system", async ({ page }) => {
  await page.goto("/health-library?q=Testherbum");
  await expect(page.getByTestId(`library-card-${SLUG}`)).toBeVisible();
  await page.goto("/health-library?q=Testherbum&system=AYURVEDA");
  await expect(page.getByTestId(`library-card-${SLUG}`)).toHaveCount(0);
  await page.goto("/health-library?q=Testherbum+secundum"); // ingredients of unapproved formulas are never searchable
  await expect(page.getByTestId(`library-card-${SLUG}`)).toHaveCount(0);
});

test("a member asks for access, the Super Admin grants it, the guide unlocks; revoking locks it again", async ({ page }) => {
  await patientLogin(page);
  await page.goto(`/health-library/${SLUG}`);
  const form = page.locator("#premium-request");
  await form.locator("textarea[name=note]").fill("TEST request");
  await form.getByRole("button", { name: "Unlock complete guide" }).click();
  await expect(page.getByTestId("premium-requested")).toBeVisible();
  const user = await db.user.findUniqueOrThrow({ where: { email: PATIENT.email } });
  const req = await db.libraryAccessRequest.findFirstOrThrow({ where: { userId: user.id, status: "OPEN" } });
  expect(await html(page)).not.toContain(SECRET.selfCare); // asking is not access

  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/health-library/access");
  const card = page.getByTestId(`request-${req.id}`);
  await card.locator("input[name=reason]").first().fill("TEST grant for browser test");
  await card.getByRole("button", { name: "Grant access" }).click();
  await expect.poll(async () => db.libraryAccess.count({ where: { userId: user.id, revokedAt: null } })).toBe(1);
  expect((await db.libraryAccessRequest.findUniqueOrThrow({ where: { id: req.id } })).status).toBe("GRANTED");
  const grant = await db.libraryAccess.findFirstOrThrow({ where: { userId: user.id } });
  expect(grant.expiresAt).not.toBeNull(); // 365 days by default

  await patientLogin(page);
  const body = await html(page);
  for (const s of Object.values(SECRET)) expect(body).toContain(s);
  await expect(page.getByTestId("premium-unlocked")).toBeVisible();
  await expect(page.getByTestId("jump-homoeopathy")).toBeVisible();
  await expect(page.getByTestId("formula-PF-9001")).toBeVisible();
  await page.goto("/account/health-library");
  await expect(page.getByTestId("my-grant")).toBeVisible();

  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/health-library/access");
  const row = page.getByTestId(`grant-${grant.id}`);
  await row.locator("form", { has: page.getByRole("button", { name: "Revoke" }) }).locator("input[name=reason]").fill("TEST revoke");
  await row.getByRole("button", { name: "Revoke" }).click();
  await expect.poll(async () => !!(await db.libraryAccess.findUniqueOrThrow({ where: { id: grant.id } })).revokedAt).toBe(true);

  await patientLogin(page);
  expect(await html(page)).not.toContain(SECRET.selfCare);
  await expect(page.getByTestId("premium-locked")).toBeVisible();
  for (const a of ["LIBRARY_ACCESS_GRANTED", "LIBRARY_ACCESS_REVOKED"]) expect(await db.auditLog.count({ where: { action: a, entityId: grant.id } }), a).toBeGreaterThan(0);
});

test("the homepage shows Discover Natural Health", async ({ page }) => {
  await page.goto("/");
  const s = page.getByTestId("home-library");
  await expect(s).toContainText("Discover Natural Health");
  await expect(page.getByTestId("home-library-cta")).toHaveAttribute("href", "/health-library");
});

test("emergency withdrawal takes the entry down and switches its formulas off at once", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto(`/admin/conditions/${conditionId}`);
  const form = page.locator("#emergency-withdraw");
  await form.locator("textarea[name=reason]").fill("TEST emergency withdrawal");
  await form.getByRole("button", { name: "Withdraw now" }).click();
  await expect.poll(async () => (await db.healthCondition.findUniqueOrThrow({ where: { id: conditionId } })).status).toBe("WITHDRAWN");
  expect(await db.healthFormula.count({ where: { conditionId, enabled: true } })).toBe(0);
  expect(await db.healthCondition.count({ where: { id: conditionId } })).toBe(1); // withdrawn, never deleted
  expect(await db.auditLog.count({ where: { action: "CONDITION_EMERGENCY_WITHDRAWN", entityId: conditionId } })).toBe(1);
  await page.context().clearCookies();
  expect((await page.goto(`/health-library/${SLUG}`))?.status()).toBe(404);
});

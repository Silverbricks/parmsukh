// Closed registration (owner decision R-D6, 31 Dec 2026; PBS-SRS-REMEDIATION-001 RR-12). The server on port 3102 runs
// the production default (PUBLIC_REGISTRATION not set): no public patient or practitioner sign-up and no public
// document upload. Accounts come only from staff or from an individually issued, single-use, expiring invitation, and
// those keep working. The servers on 3100/3101 run with registration open for the older registration tests.
// Isolated e2e database; every person here is fictional.
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { createHash, randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { fillAddress, fillRegistryBasics } from "./address";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });

const OPEN = "http://localhost:3100", CLOSED = "http://localhost:3102";
const TAG = "e2e-closed-reg";
const PATIENT_EMAIL = `${TAG}.patient@example.com`, PRAC_EMAIL = `${TAG}.prac@example.com`, INVITED_EMAIL = `${TAG}.invited@example.com`;
const sha = (t: string) => createHash("sha256").update(t).digest("hex");

async function cleanUp() {
  const emails = [PATIENT_EMAIL, PRAC_EMAIL, INVITED_EMAIL];
  const patients = await db.patient.findMany({ where: { OR: [{ email: { in: emails } }, { patientCode: { startsWith: "PAR-RC" } }] }, select: { id: true } });
  const ids = patients.map((p) => p.id);
  await db.consent.deleteMany({ where: { patientId: { in: ids } } });
  await db.accountInvite.deleteMany({ where: { OR: [{ patientId: { in: ids } }, { email: { in: emails } }] } });
  await db.patient.deleteMany({ where: { id: { in: ids } } });
  await db.doctor.deleteMany({ where: { user: { email: { in: emails } } } });
  await db.user.deleteMany({ where: { email: { in: emails } } });
}
test.beforeAll(cleanUp);
test.afterAll(async () => { await cleanUp(); await db.$disconnect(); });

/**
 * Sends a form filled on the open server to the closed server instead. Both servers run the same build, so the server
 * action is the same; this proves the closed server itself refuses the request, not just that its page hides the form.
 */
async function sendToClosed(page: Page, pagePath: string) {
  const seen: { status: number; body: string }[] = [];
  await page.route(`${OPEN}${pagePath}`, async (route) => {
    const req = route.request();
    if (req.method() !== "POST") return route.continue();
    const headers = { ...req.headers(), origin: CLOSED, referer: `${CLOSED}${pagePath}` };
    delete (headers as Record<string, string>).host;
    const resp = await route.fetch({ url: `${CLOSED}${pagePath}`, headers });
    seen.push({ status: resp.status(), body: await resp.text() });
    await route.fulfill({ response: resp });
  });
  return seen;
}

test("closed: /register explains invitations and has no form", async ({ page }) => {
  await page.goto(`${CLOSED}/register`);
  const box = page.getByTestId("registration-closed");
  await expect(box).toContainText("Accounts are by invitation");
  await expect(box).toContainText("Open the link in your email");
  await expect(page.locator("form input[name=email], form input[name=password], input[type=file]")).toHaveCount(0);
  await expect(box.getByRole("link", { name: "Log in to an existing account" })).toHaveAttribute("href", "/login");
  await expect(box.getByRole("link", { name: "Send us an enquiry" })).toHaveAttribute("href", "/contact");
  await expect(page.locator("h1")).toHaveCount(1);
});

test("closed: /practitioners/join takes no sign-up and no documents", async ({ page }) => {
  await page.goto(`${CLOSED}/practitioners/join`);
  const box = page.getByTestId("practitioner-signup-closed");
  await expect(box).toContainText("Practitioner accounts are by invitation");
  await expect(box).toContainText("Please do not send identity documents");
  await expect(page.locator("input[name=email], input[name=password], input[type=file]")).toHaveCount(0);
  await expect(box.getByRole("link", { name: "Contact us about joining" })).toHaveAttribute("href", "/contact");
});

test("closed: no 'create account' prompts on the home page, footer or sign-in page", async ({ page }) => {
  for (const p of ["/", "/login"]) {
    await page.goto(`${CLOSED}${p}`);
    await expect(page.locator('a[href="/register"]'), p).toHaveCount(0);
  }
  await expect(page.getByTestId("create-account")).toHaveCount(0);
  await expect(page.getByTestId("create-account-closed")).toContainText("Received an invitation?");
  // Signing in itself is unchanged.
  await expect(page.locator("input[name=email]")).toBeVisible();
  await page.goto(`${CLOSED}/`);
  await expect(page.getByTestId("home-cards").locator(".card")).toHaveCount(2);
  // The open servers still show them (the older tests rely on that).
  await page.goto(`${OPEN}/login`);
  await expect(page.getByTestId("create-account")).toBeVisible();
});

test("closed: the server refuses a patient registration and stores nothing", async ({ page }) => {
  const seen = await sendToClosed(page, "/register");
  await page.goto(`${OPEN}/register`);
  await page.fill("input[name=firstName]", "Closed");
  await page.fill("input[name=lastName]", "Registration");
  await page.fill("input[name=dob]", "1990-05-20");
  await fillAddress(page);
  await page.fill("input[name=mobile]", "9800000777");
  await page.fill("input[name=email]", PATIENT_EMAIL);
  await page.fill("input[name=password]", "closed registration 42");
  await page.fill("input[name=confirmPassword]", "closed registration 42");
  await fillRegistryBasics(page);
  await page.click("button:has-text('Register now')");
  await expect(page.getByText("New accounts are by invitation only at the moment.")).toBeVisible();
  expect(seen.length).toBe(1);
  expect(seen[0].status).toBe(200);
  expect(seen[0].body).toContain("by invitation only");
  expect(await db.user.count({ where: { email: PATIENT_EMAIL } })).toBe(0);
  expect(await db.patient.count({ where: { email: PATIENT_EMAIL } })).toBe(0);
  expect(await db.authToken.count({ where: { email: PATIENT_EMAIL } })).toBe(0);
});

test("closed: the server refuses a practitioner registration and stores nothing", async ({ page }) => {
  const seen = await sendToClosed(page, "/practitioners/join");
  await page.goto(`${OPEN}/practitioners/join`);
  await page.check("input[name=practiceType][value=PHYSIOTHERAPY]");
  await page.fill("input[name=name]", "Closed Physio");
  await page.fill("input[name=email]", PRAC_EMAIL);
  await page.fill("input[name=mobile]", "9844400777");
  await page.fill("input[name=password]", "closed physio passphrase");
  await page.fill("input[name=confirmPassword]", "closed physio passphrase");
  await page.check("input[name=declaration]");
  await page.check("input[name=consent_PRIVACY_POLICY]");
  await page.click("button:has-text('Register')");
  await expect(page.getByText("Practitioner accounts are by invitation only at the moment.")).toBeVisible();
  expect(seen.length).toBe(1);
  expect(seen[0].body).toContain("by invitation only");
  expect(await db.user.count({ where: { email: PRAC_EMAIL } })).toBe(0);
  expect(await db.doctor.count({ where: { user: { email: PRAC_EMAIL } } })).toBe(0);
});

test("closed: an individual invitation still works once, and revoked or expired ones do not", async ({ page }) => {
  const owner = await db.user.findFirstOrThrow({ where: { role: "SUPER_ADMIN" } });
  const p = await db.patient.create({ data: { patientCode: "PAR-RC0001", firstName: "Invited", lastName: "Tester", mobile: "9800000778", email: INVITED_EMAIL, createdById: owner.id, registrationMethod: "ADMIN" } });
  const mk = async (o: { expired?: boolean; revoked?: boolean }) => {
    const token = randomBytes(32).toString("base64url");
    await db.accountInvite.create({ data: {
      kind: "PATIENT", patientId: p.id, email: INVITED_EMAIL, tokenHash: sha(token), createdById: owner.id,
      expiresAt: new Date(Date.now() + (o.expired ? -60_000 : 86_400_000)), revokedAt: o.revoked ? new Date() : null,
    } });
    return token;
  };
  for (const [o, msg] of [[{ revoked: true }, "revoked"], [{ expired: true }, "expired"]] as const) {
    await page.goto(`${CLOSED}/activate/${await mk(o)}`);
    await expect(page.getByTestId("invite-error"), msg).toBeVisible();
    await expect(page.getByTestId("accept-invite")).toHaveCount(0);
  }
  const token = await mk({});
  await page.goto(`${CLOSED}/activate/${token}`);
  await page.fill("input[name=password]", "invited tester 42");
  await page.fill("input[name=confirmPassword]", "invited tester 42");
  await page.check("input[name=acceptTerms]");
  await page.getByRole("button", { name: "Activate my account" }).click();
  await expect(page).toHaveURL(/\/login\?activated=1/);
  expect((await db.patient.findUniqueOrThrow({ where: { id: p.id }, include: { user: true } })).user?.email).toBe(INVITED_EMAIL);
  // Single use: the same link cannot be used again.
  await page.goto(`${CLOSED}/activate/${token}`);
  await expect(page.getByTestId("invite-error")).toBeVisible();
  await expect(page.getByTestId("accept-invite")).toHaveCount(0);
  expect(await db.auditLog.count({ where: { action: "PATIENT_INVITE_ACCEPTED", entityId: p.id } })).toBe(1);
});

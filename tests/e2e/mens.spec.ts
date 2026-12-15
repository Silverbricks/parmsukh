// Browser tests for Men's Health & Sexual Wellness: the education pages on the shared knowledge engine, and private
// enquiries end to end – emergencies never stored, guest and member submissions encrypted, guest enquiries linked
// after sign-in, the coordinator's audited view and identity reveal, referral, the practitioner's reply, erasure.
import { expect, test, type Page } from "@playwright/test";
import { submitStaffLogin } from "./staff";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(() => db.$disconnect());

async function staffLogin(page: Page, email: string, password: string, landing: RegExp) {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", password);
  await submitStaffLogin(page, email, landing);
}
async function asMember(page: Page) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.fill("input[name=email]", "booker@example.com");
  await page.fill("input[name=password]", "booking patient passphrase");
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
}
const GUEST_TEXT = "Itching and redness under the foreskin for about two weeks";
const MEMBER_TEXT = "Some trouble keeping an erection for a few months, no pain";
let guestRef = "", memberRef = "";

test("hub: hero, 8 topics, common concerns, confidential help, red flags, search", async ({ page }) => {
  await page.goto("/health/mens-health");
  await expect(page.getByTestId("mens-hero")).toContainText("Men's Health Matters");
  await expect(page.getByTestId("mens-categories").locator("a[href^='/health/mens-health/category/']")).toHaveCount(4);
  await expect(page.getByTestId("mens-common").getByRole("link").first()).toBeVisible();
  await expect(page.getByTestId("mens-confidential").getByRole("link", { name: /private question/i })).toBeVisible();
  await expect(page.getByTestId("mens-red-flags")).toContainText("local emergency number");
  await page.goto("/health/mens-health?q=fertility");
  await expect(page.getByTestId("mens-results").getByRole("link", { name: /fertility/i }).first()).toBeVisible();
});

test("category, article and FAQ pages; articles offer private help and say no remedy is advertised", async ({ page }) => {
  await page.goto("/health/mens-health/category/genital");
  await expect(page.getByTestId("category-articles").getByRole("link", { name: "Balanitis" }).first()).toBeVisible();
  await page.goto("/conditions/balanitis");
  await expect(page.getByTestId("knowledge-article")).toBeVisible();
  await expect(page.getByTestId("references")).toBeVisible();
  await expect(page.getByTestId("private-help-card").getByRole("link").first()).toHaveAttribute("href", "/health/mens-health/private-help?concern=balanitis");
  await expect(page.getByTestId("medical-disclaimer")).toContainText("does not advertise or sell");
  await page.goto("/health/mens-health/faq");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Men's health questions");
  expect((await page.request.get("/conditions/not-a-real-page")).status()).toBe(404);
});

test("an emergency is answered on screen and never stored", async ({ page }) => {
  const before = await db.privateEnquiry.count();
  await page.context().clearCookies();
  await page.goto("/health/mens-health/private-help?concern=testicular-pain");
  await expect(page.getByTestId("private-identity-note")).toContainText("create an account");
  await page.locator("input[name=redFlag][value=TESTICULAR_TORSION]").check();
  await page.fill("textarea[name=details]", "It started an hour ago and is getting worse");
  await page.fill("input[name=email]", "someone@example.com");
  await page.locator("input[name=consent]").check();
  await page.click("button[type=submit]");
  await expect(page.getByTestId("private-emergency")).toContainText("local emergency number");
  expect(await db.privateEnquiry.count()).toBe(before);
});

test("a guest enquiry is stored encrypted and the guest is told how to read replies", async ({ page }) => {
  await page.context().clearCookies();
  await page.goto("/health/mens-health/private-help?concern=balanitis");
  await expect(page.locator("select[name=concern]")).toHaveValue("balanitis");
  await page.fill("textarea[name=details]", GUEST_TEXT);
  await page.fill("input[name=nickname]", "RK");
  await page.fill("input[name=email]", "Booker@Example.com");
  await page.locator("input[name=consent]").check();
  await page.click("button[type=submit]");
  await expect(page.getByTestId("private-done")).toBeVisible();
  guestRef = (await page.getByTestId("private-ref").textContent())!.trim();
  expect(guestRef).toMatch(/^MH-[A-Z2-9]{7}$/);
  const row = await db.privateEnquiry.findUniqueOrThrow({ where: { ref: guestRef } });
  expect(row.userId).toBeNull();
  expect(row.displayName).toBe("RK");
  for (const v of [row.detailsEnc, row.concernEnc, row.emailEnc]) { expect(v.startsWith("v1:")).toBe(true); expect(v).not.toContain("foreskin"); expect(v).not.toContain("example.com"); }
});

test("after signing in with the same verified email the guest enquiry is linked; members can send one too", async ({ page }) => {
  await asMember(page);
  await page.goto("/account/private-enquiries");
  await expect(page.getByTestId("private-claimed")).toBeVisible();
  await expect(page.getByTestId(`private-${guestRef}`)).toBeVisible();
  const claimed = await db.privateEnquiry.findUniqueOrThrow({ where: { ref: guestRef } });
  expect(claimed.userId).not.toBeNull();
  expect(claimed.emailEnc).toBe("");

  await page.goto("/health/mens-health/private-help?concern=erectile-dysfunction");
  await expect(page.locator("input[name=hideName]")).toBeChecked();
  await page.fill("textarea[name=details]", MEMBER_TEXT);
  await page.locator("input[name=consent]").check();
  await page.click("button[type=submit]");
  await expect(page.getByTestId("private-done")).toBeVisible();
  memberRef = (await page.getByTestId("private-ref").textContent())!.trim();
  const row = await db.privateEnquiry.findUniqueOrThrow({ where: { ref: memberRef } });
  expect(row.displayName).toBe("Private member");
  expect(row.contactPref).toBe("ACCOUNT");
});

test("staff accounts cannot use the private form", async ({ page }) => {
  await staffLogin(page, "super@example.com", "super_admin test passphrase", /\/admin/);
  await page.goto("/health/mens-health/private-help");
  await expect(page.getByTestId("private-staff")).toBeVisible();
});

test("coordinator: list without details, audited opening and identity reveal, referral to a verified practitioner", async ({ page }) => {
  await staffLogin(page, "coordinator@example.com", "enquiry_coordinator test passphrase", /\/admin\/private-enquiries/);
  await expect(page.getByTestId(`private-${memberRef}`)).toBeVisible();
  await expect(page.getByTestId("private-list")).not.toContainText("erection");
  expect((await page.request.get("/admin/patients", { maxRedirects: 0 })).status()).not.toBe(200);
  const e = await db.privateEnquiry.findUniqueOrThrow({ where: { ref: memberRef } });
  const views = () => db.auditLog.count({ where: { action: "PRIVATE_ENQUIRY_VIEW", entityId: e.id } });
  const v0 = await views();
  await page.getByTestId(`private-${memberRef}`).click();
  await expect(page.getByTestId("private-details")).toHaveText(MEMBER_TEXT);
  expect(await views()).toBe(v0 + 1);

  await page.getByTestId("identity-card").getByRole("button").click();
  await expect(page.getByTestId("identity-card")).toContainText("booker@example.com");
  expect(await db.auditLog.count({ where: { action: "PRIVATE_ENQUIRY_IDENTITY", entityId: e.id } })).toBe(1);

  await page.getByTestId("assign-doctor").selectOption({ label: "Dr Physio Tester (DOC-PHY)" });
  await page.getByTestId("assign-doctor").locator("xpath=ancestor::form").getByRole("button").click();
  await expect.poll(async () => (await db.privateEnquiry.findUniqueOrThrow({ where: { ref: memberRef } })).status).toBe("REFERRED");
});

test("practitioner sees only assigned enquiries, without the person's name, and offers an appointment", async ({ page }) => {
  await staffLogin(page, "physio@example.com", "doctor test passphrase", /\/practitioner/);
  await page.goto("/practitioner/private-enquiries");
  await expect(page.getByTestId(`private-${memberRef}`)).toBeVisible();
  await expect(page.getByTestId("private-list")).not.toContainText(guestRef);
  expect((await page.request.get(`/practitioner/private-enquiries/${guestRef}`)).status()).toBe(404);
  await page.getByTestId(`private-${memberRef}`).click();
  await expect(page.getByTestId("private-details")).toHaveText(MEMBER_TEXT);
  await expect(page.locator("main")).not.toContainText("Booking Patient");
  await page.getByTestId("practitioner-kind").selectOption("APPOINTMENT_OFFER");
  await page.fill("textarea[name=body]", "A short consultation would help. Please book a time that suits you.");
  await page.click("button[type=submit]");
  await expect(page.getByTestId("private-message")).toContainText("/appointments/book?doctor=DOC-PHY");
  expect((await db.privateEnquiry.findUniqueOrThrow({ where: { ref: memberRef } })).status).toBe("APPOINTMENT_OFFERED");
});

test("member reads the reply, closes the enquiry and erases its content", async ({ page }) => {
  await asMember(page);
  await page.goto(`/account/private-enquiries/${memberRef}`);
  await expect(page.getByTestId("private-message")).toContainText("short consultation");
  await expect(page.getByTestId("private-book")).toBeVisible();
  await page.getByRole("button", { name: "Close enquiry" }).click();
  await expect(page.getByRole("button", { name: "Erase content" })).toBeVisible();
  await page.getByRole("button", { name: "Erase content" }).click();
  await expect(page.getByTestId("private-erased")).toBeVisible();
  const row = await db.privateEnquiry.findUniqueOrThrow({ where: { ref: memberRef }, include: { messages: true } });
  expect(row.detailsEnc).toBe(""); expect(row.messages).toHaveLength(0); expect(row.erasedAt).not.toBeNull();
});

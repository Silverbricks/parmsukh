// Browser tests for the Health Hub additions: condition finder and pages, the two-person review of condition pages,
// Ask Parmsukh enquiries, and search-engine files. Isolated e2e database only.
import { expect, test, type Page } from "@playwright/test";
import { submitStaffLogin } from "./staff";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const MAIL_DIR = path.resolve("tmp-e2e/mail");
test.describe.configure({ mode: "serial" });
test.afterAll(() => db.$disconnect());

type Mail = { to: string[]; subject: string; text: string; html: string };
const mailsTo = (email: string): Mail[] =>
  fs.readdirSync(MAIL_DIR).sort().map((f) => JSON.parse(fs.readFileSync(path.join(MAIL_DIR, f), "utf8")) as Mail).filter((m) => m.to.includes(email));

async function staffLogin(page: Page, email: string, role: string) {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", `${role.toLowerCase()} test passphrase`);
  await submitStaffLogin(page, email, /\/admin/);
}

test.describe("condition pages", () => {
  test("the home page finder searches published conditions", async ({ page }) => {
    await page.goto("/");
    const finder = page.getByTestId("condition-finder");
    await finder.locator("input[name=q]").fill("acidity");
    await finder.getByRole("button", { name: "Find health information" }).click();
    await expect(page).toHaveURL(/\/health-library\?/);
    await expect(page.getByTestId("condition-list")).toContainText("Indigestion and acidity");
    await expect(page.getByTestId("condition-list")).not.toContainText("Lower back discomfort");
  });

  test("no match offers safe next steps", async ({ page }) => {
    await page.goto("/health-library?q=zzzz-nothing");
    await expect(page.getByTestId("no-conditions")).toContainText("ask us");
  });

  test("a condition page shows emergency signs first, practitioners, library links and no products", async ({ page }) => {
    await page.goto("/health-library/lower-back-discomfort");
    await expect(page).toHaveTitle(/Lower back discomfort/);
    await expect(page.getByTestId("emergency-signs")).toContainText("Call your local emergency number now");
    await expect(page.getByTestId("condition-practitioners")).toContainText("Physio Tester");
    await expect(page.getByTestId("condition-practitioners")).not.toContainText("Pending Practitioner");
    await expect(page.locator("a[href^='/shop/products/']")).toHaveCount(0);
    await expect(page.locator("a[href='/cart']").first()).toBeVisible(); // the header cart link only
    const ld = await page.locator("script[type='application/ld+json']").textContent();
    expect(JSON.parse(ld!)["@type"]).toBe("MedicalWebPage");
  });

  test("an editor's draft is not public; the author cannot approve; a second reviewer publishes", async ({ page }) => {
    await staffLogin(page, "super@example.com", "SUPER_ADMIN");
    await page.goto("/admin/conditions/new");
    await page.fill("input[name=name]", "Seasonal sniffles");
    await page.selectOption("select[name=category]", "GENERAL");
    await page.fill("textarea[name=summary]", "Seasonal sniffles describes the blocked or runny nose many people notice when the weather changes.");
    await page.fill("textarea[name=symptoms]", "A runny or blocked nose and sneezing.");
    await page.fill("textarea[name=selfCare]", "Rest, warm fluids and steam may feel soothing. You have to take 2 tablets twice a day.");
    await page.fill("textarea[name=seekHelp]", "See a doctor if it lasts more than ten days or comes with a high fever.");
    await page.fill("textarea[name=emergencySigns]", "difficulty breathing or a blue tinge to the lips.");
    await page.fill("textarea[name=sources]", "Test source");
    await page.click("button:has-text('Create draft')");
    await expect(page).toHaveURL(/\/admin\/conditions\/c/);
    const wf = page.getByTestId("condition-workflow");
    await expect(wf).toContainText(/dose/);
    await expect(wf).toContainText(/diagnosing/);
    await page.fill("textarea[name=selfCare]", "Rest, warm fluids and steam may feel soothing.");
    await page.click("button:has-text('Save draft')");
    await expect(page.getByText("Draft saved.")).toBeVisible();
    await page.reload();
    await page.getByRole("button", { name: "Submit for review" }).click();
    await expect(wf).toContainText("Under review");
    await expect(wf).toContainText("another reviewer must approve");
    await expect(wf.getByRole("button", { name: "Approve", exact: true })).toHaveCount(0);
    const c = await db.healthCondition.findUniqueOrThrow({ where: { slug: "seasonal-sniffles" } });
    expect((await page.goto(`/health-library/${c.slug}`))?.status()).toBe(404);

    await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER");
    await page.goto(`/admin/conditions/${c.id}`);
    await page.getByRole("button", { name: "Approve", exact: true }).click();
    await expect(page.getByTestId("condition-workflow")).toContainText("Approved");
    await page.getByRole("button", { name: "Publish", exact: true }).click();
    await expect(page.getByTestId("condition-workflow")).toContainText("Published");
    const after = await db.healthCondition.findUniqueOrThrow({ where: { id: c.id } });
    expect(after.reviewerId).not.toBe(after.authorId);
    expect(after.reviewDue).not.toBeNull();
    await page.goto(`/health-library/${c.slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Seasonal sniffles");
  });

  test("switching the library off for the country hides condition pages", async ({ page }) => {
    await db.country.update({ where: { code: "IN" }, data: { libraryEnabled: false } });
    try {
      await page.goto("/health-library/poor-sleep");
      await expect(page.getByTestId("feature-off")).toBeVisible();
    } finally {
      await db.country.update({ where: { code: "IN" }, data: { libraryEnabled: true } });
    }
  });
});

test.describe("Ask Parmsukh", () => {
  const EMAIL = "asker@example.com";
  test("a guest enquiry gets a reference; the email has no message text; staff can close and delete it", async ({ page }) => {
    await page.goto("/ask-parmsukh");
    await page.fill("input[name=name]", "Asha Asker");
    await page.fill("input[name=email]", EMAIL);
    await page.selectOption("select[name=topic]", "BOOKING");
    await page.fill("textarea[name=message]", "Can I book an Ayurveda appointment on Saturday mornings? Private detail XYZ-123.");
    await page.check("input[name=consent]");
    await page.click("button:has-text('Send enquiry')");
    await expect(page.getByTestId("enquiry-done")).toBeVisible();
    const ref = (await page.getByTestId("enquiry-ref").textContent())!;
    expect(ref).toMatch(/^ENQ-[A-Z0-9]{6}$/);
    await expect.poll(() => mailsTo(EMAIL).some((m) => m.text.includes(ref))).toBe(true);
    const mail = mailsTo(EMAIL).find((m) => m.text.includes(ref))!;
    expect(mail.text + mail.html).not.toContain("XYZ-123");

    await staffLogin(page, "reception@example.com", "RECEPTION"); // seeded password: "reception test passphrase"
    await page.goto("/admin/enquiries");
    const card = page.getByTestId(`enquiry-${ref}`);
    await expect(card).toContainText("Saturday mornings");
    await card.locator("select[name=status]").selectOption("CLOSED");
    await card.getByRole("button", { name: "Save" }).click();
    await expect.poll(async () => (await db.enquiry.findUniqueOrThrow({ where: { ref } })).status).toBe("CLOSED");
    await page.goto("/admin/enquiries?status=CLOSED");
    await page.getByTestId(`enquiry-${ref}`).getByRole("button", { name: "Delete" }).click();
    await expect.poll(async () => db.enquiry.count({ where: { ref } })).toBe(0);
  });

  test("an emergency described in a message is answered on screen with the emergency number", async ({ page }) => {
    await page.goto("/ask-parmsukh");
    await page.fill("input[name=name]", "Ravi");
    await page.fill("input[name=email]", "ravi@example.com");
    await page.selectOption("select[name=topic]", "OTHER");
    await page.fill("textarea[name=message]", "My father has crushing chest pain and cannot breathe properly.");
    await page.check("input[name=consent]");
    await page.click("button:has-text('Send enquiry')");
    await expect(page.locator("p[role=alert]")).toContainText("local emergency number");
    await expect(page.getByTestId("emergency-check")).toBeVisible();
    expect(await db.enquiry.count({ where: { email: "ravi@example.com" } })).toBe(0);
  });

  test("more than three enquiries an hour from one address are refused", async ({ page }) => {
    for (let i = 0; i < 4; i++) {
      await page.goto("/ask-parmsukh");
      await page.fill("input[name=name]", "Busy Person");
      await page.fill("input[name=email]", "busy@example.com");
      await page.selectOption("select[name=topic]", "ORDER");
      await page.fill("textarea[name=message]", `Question number ${i + 1} about my order.`);
      await page.check("input[name=consent]");
      await page.click("button:has-text('Send enquiry')");
      if (i < 3) await expect(page.getByTestId("enquiry-done")).toBeVisible();
      else await expect(page.locator("p[role=alert]")).toContainText("several enquiries");
    }
    expect(await db.enquiry.count({ where: { email: "busy@example.com" } })).toBe(3);
  });
});

test.describe("search engines", () => {
  test("sitemap lists public pages and published conditions only", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).toContain("/health-library/indigestion-and-acidity");
    expect(xml).toContain("/practitioners/physio-tester");
    expect(xml).not.toContain("pending-practitioner");
    expect(xml).not.toContain("prescription-only-tablets");
    expect(xml).not.toContain("/admin");
    expect(xml).not.toContain("/account");
  });
  test("robots.txt keeps private areas out and points to the sitemap", async ({ request }) => {
    const txt = await (await request.get("/robots.txt")).text();
    for (const p of ["/admin", "/account", "/api/", "/checkout"]) expect(txt).toContain(`Disallow: ${p}`);
    // The running site's APP_URL (port 3100 here), not the build-time fallback (localhost:3000), as was live until 16 Dec 2026.
    expect(txt).toContain("Sitemap: http://localhost:3100/sitemap.xml");
  });
});

test.describe("mobile (Health Hub)", () => {
  test.use({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true });
  for (const url of ["/health-library", "/health-library/indigestion-and-acidity", "/ask-parmsukh"]) {
    test(`no horizontal overflow on ${url}`, async ({ page }) => {
      expect((await page.goto(url))?.status()).toBe(200);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
    });
  }
});

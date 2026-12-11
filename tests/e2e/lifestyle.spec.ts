// Browser tests for Lifestyle Guidance on the shared knowledge engine: hub, sections, sectioned articles, the exercise
// level filter, device-only tools, the "Need help?" enquiry form, banners managed in admin, crisis lines, sitemap.
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(() => db.$disconnect());

async function staffLogin(page: Page, email: string, role: string) {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", `${role.toLowerCase()} test passphrase`);
  await page.click("button[type=submit]");
  await expect(page).toHaveURL(/\/admin/);
}

test("hub: eleven sections, crisis support, search, tools, help card and disclaimer", async ({ page }) => {
  await page.goto("/lifestyle-guidance");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByTestId("lifestyle-sections").locator("a[href^='/lifestyle-guidance/']")).toHaveCount(12); // 11 sections + FAQs
  await expect(page.getByTestId("lifestyle-crisis")).toContainText("112");
  await expect(page.getByTestId("need-help").getByRole("link").first()).toBeVisible();
  await expect(page.getByTestId("medical-disclaimer")).toContainText("Do not stop or delay prescribed treatment");
  await page.goto("/lifestyle-guidance?q=fibre");
  await expect(page.getByTestId("lifestyle-results").getByRole("link", { name: /fibre/i }).first()).toBeVisible();
});

test("nutrition section lists categories; an article lives at /lifestyle-guidance/<section>/<slug>", async ({ page }) => {
  await page.goto("/lifestyle-guidance/nutrition");
  await expect(page.getByTestId("section-categories")).toContainText("Vitamins");
  await page.getByTestId("section-categories").getByRole("link", { name: /dietary fibre/i }).first().click();
  await expect(page).toHaveURL(/\/lifestyle-guidance\/nutrition\/dietary-fibre$/);
  await expect(page.getByTestId("knowledge-article")).toBeVisible();
  await expect(page.getByTestId("references")).toBeVisible();
  await expect(page.getByTestId("breadcrumbs")).toContainText("Lifestyle Guidance");
  await page.goto("/lifestyle-guidance/dietary-fibre");
  await expect(page).toHaveURL(/\/lifestyle-guidance\/nutrition\/dietary-fibre$/);
  expect((await page.request.get("/lifestyle-guidance/not-a-section/dietary-fibre")).status()).toBe(404);
});

test("diet, weight and exercise sections carry their safety notes; exercise has a level filter", async ({ page }) => {
  await page.goto("/lifestyle-guidance/healthy-diet");
  await expect(page.getByTestId("diet-note")).toContainText("None of them is right for everyone");
  await page.goto("/lifestyle-guidance/weight-management");
  await expect(page.getByTestId("weight-note")).toContainText("children and teenagers");
  await page.goto("/lifestyle-guidance/exercise");
  await expect(page.getByTestId("exercise-note")).toBeVisible();
  await expect(page.getByTestId("level-filter")).toBeVisible();
  const all = await page.getByTestId("section-categories").locator("a[href^='/lifestyle-guidance/exercise/']").count();
  expect(all).toBeGreaterThan(0);
});

test("tools: adult BMI with limits, under-18 refers to growth charts, trackers stay on the device", async ({ page }) => {
  await page.goto("/lifestyle-guidance/tools");
  await expect(page.getByTestId("tools-note")).toBeVisible();
  const bmi = page.getByTestId("bmi-tool");
  await bmi.locator("input[name=age]").fill("30");
  await bmi.locator("input[name=height]").fill("170");
  await bmi.locator("input[name=weight]").fill("65");
  await expect(page.getByTestId("bmi-value")).toHaveText("22.5");
  await expect(bmi).toContainText("What BMI cannot tell you");
  await bmi.locator("input[name=age]").fill("12");
  await expect(page.getByTestId("bmi-value")).toHaveCount(0);
  await expect(bmi).toContainText("growth charts");
  const water = page.getByTestId("tracker-water");
  await water.locator("input[name=glasses]").fill("6");
  await expect(page.getByTestId("tracker-water-history")).toContainText("6");
  await page.reload();
  await expect(page.getByTestId("tracker-water-history")).toContainText("6");
});

test("Need help? form gives a reference and lands in Admin → Enquiries as Lifestyle", async ({ page }) => {
  await page.goto("/lifestyle-guidance/contact");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Need Help? We're Here to Support You.");
  await expect(page.getByTestId("not-clinical")).toContainText("112");
  await page.fill("input[name=name]", "Ravi Lifestyle");
  await page.fill("input[name=email]", "ravi.ls@example.com");
  await page.selectOption("select[name=topic]", "CONTENT_CORRECTION");
  await page.fill("input[name=subject]", "Fibre page typo");
  await page.fill("textarea[name=message]", "The fibre page has a small spelling mistake in the second section.");
  await expect(page.locator("input[name=medicineName]")).toHaveCount(0);
  await page.check("input[name=consent]");
  await page.locator("form button[type=submit]").last().click();
  await expect(page.getByTestId("enquiry-ref")).toBeVisible();
  const e = await db.enquiry.findFirstOrThrow({ where: { email: "ravi.ls@example.com" } });
  expect(e).toMatchObject({ source: "lifestyle", topic: "CONTENT_CORRECTION", subject: "Fibre page typo" });

  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/enquiries?source=lifestyle");
  const card = page.getByTestId(`enquiry-${e.ref}`);
  await expect(card).toContainText("Content correction");
  await expect(card.getByTestId("enquiry-subject")).toContainText("Fibre page typo");
});

test("admin adds a banner; it shows on the hub only while active", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/banners?placement=lifestyle");
  await expect(page.getByTestId("admin-banners")).toBeVisible();
  const form = page.locator("form").filter({ has: page.getByRole("button", { name: "Add banner" }) });
  await form.locator("input[name=heading]").fill("Walk more this week");
  await form.locator("textarea[name=description]").fill("Small steps add up.");
  await form.locator("input[name=buttonLabel]").fill("Read more");
  await form.locator("input[name=href]").fill("javascript:alert(1)");
  await form.getByRole("button", { name: "Add banner" }).click();
  await expect(page.getByText("The link must be a page on this site")).toBeVisible();
  // A refused save keeps what was typed (the shared ActionForm does not let React 19 clear the form).
  await expect(form.locator("input[name=heading]")).toHaveValue("Walk more this week");
  await expect(form.locator("textarea[name=description]")).toHaveValue("Small steps add up.");
  await form.locator("input[name=href]").fill("/lifestyle-guidance/exercise/walking-for-health");
  await form.getByRole("button", { name: "Add banner" }).click();
  await expect(page.getByTestId("admin-banner").first()).toContainText("Walk more this week");
  // After a successful save the "new banner" form is empty again.
  await expect(form.locator("input[name=heading]")).toHaveValue("");
  await page.goto("/lifestyle-guidance");
  await expect(page.getByTestId("banners-lifestyle").getByTestId("banner")).toContainText("Walk more this week");
  await db.banner.updateMany({ where: { heading: "Walk more this week" }, data: { active: false } });
  await page.reload();
  await expect(page.getByTestId("banner")).toHaveCount(0);
});

test("crisis lines are stored per country and shown in Find Help", async ({ page }) => {
  expect((await db.country.findUniqueOrThrow({ where: { code: "IN" } })).crisisLine).toContain("14416");
  await page.goto("/lifestyle-guidance/mental-wellness/when-to-seek-mental-health-support");
  await page.getByRole("button", { name: "Find Medical Help" }).first().click();
  await expect(page.getByTestId("crisis-line").first()).toContainText("14416");
});

test("sitemap and navigation point to Lifestyle Guidance", async ({ page }) => {
  const xml = await (await page.request.get("/sitemap.xml")).text();
  for (const p of ["/lifestyle-guidance", "/lifestyle-guidance/tools", "/lifestyle-guidance/nutrition", "/lifestyle-guidance/nutrition/dietary-fibre"]) expect(xml).toContain(p);
  await page.goto("/");
  expect(await page.locator("a[href='/lifestyle-guidance']").count()).toBeGreaterThan(0);
});

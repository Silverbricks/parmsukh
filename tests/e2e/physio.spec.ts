// Browser tests for Physiotherapy on the shared knowledge engine: hub, sections, sectioned article addresses, the
// body explorer, the exercise difficulty filter, FAQs, the shared practitioner search, admin placement, sitemap.
import { expect, test, type Page } from "@playwright/test";
import { submitStaffLogin } from "./staff";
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
  await submitStaffLogin(page, email, /\/admin/);
}

test("hub: sections, body areas, red flags with the country's number, booking and disclaimer", async ({ page }) => {
  await page.goto("/treatments/physiotherapy");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByTestId("physio-sections").getByRole("link")).toHaveCount(10); // nine sections + FAQs
  await expect(page.getByTestId("physio-body-parts").getByRole("link").first()).toBeVisible();
  await expect(page.getByTestId("physio-red-flags")).toContainText("local emergency number");
  await expect(page.getByTestId("physio-booking").getByRole("link").first()).toBeVisible();
  await expect(page.getByTestId("medical-disclaimer")).toBeVisible();
  // Search finds published physiotherapy pages only.
  await page.goto("/treatments/physiotherapy?q=sciatica");
  await expect(page.getByTestId("physio-results").getByRole("link", { name: /sciatica/i }).first()).toBeVisible();
});

test("conditions section lists categories; an article lives at /knowledge/<slug>", async ({ page }) => {
  await page.goto("/knowledge/physiotherapy-conditions");
  await expect(page.getByTestId("section-categories")).toContainText("Back conditions");
  await page.getByTestId("section-categories").getByRole("link", { name: /sciatica/i }).first().click();
  await expect(page).toHaveURL(/\/knowledge\/sciatica$/);
  await expect(page.getByTestId("knowledge-article")).toBeVisible();
  await expect(page.getByTestId("at-a-glance")).toBeVisible();
  await expect(page.getByTestId("references")).toBeVisible();
  await expect(page.getByTestId("find-physio")).toBeVisible();
  await expect(page.getByTestId("breadcrumbs")).toContainText("Physiotherapy");
  // Short and wrong-section addresses go to the proper one; unknown sections are 404.
  await page.goto("/knowledge/sciatica");
  await expect(page).toHaveURL(/\/knowledge\/sciatica$/);
  await page.goto("/knowledge/exercises/sciatica");
  await expect(page).toHaveURL(/\/knowledge\/sciatica$/);
  expect((await page.request.get("/knowledge/exercises/not-a-real-exercise")).status()).toBe(404);
});

test("exercises: safety note, difficulty filter from the CMS facts", async ({ page }) => {
  await page.goto("/knowledge/exercise-library");
  await expect(page.getByTestId("exercise-note")).toContainText("not a programme");
  const all = await page.getByTestId("section-categories").locator("a[href^='/knowledge/exercises/']").count();
  expect(all).toBeGreaterThan(0);
  await page.goto("/knowledge/exercise-library?level=Beginner");
  const beginner = await page.getByTestId("section-categories").locator("a[href^='/knowledge/exercises/']").count();
  expect(beginner).toBeGreaterThan(0);
  expect(beginner).toBeLessThanOrEqual(all);
});

test("body explorer: choosing the knee by the text list shows knee pages", async ({ page }) => {
  await page.goto("/treatments/physiotherapy/body-parts");
  await expect(page.getByTestId("body-explorer")).toBeVisible();
  await page.getByTestId("body-part-list").getByRole("button", { name: "Knee" }).click();
  await expect(page.getByTestId("body-part-results").locator("a[href^='/knowledge/']").first()).toBeVisible();
  await page.goto("/treatments/physiotherapy/body-parts?part=lower-back");
  await expect(page.getByTestId("body-part-results")).toContainText(/back/i);
});

test("FAQ page and the Ask link carry the Physiotherapy topic", async ({ page }) => {
  await page.goto("/treatments/physiotherapy/faq");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const n = await db.knowledgeFaq.count({ where: { system: "PHYSIOTHERAPY", status: "PUBLISHED" } });
  expect(n).toBe(12);
  await expect(page.getByTestId("faq-count")).toContainText(`${n} of ${n}`);
  await expect(page.getByTestId("medical-disclaimer")).toBeVisible();
  await page.getByRole("link", { name: "Ask a question" }).click();
  await expect(page).toHaveURL(/topic=PHYSIOTHERAPY/);
  await expect(page.locator("select[name=topic]")).toHaveValue("PHYSIOTHERAPY");
});

test("find a physiotherapist uses the shared practitioner search with filters", async ({ page }) => {
  const d = await db.doctor.findFirstOrThrow({ where: { practiceType: "PHYSIOTHERAPY", status: "APPROVED", verified: true, active: true }, include: { user: true, locations: { where: { active: true } } } });
  const city = d.locations[0].city;
  await page.goto(`/find-care/physiotherapists?city=${encodeURIComponent(city)}`);
  await expect(page).toHaveURL((u) => u.pathname === "/find-care/physiotherapists" && u.searchParams.get("city") === city);
  await expect(page.getByTestId("practitioner-list")).toContainText(d.user.name);
  await expect(page.getByTestId("practitioner-count")).toBeVisible();
  // A city with no physiotherapist shows the no-match message, not the whole list.
  await page.goto("/find-care/physiotherapists?q=zz-no-such-name");
  await expect(page.getByTestId("practitioner-list")).toContainText("No verified practitioner matches");
  // Consultation mode follows the practitioner's settings.
  const mode = d.onlineAvailable ? "online" : d.inPersonAvailable ? "in-person" : "phone";
  await page.goto(`/find-care/physiotherapists?mode=${mode}`);
  await expect(page.getByTestId("practitioner-list")).toContainText(d.user.name);
  if (!d.phoneAvailable) {
    await page.goto("/find-care/physiotherapists?mode=phone");
    await expect(page.getByTestId("practitioner-list")).not.toContainText(d.user.name);
  }
  // The search form keeps the physiotherapy filter.
  await page.goto("/find-care/physiotherapists");
  await page.getByTestId("practitioner-search").locator("input[name=q]").fill(d.user.name.split(" ")[0]);
  await page.getByTestId("practitioner-search").getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/\/find-care\/physiotherapists\?/);
  await expect(page.getByTestId("practitioner-list")).toContainText(d.user.name);
});

test("admin: a category's section and body areas are saved and drive the public pages", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/knowledge/categories?system=PHYSIOTHERAPY");
  const cat = await db.knowledgeCategory.findUniqueOrThrow({ where: { slug: "physio-knee" } });
  const form = page.locator("form").filter({ has: page.locator(`input[name=id][value="${cat.id}"]`) });
  await expect(form.locator("select[name=section]")).toHaveValue("conditions");
  await expect(form.locator("input[name=bodyParts][value=knee]")).toBeChecked();
  await form.locator("input[name=bodyParts][value=calf]").check();
  await form.getByRole("button").last().click();
  await expect(page.getByText("Category saved").first()).toBeVisible();
  try {
    expect((await db.knowledgeCategory.findUniqueOrThrow({ where: { id: cat.id } })).bodyParts.split(",")).toContain("calf");
  } finally {
    await db.knowledgeCategory.update({ where: { id: cat.id }, data: { bodyParts: cat.bodyParts, section: cat.section } });
  }
});

test("sitemap lists sectioned physiotherapy addresses", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).toContain("/knowledge/sciatica");
  expect(xml).toContain("/treatments/physiotherapy/body-parts");
  expect(xml).not.toContain("/physiotherapy/sciatica<");
});

// Browser tests for the Ayurveda Knowledge Centre on the shared knowledge engine: hub sections, the three kinds of
// information, section pages with their safety notes, a clinically reviewed page at /knowledge/<slug>, admin categories.
// The test page below is synthetic test content, created only in the e2e database.
import { expect, test } from "@playwright/test";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { staffLogin } from "./staff";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(() => db.$disconnect());

const SLUG = "e2e-ayurveda-test-page";

test("hub lists the eight Knowledge Centre sections and explains traditional, scientific and reviewed information", async ({ page }) => {
  await page.goto("/treatments/ayurveda");
  await expect(page.getByTestId("system-actions")).toBeVisible();
  await expect(page.getByTestId("ayurveda-sections").locator("a[href^='/treatments/ayurveda/']")).toHaveCount(8);
  const kinds = page.getByTestId("ayurveda-info-kinds");
  for (const k of ["Traditional knowledge", "Scientific evidence", "Clinically reviewed"]) await expect(kinds).toContainText(k);
  await expect(page.getByTestId("medical-disclaimer")).toContainText("Traditional use is described as tradition");
});

test("section pages: breadcrumbs, safety banner, notes on herbs and therapies, unknown section is 404", async ({ page }) => {
  await page.goto("/treatments/ayurveda/doshas");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Doshas and Prakriti");
  await expect(page.getByTestId("breadcrumbs")).toContainText("Ayurveda Knowledge Centre");
  await expect(page.getByTestId("section-categories")).toBeVisible();
  await page.goto("/treatments/ayurveda/herbs");
  await expect(page.getByTestId("herbs-note")).toContainText("never give doses");
  await expect(page.getByTestId("herbs-note").getByRole("link")).toHaveAttribute("href", "/treatments/herbal-care");
  await page.goto("/treatments/ayurveda/therapies");
  await expect(page.getByTestId("therapies-note")).toContainText("qualified, registered practitioner");
  expect((await page.request.get("/treatments/ayurveda/not-a-section")).status()).toBe(404);
});

test("a published, reviewed Ayurveda page lists in its section and opens at /knowledge/<slug> with its reviewer", async ({ page }) => {
  const cat = await db.knowledgeCategory.findUniqueOrThrow({ where: { slug: "ay-evidence" } });
  const now = new Date();
  await db.knowledgeArticle.upsert({
    where: { slug: SLUG },
    update: {},
    create: {
      slug: SLUG, system: "AYURVEDA", categoryId: cat.id, title: "E2E Ayurveda test page", summary: "Synthetic test page for the browser tests.",
      body: "Synthetic test body.", seoTitle: "E2E Ayurveda test page", seoDescription: "Synthetic test page.", references: "", related: "", sort: 1,
      authorName: "E2E Author", status: "PUBLISHED", publishedAt: now, reviewedAt: now, reviewerName: "E2E Clinical Reviewer",
    },
  });
  await page.goto("/treatments/ayurveda/evidence");
  await page.getByTestId("section-categories").getByRole("link", { name: "E2E Ayurveda test page" }).click();
  await expect(page).toHaveURL(new RegExp(`/knowledge/${SLUG}$`));
  await expect(page.getByTestId("knowledge-article")).toContainText("E2E Clinical Reviewer");
  await expect(page.getByTestId("breadcrumbs")).toContainText("Ayurveda Knowledge Centre");
  await expect(page.getByTestId("medical-disclaimer")).toContainText("Traditional use is described as tradition");
});

test("admin: Ayurveda is a knowledge system with its eight seeded categories", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/knowledge/categories?system=AYURVEDA");
  await expect(page.getByTestId("knowledge-systems").getByRole("link", { name: "Ayurveda Knowledge Centre" })).toHaveAttribute("aria-current", "page");
  // Each category is an editable form: its name is the value of a Name box.
  const names = await page.locator("input[name=name]").evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value));
  for (const name of ["What Ayurveda is", "Doshas and Prakriti", "Ayurvedic herbs", "Research and evidence", "Safety and product quality"]) expect(names).toContain(name);
});

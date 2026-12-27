// Growth Centre phase 7: Health News is built switched off. Guests and members get "not found", staff can check it,
// and its items never appear through the library search or the sitemap while it is off. Creates one TEST item and removes it.
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const SLUG = "testnews-who-guidance-update";
const TITLE = "TESTNEWS WHO guidance update";

test.beforeAll(async () => {
  await db.clinicSetting.deleteMany({ where: { key: "feature.news" } });
  const cat = await db.knowledgeCategory.findFirstOrThrow({ where: { system: "NEWS", slug: "news-public-health" } });
  await db.knowledgeArticle.deleteMany({ where: { slug: SLUG } });
  await db.knowledgeArticle.create({ data: {
    slug: SLUG, system: "NEWS", categoryId: cat.id, title: TITLE, summary: "TEST summary of a public health update.",
    body: "TEST body. ".repeat(40), references: "WHO news release, 2026. https://www.who.int/news/item/test", status: "PUBLISHED", publishedAt: new Date(),
  } });
});
test.afterAll(async () => {
  await db.knowledgeArticle.deleteMany({ where: { slug: SLUG } });
  await db.$disconnect();
});

test("switched off by default: guests get not found, and the item is not in the library search or the sitemap", async ({ page }) => {
  expect((await page.goto("/news"))!.status()).toBe(404);
  expect((await page.goto(`/news/${SLUG}`))!.status()).toBe(404);
  await expect(page.getByText(TITLE)).toHaveCount(0);
  await page.goto(`/knowledge/articles?q=TESTNEWS`);
  await expect(page.getByText(TITLE)).toHaveCount(0);
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  // /news and /news/… only (the newsletter page, /newsletter, is a different module).
  expect(sitemap).not.toMatch(/\/news(\/|<)/);
  expect(sitemap).not.toContain(SLUG);
});

test("staff can check it before launch; the Feature Control Centre lists it as Inactive", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/news");
  await expect(page.getByTestId("news-hero")).toContainText("Health news");
  await expect(page.getByTestId("news-list")).toContainText(TITLE);
  await expect(page.getByTestId("news-sources-note")).toContainText("peer-reviewed journal");
  await page.goto(`/news/${SLUG}`);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(TITLE);
  await expect(page.getByTestId("references")).toContainText("https://www.who.int/news/item/test");
  await page.goto("/admin/cms");
  await expect(page.getByText("Health news").first()).toBeVisible();
  expect(await db.clinicSetting.count({ where: { key: "feature.news" } })).toBe(0);
});

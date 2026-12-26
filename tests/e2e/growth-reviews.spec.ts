// Growth Centre phase 3: review dates across published health content, the reviewers' reminder, reading time.
// Changes only the review dates of two existing published pages in the isolated e2e database, and puts them back.
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const saved: { article?: { id: string; reviewDue: string | null }; condition?: { id: string; reviewDue: string | null } } = {};
const iso = (days: number) => new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);

test.beforeAll(async () => {
  const a = await db.knowledgeArticle.findFirst({ where: { status: "PUBLISHED" }, select: { id: true, reviewDue: true } });
  const c = await db.healthCondition.findFirst({ where: { status: "PUBLISHED" }, select: { id: true, reviewDue: true } });
  if (a) { saved.article = a; await db.knowledgeArticle.update({ where: { id: a.id }, data: { reviewDue: iso(-10) } }); }
  if (c) { saved.condition = c; await db.healthCondition.update({ where: { id: c.id }, data: { reviewDue: iso(20) } }); }
});
test.afterAll(async () => {
  if (saved.article) await db.knowledgeArticle.update({ where: { id: saved.article.id }, data: { reviewDue: saved.article.reviewDue } });
  if (saved.condition) await db.healthCondition.update({ where: { id: saved.condition.id }, data: { reviewDue: saved.condition.reviewDue } });
  await db.$disconnect();
});

test("clinical reviewer: reminder at the top of the admin area, and the list of overdue and due-soon pages", async ({ page }) => {
  test.skip(!saved.article || !saved.condition, "needs a published article and condition in the test database");
  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER", /\/admin/);
  await page.goto("/admin");
  await expect(page.getByTestId("reviews-overdue-banner")).toContainText("past their review date");
  await page.getByTestId("reviews-overdue-banner").getByRole("link", { name: "See reviews due" }).click();
  await expect(page).toHaveURL(/\/admin\/reviews-due$/);
  const art = page.getByTestId(`review-article-${saved.article!.id}`);
  await expect(art).toContainText("10 days overdue");
  await expect(art.getByRole("link", { name: "Open editor" })).toHaveAttribute("href", `/admin/knowledge/${saved.article!.id}`);
  const cond = page.getByTestId(`review-condition-${saved.condition!.id}`);
  await expect(cond).toContainText("in 20 days");
  // Overdue pages come first.
  await expect(page.getByTestId("reviews-table").locator("tbody tr").first()).toContainText("days overdue");
  await page.goto("/admin/reviews-due?kind=condition");
  await expect(page.getByTestId(`review-article-${saved.article!.id}`)).toHaveCount(0);
  await expect(page.getByTestId(`review-condition-${saved.condition!.id}`)).toBeVisible();
});

test("staff without clinical review see no reminder; the SEO team cannot open the list", async ({ page }) => {
  await staffLogin(page, "writer@example.com", "CONTENT_WRITER", /\/admin/);
  await page.goto("/admin");
  await expect(page.getByTestId("reviews-overdue-banner")).toHaveCount(0);
  await page.context().clearCookies();
  await staffLogin(page, "seo@example.com", "SEO_MANAGER", /\/admin/);
  await page.goto("/admin/reviews-due");
  await expect(page).toHaveURL(/\/staff-login/);
});

test("reading time on every article, not only blog posts", async ({ page }) => {
  const a = await db.knowledgeArticle.findFirst({ where: { status: "PUBLISHED", system: { not: "BLOG" }, category: { active: true }, OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }] }, select: { slug: true, system: true, category: { select: { slug: true, section: true } } } });
  test.skip(!a, "needs a published non-blog article");
  const { articleHref } = await import("../../src/lib/knowledge-systems");
  await page.goto(articleHref(a!.system, a!));
  await expect(page.getByTestId("reading-time")).toContainText("min read");
});

// Sexual Health & Reproductive Wellness (owner SRS, 20 Dec 2026): the hub, topic filters, A–Z with alternative
// names, topic pages, condition pages at one canonical address (others redirect), the old Men's Health addresses
// redirecting permanently, the safety boxes, and the admin side: Sexual Health uses the editorial + clinical review
// and a page that breaks the medical template can never be approved. In this isolated e2e database the seed publishes
// every drafted page so the public pages can be tested; on staging and production they stay In review.
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const BAD_SLUG = "test-sh-incomplete-page";
test.afterAll(async () => {
  const rows = await db.knowledgeArticle.findMany({ where: { slug: BAD_SLUG }, select: { id: true } });
  for (const r of rows) await db.contentRevision.deleteMany({ where: { entityId: r.id } });
  await db.knowledgeArticle.deleteMany({ where: { slug: BAD_SLUG } });
  await db.$disconnect();
});

test("hub: hero, ten topics, red flags, confidential help, review note and disclaimer", async ({ page }) => {
  await page.goto("/sexual-health");
  await expect(page.getByTestId("sh-hero")).toContainText("Sexual Health & Reproductive Wellness");
  await expect(page.getByTestId("sh-categories").locator("a[href^='/sexual-health/']")).toHaveCount(10);
  await expect(page.getByTestId("sh-red-flags")).toContainText("An erection that lasts 4 hours or more");
  await expect(page.getByTestId("sh-confidential").getByRole("link").first()).toHaveAttribute("href", "/sexual-health/private-help");
  await expect(page.getByTestId("sh-review-note")).toBeVisible();
  await expect(page.getByTestId("medical-disclaimer")).toContainText("does not advertise or sell");
  // One canonical address, listed in the sitemap.
  await expect(page.locator("link[rel=canonical]")).toHaveCount(1);
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/sexual-health/womens-health</loc>");
  expect(sitemap).toContain("/sexual-health/mens-health/erectile-dysfunction</loc>");
});

test("search finds a page by an alternative name; filters narrow the A–Z", async ({ page }) => {
  await page.goto("/sexual-health?q=impotence");
  await expect(page.getByTestId("sh-results").getByRole("link", { name: /Erectile dysfunction/ }).first()).toBeVisible();
  await page.goto("/sexual-health?show=sti");
  const az = page.getByTestId("sh-az");
  await expect(az.getByRole("link", { name: /^Chlamydia/ }).first()).toBeVisible();
  await expect(az.getByRole("link", { name: /^Erectile dysfunction/ })).toHaveCount(0);
  await page.goto("/sexual-health?show=women");
  await expect(page.getByTestId("sh-az").getByRole("link", { name: /^Endometriosis/ }).first()).toBeVisible();
});

test("topic page, condition page and its safety boxes; other topics and old addresses redirect permanently", async ({ page }) => {
  await page.goto("/sexual-health/sti-genital-infections");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByTestId("category-articles").getByRole("link", { name: /Chlamydia/ }).first()).toBeVisible();
  await page.goto("/sexual-health/mens-health/testicular-torsion");
  await expect(page.getByTestId("knowledge-article")).toBeVisible();
  await expect(page.locator("[role=alert]").first()).toBeVisible(); // the emergency box
  await expect(page.getByTestId("references")).toBeVisible();
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", /\/sexual-health\/mens-health\/testicular-torsion$/);
  // A page listed under a second topic keeps one address.
  const other = await page.request.get("/sexual-health/reproductive-health/testicular-torsion", { maxRedirects: 0 });
  expect([301, 308]).toContain(other.status());
  expect(other.headers().location).toMatch(/\/sexual-health\/mens-health\/testicular-torsion$/);
  for (const [from, to] of [["/conditions/erectile-dysfunction", "/sexual-health/mens-health/erectile-dysfunction"], ["/health/mens-health", "/sexual-health/mens-health"], ["/mens-health/faq", "/sexual-health/faq"]]) {
    const r = await page.request.get(from, { maxRedirects: 0 });
    expect(r.status(), from).toBe(301);
    expect(r.headers().location, from).toMatch(new RegExp(`${to.replace(/\//g, "\\/")}$`));
  }
  expect((await page.request.get("/sexual-health/not-a-topic")).status()).toBe(404);
});

test("admin: Sexual Health has the editorial review, SEO fields, and an incomplete page cannot be approved", async ({ page }) => {
  const cat = await db.knowledgeCategory.findUniqueOrThrow({ where: { slug: "sh-womens-health" } });
  // Fictional TEST page that has passed editorial review but breaks the medical template (no sections, no references).
  const a = await db.knowledgeArticle.create({ data: { system: "SEXUAL_HEALTH", slug: BAD_SLUG, title: "TEST Incomplete page", summary: "TEST summary.", body: "TEST body. ".repeat(40), references: "TEST source – Example, 2026. https://example.org/test", categoryId: cat.id, status: "CLINICAL_REVIEW", authorName: "TEST writer" } });
  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER", /\/admin/);
  await page.goto(`/admin/knowledge/${a.id}`);
  await expect(page.getByTestId("sh-template-problems")).toContainText("missing sections");
  const wf = page.getByTestId("knowledge-workflow");
  await wf.getByRole("button", { name: "Approve", exact: true }).click();
  await expect(page.getByText(/does not meet the medical template yet/)).toBeVisible();
  expect((await db.knowledgeArticle.findUniqueOrThrow({ where: { id: a.id } })).status).toBe("CLINICAL_REVIEW");
  // The editor's form for a Sexual Health draft has the alternative-name, SEO and extra-topic fields.
  await db.knowledgeArticle.update({ where: { id: a.id }, data: { status: "DRAFT" } });
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  await page.goto(`/admin/knowledge/${a.id}`);
  const fields = page.getByTestId("sh-fields");
  await expect(fields.locator("input[name=aliases]")).toBeVisible();
  await expect(fields.locator("input[name=noindex]")).toBeVisible();
  await expect(fields.locator("input[name=extraCategories]")).toHaveCount(10);
  await expect(page.getByTestId("knowledge-workflow").getByRole("button", { name: "Submit for editorial review" })).toBeVisible();
  // The Sexual Health desk: queue, topics, SEO completion and the pages failing the template (the TEST page is one).
  await page.goto("/admin/sexual-health");
  await expect(page.getByTestId("sh-queue")).toBeVisible();
  await expect(page.getByTestId("sh-topics").locator("tbody tr")).toHaveCount(10);
  await expect(page.getByTestId("sh-template")).toContainText("TEST Incomplete page");
});

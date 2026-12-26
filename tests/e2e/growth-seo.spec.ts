// Growth Centre phase 2: SEO Centre. Verification codes (no tracker), the page check, the broken-link check.
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const KEYS = ["seo.verification", "seo.linkcheck"];
test.beforeAll(async () => { await db.clinicSetting.deleteMany({ where: { key: { in: KEYS } } }); });
test.afterAll(async () => {
  await db.clinicSetting.deleteMany({ where: { key: { in: KEYS } } });
  await db.$disconnect();
});

test("verification codes: unsafe codes refused; the meta tags appear on the site; no tracking script", async ({ page }) => {
  await staffLogin(page, "seo@example.com", "SEO_MANAGER", /\/admin/);
  await page.goto("/admin/seo");
  const v = page.getByTestId("seo-verification");
  await v.getByLabel("Google Search Console code").fill('abc"><script>alert(1)</script>');
  await v.getByRole("button", { name: "Save codes" }).click();
  await expect(page.getByText("The Google code may only contain")).toBeVisible();
  // The whole meta tag as Google shows it is accepted; only the code is kept.
  await v.getByLabel("Google Search Console code").fill('<meta name="google-site-verification" content="TEST-google_Code123" />');
  await v.getByLabel("Bing Webmaster Tools code").fill("TESTBING0123456789ABCDEF");
  await v.getByRole("button", { name: "Save codes" }).click();
  await expect(page.getByText("Verification codes saved.")).toBeVisible();
  await page.reload();
  await expect(v.getByLabel("Google Search Console code")).toHaveValue("TEST-google_Code123");

  const home = await page.context().newPage();
  await home.goto("/");
  await expect(home.locator('meta[name="google-site-verification"]')).toHaveAttribute("content", "TEST-google_Code123");
  await expect(home.locator('meta[name="msvalidate.01"]')).toHaveAttribute("content", "TESTBING0123456789ABCDEF");
  // No analytics or tag manager script is added by this.
  expect(await home.locator('script[src*="googletagmanager"], script[src*="google-analytics"]').count()).toBe(0);
  await home.close();
});

test("page check: the counts match the published pages; each listed page links to its editor", async ({ page }) => {
  await staffLogin(page, "seo@example.com", "SEO_MANAGER", /\/admin/);
  await page.goto("/admin/seo");
  const now = new Date();
  const [c, a, k] = await Promise.all([
    db.healthCondition.count({ where: { status: "PUBLISHED", linkTo: "", seoDescription: "" } }),
    db.knowledgeArticle.count({ where: { status: "PUBLISHED", OR: [{ publishAt: null }, { publishAt: { lte: now } }], category: { active: true }, seoDescription: "" } }),
    db.knowledgeCategory.count({ where: { active: true, system: "SEXUAL_HEALTH", seoDescription: "" } }),
  ]);
  await expect(page.getByTestId("seo-count-noDescription")).toHaveText(String(c + a + k));
  const hidden = await db.knowledgeArticle.count({ where: { status: "PUBLISHED", noindex: true, OR: [{ publishAt: null }, { publishAt: { lte: now } }], category: { active: true } } });
  await expect(page.getByTestId("seo-count-noindex")).toHaveText(String(hidden));
  if (c + a + k > 0) {
    await page.goto("/admin/seo?issue=noDescription");
    const first = page.getByTestId("seo-issues").locator("tbody tr").first();
    await expect(first).toContainText("No description");
    await expect(first.getByRole("link", { name: "Edit" })).toHaveAttribute("href", /^\/admin\/(conditions|knowledge)\//);
  }
});

test("broken-link check: runs in the background over the sitemap and reports pages, links and broken links", async ({ page }) => {
  test.setTimeout(420_000);
  await staffLogin(page, "seo@example.com", "SEO_MANAGER", /\/admin/);
  await page.goto("/admin/seo");
  await page.getByRole("button", { name: "Check links now" }).click();
  await expect(page.getByText("The link check has started.")).toBeVisible();
  await expect(page.getByTestId("seo-link-check")).toHaveAttribute("data-state", "running");
  await expect(async () => {
    await page.goto("/admin/seo");
    await expect(page.getByTestId("seo-link-check")).toHaveAttribute("data-state", "done", { timeout: 1000 });
  }).toPass({ timeout: 400_000, intervals: [5000] });
  const report = JSON.parse((await db.clinicSetting.findUnique({ where: { key: "seo.linkcheck" } }))!.value);
  expect(report.pages).toBeGreaterThan(20);
  expect(report.links).toBeGreaterThan(20);
  await expect(page.getByTestId("seo-link-result")).toContainText(`${report.pages} pages`);
  // Every reported link really is missing or failing.
  for (const b of report.broken as { status: number }[]) expect(b.status === 0 || b.status === 404 || b.status === 410 || b.status >= 500).toBe(true);
  expect(await db.auditLog.count({ where: { action: "SEO_LINK_CHECK_STARTED" } })).toBeGreaterThan(0);
});

test("only the SEO team opens the SEO Centre", async ({ page }) => {
  await staffLogin(page, "writer@example.com", "CONTENT_WRITER", /\/admin/);
  await page.goto("/admin/seo");
  await expect(page).toHaveURL(/\/staff-login/);
});

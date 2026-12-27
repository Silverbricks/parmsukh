// Browser tests for Natural Wellness on the shared knowledge engine: hub, 12 CMS categories, articles with evidence
// labels, tools, FAQs, separation from the Homoeopathy centre, admin system switcher, Hindi, sitemap. e2e database only.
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

test("hub: twelve categories from the CMS, safety, evidence key, tools and the other systems", async ({ page }) => {
  await page.goto("/treatments/natural-wellness");
  await expect(page.getByRole("heading", { level: 1, name: "Natural Wellness" })).toBeVisible();
  await expect(page.getByTestId("wellness-categories").locator("article")).toHaveCount(12);
  await expect(page.getByTestId("safety-banner")).toContainText("local emergency number");
  await expect(page.getByTestId("evidence-key")).toContainText("Traditional practice");
  await expect(page.getByTestId("other-systems").getByRole("link", { name: "Homoeopathy Knowledge Centre" })).toBeVisible();
  await expect(page.getByTestId("medical-disclaimer")).toBeVisible();
  await expect(page.getByTestId("breadcrumbs")).toContainText("Library");
});

test("/treatments/natural-wellness is the Natural Wellness hub; a category hidden in the CMS disappears", async ({ page }) => {
  await page.goto("/treatments/natural-wellness");
  await expect(page).toHaveURL(/\/treatments\/natural-wellness$/);
  await page.goto("/treatments/natural-wellness?q=sleep");
  await expect(page).toHaveURL(/\/treatments\/natural-wellness\?q=sleep/);
  await expect(page.getByTestId("wellness-results").getByRole("link", { name: /sleep/i }).first()).toBeVisible();

  const cat = await db.knowledgeCategory.update({ where: { slug: "environmental-wellness" }, data: { active: false } });
  try {
    await page.goto("/treatments/natural-wellness");
    await expect(page.getByTestId("wellness-categories").locator("article")).toHaveCount(11);
    expect((await page.request.get("/treatments/natural-wellness/category/environmental-wellness")).status()).toBe(404);
  } finally {
    await db.knowledgeCategory.update({ where: { id: cat.id }, data: { active: true } });
  }
});

test("article: evidence labels per claim, Wellness breadcrumbs and JSON-LD, kept apart from Homoeopathy", async ({ page }) => {
  await page.goto("/knowledge/healthy-sleep-habits");
  await expect(page.getByTestId("knowledge-article")).toBeVisible();
  await expect(page.locator("[data-evidence]").first()).toBeVisible();
  await expect(page.getByTestId("breadcrumbs")).toContainText("Natural Wellness");
  await expect(page.getByTestId("references").locator("li").first()).toContainText("https://");
  await expect(page.getByTestId("other-systems")).toBeVisible();
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.some((x) => x.includes("/knowledge/healthy-sleep-habits"))).toBeTruthy();
  // One address per article: a Homoeopathy article keeps its own breadcrumbs.
  await page.goto("/knowledge/about-homoeopathy");
  await expect(page.getByTestId("breadcrumbs")).not.toContainText("Natural Wellness");
  await page.goto("/knowledge/homoeopathy");
  await expect(page.getByTestId("topic-cards").locator("article")).toHaveCount(6);
});

test("category page lists its articles; unknown categories are 404", async ({ page }) => {
  await page.goto("/treatments/natural-wellness/category/sleep-and-rest");
  await expect(page.getByRole("heading", { level: 1, name: "Sleep and rest" })).toBeVisible();
  await expect(page.getByTestId("category-articles").getByRole("link", { name: /sleep/i }).first()).toBeVisible();
  expect((await page.request.get("/treatments/natural-wellness/category/nope")).status()).toBe(404);
});

test("tools: breathing guide runs; checklist ticks stay in this browser only", async ({ page }) => {
  const posts: { url: string; body: string }[] = [];
  page.on("request", (r) => { if (r.method() === "POST") posts.push({ url: r.url(), body: r.postData() ?? "" }); });
  await page.goto("/treatments/natural-wellness/tools");
  await page.getByTestId("breathing-guide").getByRole("button", { name: "Start" }).click();
  await expect(page.getByTestId("breathing-phase")).toHaveText("Breathe in");
  await page.getByTestId("breathing-guide").getByRole("button", { name: "Stop" }).click();
  await page.locator('[data-habit="water"]').check();
  await page.locator('[data-habit="sleep"]').check();
  await expect(page.getByTestId("checklist-count")).toHaveText("Today: 2 of 8");
  await page.reload();
  await expect(page.getByTestId("checklist-count")).toHaveText("Today: 2 of 8");
  await page.getByRole("button", { name: "Clear my ticks" }).click();
  await expect(page.getByTestId("checklist-count")).toHaveText("Today: 0 of 8");
  // Nothing about the ticks is sent. The only request allowed is the first-party visit count (Growth Centre phase 6),
  // and it carries the page address and nothing else.
  expect(posts.filter((x) => !x.url.endsWith("/api/visit"))).toEqual([]);
  for (const x of posts) expect(x.body).toBe("/treatments/natural-wellness/tools");
});

test("FAQs page and the Ask link pre-select the Natural wellness topic", async ({ page }) => {
  await page.goto("/treatments/natural-wellness/faq");
  await expect(page.getByRole("heading", { level: 1, name: "Common questions" })).toBeVisible();
  const n = await db.knowledgeFaq.count({ where: { system: "WELLNESS", status: "PUBLISHED" } });
  expect(n).toBeGreaterThan(0);
  await expect(page.getByTestId("faq-count")).toContainText(`${n} of ${n}`);
  await page.getByRole("link", { name: "Ask a question" }).click();
  await expect(page).toHaveURL(/topic=WELLNESS/);
  await expect(page.locator("select[name=topic]")).toHaveValue("WELLNESS");
});

test("admin: system switcher keeps Wellness categories and articles apart", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/knowledge/categories?system=WELLNESS");
  await expect(page.locator("input[name=name]")).toHaveCount(13); // 12 categories + the new-category form
  await page.goto("/admin/knowledge?system=WELLNESS");
  await expect(page.getByTestId("knowledge-articles")).toContainText("/knowledge/healthy-sleep-habits");
  await expect(page.getByTestId("knowledge-articles")).not.toContainText("/knowledge/about-homoeopathy");
  await page.goto("/admin/knowledge/new?system=WELLNESS");
  const options = await page.locator("select[name=categoryId] option").allTextContents();
  expect(options).toContain("Sleep and rest");
  expect(options).not.toContain("Safety first");
  await page.fill("input[name=title]", "Taking short movement breaks");
  await page.fill("input[name=slug]", "short-movement-breaks");
  await page.selectOption("select[name=categoryId]", { label: "Physical activity and movement" });
  await page.fill("textarea[name=summary]", "Why standing up and moving every half hour helps.");
  await page.fill("textarea[name=body]", `## Why it matters\n\n${"Long periods of sitting are linked with poorer health. ".repeat(8)}\n\n[evidence:moderate] Breaking up sitting time is linked with better blood sugar control.`);
  await page.fill("textarea[name=references]", "WHO guidelines on physical activity and sedentary behaviour – World Health Organization, 2020. https://www.who.int/publications/i/item/9789240015128");
  await page.getByRole("button", { name: "Create draft" }).click();
  await expect(page).toHaveURL(/\/admin\/knowledge\/c/);
  await expect(page.getByText("/knowledge/short-movement-breaks").first()).toBeVisible();
  const a = await db.knowledgeArticle.findUnique({ where: { slug: "short-movement-breaks" } });
  expect(a?.system).toBe("WELLNESS");
  expect(a?.status).toBe("DRAFT");
  expect((await page.request.get("/knowledge/short-movement-breaks")).status()).toBe(404);
});

test("Hindi hub and category names; sitemap lists Wellness pages", async ({ page }) => {
  await page.context().clearCookies();
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/hi/library/natural-wellness");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("प्राकृतिक स्वास्थ्य");
  await expect(page.getByTestId("wellness-categories")).toContainText("नींद और आराम");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  const xml = await (await page.request.get("/sitemap.xml")).text();
  expect(xml).toContain("/knowledge/healthy-sleep-habits");
  expect(xml).toContain("/treatments/natural-wellness/category/nutrition");
});

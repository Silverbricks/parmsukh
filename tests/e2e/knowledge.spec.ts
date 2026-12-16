// Browser tests for the Homoeopathy Knowledge Centre: hub, search, articles, FAQs, tools, Ask PARMSUKH,
// the two-person review of articles, enquiry admin and Hindi/Punjabi rendering. Isolated e2e database only.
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

test("hub: hero, guiding message, topic cards, safety, FAQ teaser and disclaimer", async ({ page }) => {
  await page.goto("/knowledge/homoeopathy");
  await expect(page.getByRole("heading", { level: 1, name: "Understand Homoeopathy" })).toBeVisible();
  await expect(page.getByText("Knowledge Before Treatment. Safety Before Everything.")).toBeVisible();
  await expect(page.getByTestId("topic-cards").locator("article")).toHaveCount(6);
  await expect(page.getByTestId("safety-banner")).toContainText("local emergency number");
  await expect(page.getByTestId("medical-disclaimer")).toContainText("Its effectiveness for treating diseases has not been established by reliable scientific evidence.");
  await expect(page.getByRole("link", { name: "Find Medical Help" })).toBeVisible();
});

test("search finds articles and FAQs, and says so when nothing matches", async ({ page }) => {
  await page.goto("/knowledge/homoeopathy");
  await page.fill("#kc-q", "pregnancy");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/q=pregnancy/);
  await expect(page.getByTestId("knowledge-results").getByRole("link", { name: /pregnan/i }).first()).toBeVisible();
  await page.goto("/knowledge/homoeopathy?q=zzzxqq");
  await expect(page.getByTestId("knowledge-results")).toContainText("Nothing matched");
});

test("article: breadcrumbs, meta, on-this-page, diagram, potency tool, references, related, print and JSON-LD", async ({ page }) => {
  await page.goto("/knowledge/potencies-explained");
  await expect(page.getByTestId("breadcrumbs")).toContainText("Knowledge Centre");
  await expect(page.getByTestId("article-meta")).toContainText("Medically reviewed by");
  await expect(page.getByTestId("diagram-dilution")).toBeVisible();
  await expect(page.getByTestId("references").locator("li").first()).toBeVisible();
  await expect(page.getByTestId("related").locator("a").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Print this article" })).toBeVisible();
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.some((x) => x.includes('"MedicalWebPage"'))).toBeTruthy();
  expect(ld.some((x) => x.includes('"BreadcrumbList"'))).toBeTruthy();
  const tool = page.getByTestId("potency-tool");
  await tool.locator("input[name=potency]").fill("30C");
  await tool.getByRole("button", { name: "Explain" }).click();
  await expect(tool.getByTestId("potency-result")).toContainText("10 to the power of 60");
  await expect(tool.getByTestId("potency-result")).toContainText("not a dose");
  await page.goto("/knowledge/history-of-homoeopathy");
  await expect(page.getByTestId("timeline").locator("li").first()).toBeVisible();
});

test("Find Medical Help shows the emergency number for the chosen country", async ({ page }) => {
  await page.goto("/knowledge/when-to-contact-a-doctor");
  const help = page.getByTestId("find-help").first();
  await expect(help).toContainText("local emergency number");
  await help.getByRole("button", { name: "Find Medical Help" }).click();
  await help.locator("select[name=country]").selectOption("AU");
  await expect(help).toContainText("000");
  await expect(help.getByRole("link", { name: "healthdirect Australia" })).toHaveAttribute("href", "https://www.healthdirect.gov.au/");
});

test("FAQs: 25 questions, live search, expandable answers and FAQPage data", async ({ page }) => {
  await page.goto("/knowledge/homoeopathy/faq");
  await expect(page.getByTestId("faq-count")).toContainText("25 of 25");
  await page.fill("#faq-q", "vaccin");
  await expect(page.getByTestId("faq-list").locator("details")).not.toHaveCount(25);
  await expect(page.getByTestId("faq-list").locator("summary").first()).toContainText(/vaccin/i);
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.some((x) => x.includes('"FAQPage"'))).toBeTruthy();
});

test("label tool explains fields, flags expiry and lactose, and never gives a dose", async ({ page }) => {
  await page.goto("/knowledge/medicine-label-guide");
  const tool = page.getByTestId("label-tool");
  await tool.locator("input[name=potency]").fill("6C");
  await tool.locator("input[name=expiry]").fill("01/2020");
  await tool.locator("input[name=other]").fill("Lactose");
  await tool.locator("textarea[name=directions]").fill("Take 4 pills");
  await tool.getByRole("button", { name: "Explain my label" }).click();
  const out = tool.getByTestId("label-result");
  await expect(out).toContainText("Do not use the product");
  await expect(out).toContainText("lactose");
  await expect(out).toContainText("We do not recommend doses");
});

test("Ask PARMSUKH: emergency warning first, honeypot, then the exact confirmation", async ({ page }) => {
  await page.goto("/knowledge/homoeopathy/ask");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Have a Question About Homoeopathy?");
  await expect(page.getByTestId("not-emergency")).toContainText("local emergency number");
  const fill = async (msg: string) => {
    await page.fill("input[name=name]", "Asha Test");
    await page.fill("input[name=email]", "asha.kc@example.com");
    await page.selectOption("select[name=topic]", "POTENCY");
    await page.fill("textarea[name=message]", msg);
    await page.check("input[name=consent]");
  };
  await fill("I have crushing chest pain right now, what remedy?");
  await page.getByRole("button", { name: "Send My Question" }).click();
  await expect(page.getByTestId("emergency-warning")).toContainText("local emergency number");
  expect(await db.enquiry.count({ where: { email: "asha.kc@example.com" } })).toBe(0);

  await page.goto("/knowledge/homoeopathy/ask");
  await fill("What does 30C on my medicine label mean?");
  await page.selectOption("select[name=country]", "AU");
  await page.fill("input[name=mobile]", "+61 412 345 678");
  await page.selectOption("select[name=language]", "pa");
  await page.fill("input[name=medicineName]", "Arnica Montana 30C");
  // A small valid PNG as the label photo.
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  await page.setInputFiles("input[name=labelPhoto]", { name: "label.png", mimeType: "image/png", buffer: png });
  await page.getByRole("button", { name: "Send My Question" }).click();
  await expect(page.getByTestId("enquiry-done")).toContainText("Thank you for contacting Parmsukh. Your enquiry has been received. Our team will review your question and respond using your selected contact details.");
  const e = await db.enquiry.findFirstOrThrow({ where: { email: "asha.kc@example.com" } });
  expect(e).toMatchObject({ source: "knowledge", country: "AU", language: "pa", medicineName: "Arnica Montana 30C", topic: "POTENCY" });
  expect(e.labelFile).toMatch(/\.png$/);
});

test("staff see Knowledge Centre enquiries, open the label photo and export CSV; guests cannot", async ({ page }) => {
  const e = await db.enquiry.findFirstOrThrow({ where: { email: "asha.kc@example.com" } });
  expect((await page.request.get(`/api/admin/enquiries/${e.id}/label`)).status()).toBe(403);
  expect((await page.request.get("/api/admin/enquiries/export")).status()).toBe(403);
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/enquiries?source=knowledge");
  const card = page.getByTestId(`enquiry-${e.ref}`);
  await expect(card).toContainText("Arnica Montana 30C");
  const photo = await page.request.get(`/api/admin/enquiries/${e.id}/label`);
  expect(photo.status()).toBe(200);
  expect(photo.headers()["content-type"]).toBe("image/png");
  const csv = await page.request.get("/api/admin/enquiries/export?source=knowledge");
  expect(csv.status()).toBe(200);
  expect(await csv.text()).toContain(e.ref);
});

test("two-person review: an author cannot publish their own article; a reviewer can, and it goes live", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/knowledge/new");
  await page.fill("input[name=title]", "Storing your medicines");
  await page.fill("input[name=slug]", "storing-your-medicines");
  await page.fill("textarea[name=summary]", "Simple ways to keep medicines safe at home.");
  await page.fill("textarea[name=body]", `## Keep them cool and dry\n\n${"Store medicines away from heat, light and children. ".repeat(12)}\n\n!> Keep all medicines out of reach of children.`);
  await page.fill("textarea[name=references]", "Medicines safety – healthdirect, 2024. https://www.healthdirect.gov.au/medicines");
  await page.getByRole("button", { name: "Create draft" }).click();
  await expect(page).toHaveURL(/\/admin\/knowledge\/c/);
  const wf = page.getByTestId("knowledge-workflow");
  await wf.getByRole("button", { name: "Submit for review" }).click();
  await expect(wf).toContainText("Under review");
  await expect(wf.getByRole("button", { name: "Approve", exact: true })).toHaveCount(0);
  await expect(wf).toContainText("another reviewer must approve");
  expect((await page.request.get("/knowledge/storing-your-medicines")).status()).toBe(404);

  const url = page.url();
  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER");
  await page.goto(url);
  await page.getByTestId("knowledge-workflow").getByRole("button", { name: "Approve", exact: true }).click();
  await expect(page.getByTestId("knowledge-workflow")).toContainText("Approved");
  await page.getByTestId("knowledge-workflow").getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByTestId("knowledge-workflow")).toContainText("Published");
  await page.goto("/knowledge/storing-your-medicines");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Storing your medicines");
  await expect(page.getByTestId("article-meta")).toContainText("Content Reviewer");
  // Count only this article's entries: other tests also submit and approve articles in the same database.
  const art = await db.knowledgeArticle.findUniqueOrThrow({ where: { slug: "storing-your-medicines" } });
  const audit = await db.auditLog.count({ where: { entityId: art.id, action: { in: ["KNOWLEDGE_ARTICLE_SUBMIT", "KNOWLEDGE_ARTICLE_APPROVE"] } } });
  expect(audit).toBe(2);
});

test("an article with a cure promise cannot be submitted", async ({ page }) => {
  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER");
  await page.goto("/admin/knowledge/new");
  await page.fill("input[name=title]", "Miracle remedy");
  await page.fill("input[name=slug]", "miracle-remedy");
  await page.fill("textarea[name=summary]", "Guaranteed cure for every disease.");
  await page.fill("textarea[name=body]", "## Text\n\n" + "Some text here. ".repeat(40));
  await page.fill("textarea[name=references]", "Source – Org, 2024. https://example.org/");
  await page.getByRole("button", { name: "Create draft" }).click();
  await expect(page).toHaveURL(/\/admin\/knowledge\/c/);
  await page.getByTestId("knowledge-workflow").getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByTestId("knowledge-workflow")).toContainText("Remove cure or guarantee claims");
});

test("Hindi and Punjabi: approved translations render, mobile layout does not overflow", async ({ page }) => {
  await page.context().clearCookies();
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/hi/knowledge/about-homoeopathy");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("होम्योपैथी");
  await expect(page.getByTestId("english-only")).toHaveCount(0);
  await expect(page.getByTestId("medical-disclaimer")).toContainText(/[ऀ-ॿ]/);
  await page.goto("/pa/knowledge/homoeopathy/faq");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/[਀-੿]/);
  await expect(page.getByTestId("faq-count")).toContainText("25");
  for (const p of ["/knowledge/homoeopathy", "/pa/knowledge/potencies-explained", "/hi/knowledge/homoeopathy/ask", "/treatments/homoeopathy"]) {
    await page.goto(p);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), p).toBeLessThanOrEqual(0);
  }
});

test("sitemap lists the Knowledge Centre; /homoeopathy links into it", async ({ page }) => {
  const xml = await (await page.request.get("/sitemap.xml")).text();
  expect(xml).toContain("/knowledge/about-homoeopathy");
  expect(xml).toContain("/knowledge/homoeopathy/faq");
  await page.goto("/treatments/homoeopathy");
  await expect(page.getByTestId("knowledge-teaser")).toBeVisible();
  await page.getByTestId("knowledge-teaser").getByRole("link", { name: /What is Homoeopathy|About/i }).first().click();
  await expect(page).toHaveURL(/\/knowledge\//);
});

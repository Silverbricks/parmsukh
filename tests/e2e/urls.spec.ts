// Browser tests for the URL standardisation: old addresses answer with one permanent 301 to the new one (query and
// language prefix kept), new addresses answer 200 with a single canonical tag, and the Super Admin can test, add and
// switch off redirects. Changing a published item's address leaves a 301 behind and is recorded in the history.
import { expect, test, type Page } from "@playwright/test";
import { submitStaffLogin } from "./staff";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(() => db.$disconnect());

async function staffLogin(page: Page, email: string, role: string, landing = /\/admin/) {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", `${role.toLowerCase()} test passphrase`);
  await submitStaffLogin(page, email, landing);
}

const OLD_TO_NEW: [string, string][] = [
  ["/knowledge-centre", "/knowledge/homoeopathy"],
  ["/knowledge-centre/potencies-explained", "/knowledge/potencies-explained"],
  ["/knowledge-centre/faqs", "/knowledge/homoeopathy/faq"],
  ["/library/natural-wellness/healthy-sleep-habits", "/knowledge/healthy-sleep-habits"],
  ["/lifestyle-guidance/nutrition/dietary-fibre", "/knowledge/dietary-fibre"],
  ["/lifestyle-guidance/nutrition", "/wellness/nutrition"],
  ["/physiotherapy/exercises/pelvic-tilt", "/knowledge/exercises/pelvic-tilt"],
  ["/mens-health", "/sexual-health/mens-health"],
  ["/mens-health/balanitis", "/sexual-health/mens-health/balanitis"],
  ["/mens-health/categories/mh-genital", "/sexual-health/mens-health"],
  ["/health/mens-health", "/sexual-health/mens-health"],
  ["/health/mens-health/faq", "/sexual-health/faq"],
  ["/conditions/balanitis", "/sexual-health/mens-health/balanitis"],
  ["/store", "/shop"],
  ["/equipment?category=walking-sticks", "/shop/walking-aids"],
  ["/faqs", "/help/faqs"],
  ["/privacy-centre", "/privacy"],
  ["/book?doctor=DOC-PHY", "/appointments/book?doctor=DOC-PHY"],
  ["/physiotherapy?q=sciatica", "/treatments/physiotherapy?q=sciatica"],
];

test("old addresses answer with a single permanent 301 to the new address", async ({ request }) => {
  for (const [from, to] of OLD_TO_NEW) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status(), from).toBe(301);
    const loc = new URL(res.headers()["location"], "http://x").pathname + new URL(res.headers()["location"], "http://x").search;
    expect(loc, from).toBe(to);
    const next = await request.get(loc, { maxRedirects: 0 });
    expect(next.status(), `${from} -> ${to} lands without a second hop`).toBe(200);
  }
});

test("the language prefix survives the redirect", async ({ request }) => {
  for (const [from, to] of [["/hi/knowledge-centre/about-homoeopathy", "/hi/knowledge/about-homoeopathy"], ["/pa/lifestyle-guidance", "/pa/wellness"]]) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status(), from).toBe(301);
    expect(new URL(res.headers()["location"], "http://x").pathname).toBe(to);
  }
});

test("new pages carry exactly one canonical link, pointing at themselves", async ({ page }) => {
  for (const url of ["/knowledge/potencies-explained", "/wellness", "/sexual-health", "/treatments/physiotherapy", "/shop"]) {
    await page.goto(url);
    const canon = page.locator("link[rel=canonical]");
    await expect(canon, url).toHaveCount(1);
    expect(new URL((await canon.getAttribute("href"))!).pathname, url).toBe(url);
  }
});

test("the members' area moved to /account and still needs a sign-in", async ({ request }) => {
  const old = await request.get("/dashboard/profile", { maxRedirects: 0 });
  expect(old.status()).toBe(301);
  expect(new URL(old.headers()["location"], "http://x").pathname).toBe("/account/profile");
  const res = await request.get("/account", { maxRedirects: 0 });
  expect([302, 303, 307]).toContain(res.status());
  expect(res.headers()["location"]).toContain("/login");
});

test("only the Super Admin can manage redirects", async ({ page }) => {
  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER");
  const res = await page.goto("/admin/redirects");
  expect(res?.status() === 403 || res?.status() === 404 || !page.url().endsWith("/admin/redirects")).toBeTruthy();
});

test("Super Admin: tester, manual redirect and switching it off", async ({ page, request }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/redirects?test=/knowledge-centre/potencies-explained");
  await expect(page.getByTestId("redirect-test-result")).toContainText("/knowledge/potencies-explained");

  await page.fill("input[name=fromPath]", "/old-campaign-page");
  await page.fill("input[name=toPath]", "/knowledge/potencies-explained");
  await page.locator("form:has(input[name=fromPath])").first().locator("button[type=submit]").click();
  await expect(page.getByText("Redirect saved.")).toBeVisible();
  const r = await request.get("/old-campaign-page", { maxRedirects: 0 });
  expect(r.status()).toBe(301);

  // A redirect may not take over a live page, and may not point at itself.
  await page.goto("/admin/redirects");
  await page.fill("input[name=fromPath]", "/wellness");
  await page.fill("input[name=toPath]", "/knowledge/potencies-explained");
  await page.locator("form:has(input[name=fromPath])").first().locator("button[type=submit]").click();
  await expect(page.locator("[role=alert], .text-red-700").first()).toBeVisible();

  const row = await db.urlRedirect.findUniqueOrThrow({ where: { fromPath: "/old-campaign-page" } });
  await page.goto("/admin/redirects?q=old-campaign");
  await page.getByTestId("redirect-list").locator(`form:has(input[name=id][value='${row.id}'])`).first().locator("button[type=submit]").click();
  await expect.poll(async () => (await db.urlRedirect.findUniqueOrThrow({ where: { id: row.id } })).active).toBe(false);
  // The redirect cache lives up to 30 seconds in other processes; this server clears it on save, so the old address
  // stops redirecting within a few seconds (the database update can be seen slightly before the save finishes).
  await expect.poll(async () => (await request.get("/old-campaign-page", { maxRedirects: 0 })).status(), { timeout: 5_000 }).toBe(404);
  expect(await db.urlRedirect.count({ where: { id: row.id } })).toBe(1); // switched off, never deleted
});

test("changing a published article's address leaves a 301 and a history entry", async ({ page, request }) => {
  const cat = await db.knowledgeCategory.findFirstOrThrow({ where: { system: "HOMOEOPATHY" } });
  const a = await db.knowledgeArticle.create({ data: { slug: "url-move-test", system: "HOMOEOPATHY", categoryId: cat.id, title: "Address move test", summary: "A test article.", body: "Body text.", status: "PUBLISHED", publishedAt: new Date() } });
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto(`/admin/knowledge/${a.id}`);
  const editor = page.getByTestId("address-editor");
  await editor.locator("summary").click();
  await editor.locator("input[name=slug]").fill("url-move-test-renamed");
  await editor.locator("button[type=submit]").click();
  await expect(editor).toContainText("/knowledge/url-move-test-renamed");

  const res = await request.get("/knowledge/url-move-test", { maxRedirects: 0 });
  expect(res.status()).toBe(301);
  expect(new URL(res.headers()["location"], "http://x").pathname).toBe("/knowledge/url-move-test-renamed");
  expect((await request.get("/knowledge/url-move-test-renamed")).status()).toBe(200);
  expect(await db.urlChange.count({ where: { entityId: a.id, oldPath: "/knowledge/url-move-test" } })).toBe(1);

  // A slug already used by another article, entry or condition is refused.
  await page.goto(`/admin/knowledge/${a.id}`);
  await page.getByTestId("address-editor").locator("summary").click();
  await page.getByTestId("address-editor").locator("input[name=slug]").fill("potencies-explained");
  await page.getByTestId("address-editor").locator("button[type=submit]").click();
  expect((await db.knowledgeArticle.findUniqueOrThrow({ where: { id: a.id } })).slug).toBe("url-move-test-renamed");
});

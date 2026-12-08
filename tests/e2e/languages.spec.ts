// Browser tests for English / Hindi / Punjabi (SRS Multilingual LANG-001..015). Isolated e2e database only.
import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const MAIL_DIR = path.resolve("tmp-e2e/mail");
test.describe.configure({ mode: "serial" });
test.afterAll(() => db.$disconnect());

const DEVANAGARI = /[ऀ-ॿ]/;
const GURMUKHI = /[਀-੿]/;

async function chooseLanguage(page: Page, native: string) {
  await page.getByTestId("language-menu").getByRole("button").click();
  await page.getByTestId("language-menu").getByRole("menuitemradio", { name: new RegExp(native) }).click();
}
async function staffLogin(page: Page, email: string, role: string) {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", `${role.toLowerCase()} test passphrase`);
  await page.click("button[type=submit]");
  await expect(page).toHaveURL(/\/admin/);
}

test.describe("choosing a language", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("English is the default; the header selector switches to Hindi and the choice survives a reload", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByTestId("main-nav")).toContainText("Health Hub");
    await chooseLanguage(page, "हिन्दी");
    await expect(page.locator("html")).toHaveAttribute("lang", "hi");
    await expect(page.getByTestId("main-nav")).toContainText("हेल्थ हब");
    await expect(page.locator("header").getByRole("link", { name: "अपॉइंटमेंट बुक करें" })).toBeVisible();
    await page.reload();
    await expect(page.getByTestId("main-nav")).toContainText("हेल्थ हब");
    expect((await page.context().cookies()).find((c) => c.name === "ps_lang")?.value).toBe("hi");
  });

  test("Punjabi uses Gurmukhi; the footer selector works too; back to English", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("footer-language-menu").getByRole("button").click();
    await page.getByTestId("footer-language-menu").getByRole("menuitemradio", { name: /ਪੰਜਾਬੀ/ }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "pa");
    expect(await page.locator("header").innerText()).toMatch(GURMUKHI);
    await chooseLanguage(page, "English");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("Hindi and Punjabi fonts are loaded and letter spacing is switched off", async ({ page }) => {
    await page.goto("/hi");
    const href = await page.locator("link[rel=stylesheet][href*='fonts.googleapis']").getAttribute("href");
    expect(href).toContain("Noto+Sans+Devanagari");
    expect(href).toContain("Noto+Sans+Gurmukhi");
    const spacing = await page.locator("header [data-testid=privacy-strip]").evaluate((e) => getComputedStyle(e).letterSpacing);
    expect(["normal", "0px"]).toContain(spacing);
  });
});

test.describe("language addresses and search engines", () => {
  test("/hi and /pa addresses serve the same page in that language with canonical and hreflang links", async ({ page, context }) => {
    await context.clearCookies();
    const res = await page.goto("/pa/conditions");
    expect(res?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", "pa");
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", /\/pa\/conditions$/);
    for (const [l, p] of [["en", "/conditions"], ["hi", "/hi/conditions"], ["pa", "/pa/conditions"], ["x-default", "/conditions"]])
      await expect(page.locator(`link[rel=alternate][hreflang="${l}"]`)).toHaveAttribute("href", new RegExp(`${p.replace(/\//g, "\\/")}$`));
    await expect(page.getByTestId("condition-list")).toContainText("Indigestion and acidity"); // content stays as written
  });
  test("database content shows an English-only note in other languages", async ({ page }) => {
    await page.goto("/hi/conditions/poor-sleep");
    await expect(page.getByTestId("english-only")).toBeVisible();
    await page.goto("/conditions/poor-sleep");
    await page.context().clearCookies();
    await page.goto("/conditions/poor-sleep");
    await expect(page.getByTestId("english-only")).toHaveCount(0);
  });
  test("the sitemap lists every language version", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).toMatch(/hreflang="hi"[^>]*\/hi\/conditions/);
    expect(xml).toMatch(/hreflang="pa"[^>]*\/pa\/conditions/);
  });
  test("protected areas stay protected under a language prefix", async ({ page, context }) => {
    await context.clearCookies();
    await page.goto("/hi/dashboard");
    await expect(page).toHaveURL(/\/login/);
    await page.goto("/pa/admin");
    await expect(page).toHaveURL(/\/staff-login/);
  });
});

test.describe("first visit suggestion", () => {
  test.use({ locale: "hi-IN" });
  test("a Hindi browser is offered Hindi, never switched automatically; 'keep' remembers the choice", async ({ page, context }) => {
    await context.clearCookies();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    const banner = page.getByTestId("language-suggestion");
    await expect(banner).toBeVisible();
    await banner.getByRole("button", { name: /Keep English/ }).click();
    await expect(banner).toBeHidden();
    await page.reload();
    await expect(page.getByTestId("language-suggestion")).toHaveCount(0);
    await context.clearCookies();
    await page.goto("/");
    await page.getByTestId("language-suggestion").getByRole("button", { name: "हिन्दी" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "hi");
  });
});

test.describe("preference follows the account", () => {
  test("a patient's choice is saved to the profile and restored on another device after logout and login", async ({ page, browser }) => {
    await page.context().clearCookies();
    await page.goto("/login");
    await page.fill("input[name=email]", "booker@example.com");
    await page.fill("input[name=password]", "booking patient passphrase");
    await page.click("button[type=submit]");
    await expect(page).toHaveURL(/\/dashboard/);
    await page.goto("/dashboard/profile");
    await page.getByTestId("profile-language-choices").getByRole("button", { name: /ਪੰਜਾਬੀ/ }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "pa");
    expect((await db.user.findUniqueOrThrow({ where: { email: "booker@example.com" } })).locale).toBe("pa");

    const other = await browser.newContext(); // a different device: no cookies
    const p2 = await other.newPage();
    await p2.goto("/login");
    await expect(p2.locator("html")).toHaveAttribute("lang", "en");
    await p2.fill("input[name=email]", "booker@example.com");
    await p2.fill("input[name=password]", "booking patient passphrase");
    await p2.click("button[type=submit]");
    await expect(p2).toHaveURL(/\/dashboard/);
    await expect(p2.locator("html")).toHaveAttribute("lang", "pa");
    await other.close();
    await db.user.update({ where: { email: "booker@example.com" }, data: { locale: "en" } });
  });

  test("a new patient registering in Hindi gets the verification email in Hindi", async ({ page }) => {
    await page.context().clearCookies();
    await page.goto("/hi/register");
    await expect(page.locator("html")).toHaveAttribute("lang", "hi");
    await page.fill("input[name=firstName]", "Hindi");
    await page.fill("input[name=lastName]", "Tester");
    await page.fill("input[name=dob]", "1990-05-20");
    await page.fill("input[name=mobile]", "9822200077");
    await page.fill("input[name=email]", "hindi.tester@example.com");
    await page.fill("input[name=password]", "hindi tester passphrase");
    await page.fill("input[name=confirmPassword]", "hindi tester passphrase");
    await page.check("input[name=consent_PRIVACY_POLICY]");
    await page.check("input[name=consent_HEALTH_DATA]");
    await page.locator("form:has(input[name=confirmPassword]) button[type=submit]").click();
    await expect.poll(() => fs.readdirSync(MAIL_DIR).map((f) => JSON.parse(fs.readFileSync(path.join(MAIL_DIR, f), "utf8")))
      .some((m) => m.to.includes("hindi.tester@example.com") && DEVANAGARI.test(m.subject) && DEVANAGARI.test(m.text))).toBe(true);
    expect((await db.user.findUniqueOrThrow({ where: { email: "hindi.tester@example.com" } })).locale).toBe("hi");
  });
});

test.describe("admin: languages and translations", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("a translation edit is a draft until a different person approves it; then it is live", async ({ page }) => {
    await staffLogin(page, "super@example.com", "SUPER_ADMIN");
    await page.goto("/admin/translations?locale=hi&filter=all&q=nav.section.home");
    const row = page.getByTestId("tr-nav.section.home");
    await row.locator("summary").click();
    await row.locator("textarea[name=value]").fill("मुखपृष्ठ");
    await row.getByRole("button", { name: /Save draft/ }).click();
    await expect(row).toContainText("another person");
    await expect(row.getByRole("button", { name: /Approve and publish/ })).toHaveCount(0);
    const guest = await page.context().browser()!.newContext();
    const g = await guest.newPage();
    await g.goto("/hi");
    await expect(g.getByTestId("main-nav")).toContainText("होम");
    await expect(g.getByTestId("main-nav")).not.toContainText("मुखपृष्ठ");

    await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER");
    await page.goto("/admin/translations?locale=hi&filter=drafts");
    await page.getByTestId("tr-nav.section.home").getByRole("button", { name: /Approve and publish/ }).click();
    await expect(page.getByTestId("tr-nav.section.home")).toHaveCount(0); // no longer a draft
    await page.goto("/admin/translations?locale=hi&filter=all&q=nav.section.home");
    await expect(page.getByTestId("tr-nav.section.home").getByTestId("current")).toHaveText("मुखपृष्ठ");
    await g.goto("/hi");
    await expect(g.getByTestId("main-nav")).toContainText("मुखपृष्ठ");
    await guest.close();
    expect(await db.translationHistory.count({ where: { key: "nav.section.home", action: { in: ["DRAFT", "APPROVE"] } } })).toBe(2);
    expect(await db.auditLog.count({ where: { action: "TRANSLATION_PUBLISH" } })).toBeGreaterThan(0);
  });

  test("a draft that breaks a placeholder is refused", async ({ page }) => {
    await staffLogin(page, "super@example.com", "SUPER_ADMIN");
    await page.goto("/admin/translations?locale=pa&filter=all&q=nav.header.allOf");
    const row = page.getByTestId("tr-nav.header.allOf");
    await row.locator("summary").click();
    await row.locator("textarea[name=value]").fill("ਸਭ ਦੇਖੋ");
    await row.getByRole("button", { name: /Save draft/ }).click();
    await expect(row).toContainText("{section}");
  });

  test("coverage is shown, export works, and a language switched off falls back to English for the public", async ({ page, request }) => {
    await staffLogin(page, "super@example.com", "SUPER_ADMIN");
    await page.goto("/admin/translations");
    await expect(page.getByTestId("translated-hi")).toContainText("100%");
    const res = await page.request.get("/api/admin/translations/export?locale=pa");
    expect(res.status()).toBe(200);
    expect((await res.json())["nav.section.shop"]).toMatch(GURMUKHI);
    expect((await request.get("/api/admin/translations/export?locale=pa")).status()).toBe(403);

    const card = page.getByTestId("language-pa");
    await card.locator("input[name=active]").uncheck();
    await card.getByRole("button", { name: "Save" }).click();
    await expect(card).toContainText("Off");
    const guest = await page.context().browser()!.newContext();
    const g = await guest.newPage();
    await g.goto("/pa");
    await expect(g.locator("html")).toHaveAttribute("lang", "en");
    await expect(g.getByTestId("language-menu").getByRole("button")).toBeVisible();
    await g.getByTestId("language-menu").getByRole("button").click();
    await expect(g.getByTestId("language-menu").getByRole("menuitemradio", { name: /ਪੰਜਾਬੀ/ })).toHaveCount(0);
    await guest.close();
    // staff can still preview it
    await page.goto("/pa/admin/translations");
    await expect(page.locator("html")).toHaveAttribute("lang", "pa");
    await db.language.update({ where: { code: "pa" }, data: { active: true } });
  });
});

test.describe("mobile (languages)", () => {
  test.use({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true });
  for (const url of ["/hi", "/pa", "/hi/conditions/indigestion-and-acidity", "/pa/book", "/hi/guidance", "/pa/store", "/hi/ask", "/pa/register"]) {
    test(`no horizontal overflow on ${url}`, async ({ page }) => {
      expect((await page.goto(url))?.status()).toBe(200);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
    });
  }
  test("the mobile menu offers the language choice", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("mobile-menu-button").click();
    await page.getByTestId("mobile-language").getByRole("button", { name: /हिन्दी/ }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "hi");
  });
});

test.describe("multilingual search", () => {
  for (const q of ["कमर दर्द", "ਨੀਂਦ", "acidity"]) {
    test(`search finds conditions for "${q}"`, async ({ page }) => {
      await page.goto(`/search?q=${encodeURIComponent(q)}`);
      await expect(page.getByTestId("search-conditions")).toBeVisible();
    });
  }
});

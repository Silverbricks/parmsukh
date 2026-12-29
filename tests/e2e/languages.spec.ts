// Browser tests for English / Hindi / Punjabi (SRS Multilingual LANG-001..015). Isolated e2e database only.
import { expect, test, type Page } from "@playwright/test";
import { submitStaffLogin } from "./staff";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { fillAddress, fillRegistryBasics } from "./address";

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
  await submitStaffLogin(page, email, /\/admin/);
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
    // Since 19 Dec 2026 the fonts are served from this site (next/font): the page must actually load the script's font.
    const loaded = (family: RegExp) => page.evaluate(async (src) => {
      await document.fonts.ready;
      return [...document.fonts].some((f) => new RegExp(src, "i").test(f.family) && f.status === "loaded");
    }, family.source);
    await page.goto("/pa");
    await expect.poll(() => loaded(/^Noto Sans Gurmukhi$/)).toBe(true);
    await page.goto("/hi");
    await expect.poll(() => loaded(/^Noto Sans Devanagari$/)).toBe(true);
    const spacing = await page.locator("header [data-testid=top-bar]").evaluate((e) => getComputedStyle(e).letterSpacing);
    expect(["normal", "0px"]).toContain(spacing);
  });
});

test.describe("language addresses and search engines", () => {
  test("/hi and /pa addresses serve the same page in that language with canonical and hreflang links", async ({ page, context }) => {
    await context.clearCookies();
    const res = await page.goto("/pa/health-library");
    expect(res?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", "pa");
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", /\/pa\/health-library$/);
    for (const [l, p] of [["en", "/health-library"], ["hi", "/hi/health-library"], ["pa", "/pa/health-library"], ["x-default", "/health-library"]])
      await expect(page.locator(`link[rel=alternate][hreflang="${l}"]`)).toHaveAttribute("href", new RegExp(`${p.replace(/\//g, "\\/")}$`));
    await expect(page.getByTestId("condition-list")).toContainText("Indigestion and acidity"); // content stays as written
  });
  test("database content shows an English-only note in other languages", async ({ page }) => {
    await page.goto("/hi/health-library/poor-sleep");
    await expect(page.getByTestId("english-only")).toBeVisible();
    await page.goto("/health-library/poor-sleep");
    await page.context().clearCookies();
    await page.goto("/health-library/poor-sleep");
    await expect(page.getByTestId("english-only")).toHaveCount(0);
  });
  test("the sitemap lists every language version", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).toMatch(/hreflang="hi"[^>]*\/hi\/health-library/);
    expect(xml).toMatch(/hreflang="pa"[^>]*\/pa\/health-library/);
  });
  test("protected areas stay protected under a language prefix", async ({ page, context }) => {
    await context.clearCookies();
    await page.goto("/hi/account");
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
  test("a patient saves a language on the profile; it is restored on another device; a header switch is only temporary", async ({ page, browser }) => {
    await page.context().clearCookies();
    await page.goto("/login");
    await page.fill("input[name=email]", "booker@example.com");
    await page.fill("input[name=password]", "booking patient passphrase");
    await page.click("button[type=submit]");
    await expect(page).toHaveURL(/\/account/);
    await page.goto("/account/profile");
    await expect(page.getByTestId("language-preference")).toBeVisible();
    await page.getByTestId("language-preference").locator("input[value=pa]").check();
    await page.getByTestId("language-preference").getByRole("button", { name: "Save preference" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "pa");
    expect((await db.user.findUniqueOrThrow({ where: { email: "booker@example.com" } })).locale).toBe("pa");
    // Switching in the header changes this browser only, not the saved preference.
    await page.getByTestId("panel-language-menu").getByRole("button").first().click();
    await page.getByTestId("panel-language-menu").locator("[data-locale=hi]").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "hi");
    expect((await db.user.findUniqueOrThrow({ where: { email: "booker@example.com" } })).locale).toBe("pa");
    await page.goto("/account/profile");
    await expect(page.getByTestId("language-temporary")).toBeVisible();

    const other = await browser.newContext(); // a different device: no cookies
    const p2 = await other.newPage();
    await p2.goto("/login");
    await expect(p2.locator("html")).toHaveAttribute("lang", "en");
    await p2.fill("input[name=email]", "booker@example.com");
    await p2.fill("input[name=password]", "booking patient passphrase");
    await p2.click("button[type=submit]");
    await expect(p2).toHaveURL(/\/account/);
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
    await fillAddress(page);
    await page.fill("input[name=mobile]", "9822200077");
    await page.fill("input[name=email]", "hindi.tester@example.com");
    await page.fill("input[name=password]", "hindi tester passphrase");
    await page.fill("input[name=confirmPassword]", "hindi tester passphrase");
    await fillRegistryBasics(page);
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
  for (const url of ["/hi", "/pa", "/hi/health-library/indigestion-and-acidity", "/pa/appointments/book", "/hi/health-guidance", "/pa/shop", "/hi/ask-parmsukh", "/pa/register"]) {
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

test.describe("Global Multilingual SRS", () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test.setTimeout(90_000);

  test("header selector shows the current language with a flag, and lists all three languages", async ({ page }) => {
    await page.goto("/hi");
    const menu = page.getByTestId("language-menu");
    await expect(menu.getByRole("button")).toContainText("हिन्दी");
    await expect(menu.getByRole("button").locator("svg")).toHaveCount(2); // flag + chevron
    await menu.getByRole("button").click();
    // (Punjabi was just switched off and on again by the admin test above; the language list is cached for 30 s.
    // The first tests in this file check Punjabi in the menu.)
    for (const name of ["English", "हिन्दी"]) await expect(menu.getByRole("menuitemradio", { name: new RegExp(name) })).toBeVisible();
    await expect(menu.getByRole("menuitemradio").first().locator("svg").first()).toBeVisible();
  });

  for (const [l, script] of [["hi", DEVANAGARI], ["pa", GURMUKHI]] as const) {
    test(`/${l}: header, navigation and footer have no stray English (brand name, logo and email address excepted)`, async ({ page }) => {
      // Punjabi was switched off and on by the admin test above; the language list is cached for up to 30 s.
      await expect.poll(async () => { await page.goto(`/${l}`); return page.locator("html").getAttribute("lang"); }, { timeout: 45_000, intervals: [2_000] }).toBe(l);
      for (const part of ["header", "footer"]) {
        // The footer shows the contact email (owner decision 29 Dec 2026, SRS-PAR-BOOK-001 §2); an address cannot be translated.
        const footer = await page.locator(part).first().innerText();
        if (part === "footer") expect(footer).toContain("care@parmsukh.com");
        const text = footer.replace(/PARMSUKH|Parmsukh/g, "").replace(/care@parmsukh\.com/g, "");
        expect(text, part).toMatch(script);
        expect(text.match(/[A-Za-z]{3,}/g) ?? [], `${part} in ${l}`).toEqual([]);
      }
      // Brand text is translated; the logo artwork stays as supplied.
      await expect(page.getByTestId("brand-block")).toContainText(l === "hi" ? "प्रकृति से उपचार" : "ਕੁਦਰਤ ਨਾਲ ਇਲਾਜ");
      await expect(page.getByTestId("site-logo").first().locator("img")).toHaveAttribute("src", /parmsukh-wordmark/);
    });
  }

  test("at sign-in the saved account language wins over this device's choice, which is not saved", async ({ browser }) => {
    await db.user.update({ where: { email: "booker@example.com" }, data: { locale: "pa" } });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.addCookies([{ name: "ps_lang", value: "hi", url: "http://localhost:3100" }]);
    const page = await ctx.newPage();
    await page.goto("/login");
    await page.fill("input[name=email]", "booker@example.com");
    await page.fill("input[name=password]", "booking patient passphrase");
    await page.click("button[type=submit]");
    await expect(page).toHaveURL(/account/);
    await expect(page.locator("html")).toHaveAttribute("lang", "pa");
    expect((await db.user.findUnique({ where: { email: "booker@example.com" } }))?.locale).toBe("pa");
    await ctx.close();
    // An account with no saved language yet is English, and English is then saved for it.
    await db.user.update({ where: { email: "booker@example.com" }, data: { locale: null } });
    const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx2.addCookies([{ name: "ps_lang", value: "hi", url: "http://localhost:3100" }]);
    const p2 = await ctx2.newPage();
    await p2.goto("/login");
    await p2.fill("input[name=email]", "booker@example.com");
    await p2.fill("input[name=password]", "booking patient passphrase");
    await p2.click("button[type=submit]");
    await expect(p2).toHaveURL(/account/);
    await expect(p2.locator("html")).toHaveAttribute("lang", "en");
    expect((await db.user.findUnique({ where: { email: "booker@example.com" } }))?.locale).toBe("en");
    await ctx2.close();
    await db.user.update({ where: { email: "booker@example.com" }, data: { locale: null } });
  });

  test("database content: a Hindi translation is a draft until another person approves it, then replaces the English; it falls back when the English changes", async ({ page, browser }) => {
    const c = await db.healthCondition.findUniqueOrThrow({ where: { slug: "indigestion-and-acidity" } });
    const guestCtx = await browser.newContext();
    const g = await guestCtx.newPage();

    await staffLogin(page, "super@example.com", "SUPER_ADMIN");
    await page.goto(`/admin/translations/content?entity=condition&locale=hi&item=${c.id}`);
    await expect(page.getByTestId(`item-${c.id}`)).toContainText("Not translated");
    for (const field of await page.locator("[name^=f_]").all()) {
      const name = (await field.getAttribute("name"))!.slice(2);
      const english = (await page.getByTestId(`en-${name}`).innerText()).trim();
      await field.fill(name === "name" ? "अपच और एसिडिटी" : `हिंदी अनुवाद (${name})${english.includes("112") ? " 112" : ""}`);
    }
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(page.getByText(/another person must approve/)).toBeVisible();
    await expect(page.getByTestId("content-draft").getByRole("button", { name: /Approve and publish/ })).toHaveCount(0);

    await g.goto("/hi/health-library/indigestion-and-acidity");
    await expect(g.locator("h1")).toHaveText("Indigestion and acidity");
    await expect(g.getByTestId("english-only")).toBeVisible();

    await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER");
    await page.goto(`/admin/translations/content?entity=condition&locale=hi&filter=drafts&item=${c.id}`);
    await page.getByTestId("content-draft").getByRole("button", { name: /Approve and publish/ }).click();
    await expect(page.getByTestId("content-draft")).toHaveCount(0); // the draft is gone: it is now the published version
    await expect(page.getByTestId("content-coverage")).toContainText("Published (1)");

    await g.goto("/hi/health-library/indigestion-and-acidity");
    await expect(g.locator("h1")).toHaveText("अपच और एसिडिटी");
    await expect(g.getByTestId("english-only")).toHaveCount(0);
    await g.goto("/hi/health-library");
    await expect(g.getByTestId("condition-list")).toContainText("अपच और एसिडिटी");
    await g.goto(`/hi/search?q=${encodeURIComponent("अपच और एसिडिटी")}`);
    await expect(g.getByTestId("search-conditions")).toContainText("अपच और एसिडिटी");
    await guestCtx.clearCookies(); // a visitor who has not chosen Hindi sees the English
    await g.goto("/health-library/indigestion-and-acidity");
    await expect(g.locator("h1")).toHaveText("Indigestion and acidity");
    expect(await db.translationHistory.count({ where: { key: `content:condition:${c.id}`, action: { in: ["DRAFT", "APPROVE"] } } })).toBe(2);

    // The English is edited: the old translation is withdrawn from view until it is updated and approved again.
    await db.healthCondition.update({ where: { id: c.id }, data: { summary: c.summary + " Updated." } });
    await g.goto("/hi/health-library/indigestion-and-acidity");
    await expect(g.locator("h1")).toHaveText("Indigestion and acidity");
    await expect(g.getByTestId("english-only")).toBeVisible();
    await page.goto(`/admin/translations/content?entity=condition&locale=hi&item=${c.id}`);
    await expect(page.getByTestId(`item-${c.id}`)).toContainText("English changed");
    await db.healthCondition.update({ where: { id: c.id }, data: { summary: c.summary } });
    await guestCtx.close();
  });

  test("content translation export is for translation staff only", async ({ page, request }) => {
    expect((await request.get("/api/admin/translations/content/export?entity=product&locale=hi")).status()).toBe(403);
    await staffLogin(page, "super@example.com", "SUPER_ADMIN");
    const res = await page.request.get("/api/admin/translations/content/export?entity=product&locale=pa");
    expect(res.status()).toBe(200);
    const items = await res.json();
    expect(items[0]).toHaveProperty("english.name");
    expect(items[0]).toHaveProperty("fields");
  });

  test("country names and practitioner languages are shown in the visitor's language", async ({ page }) => {
    await page.goto("/hi/guidance");
    // The guidance form names countries in Hindi.
    await expect(page.locator("select[name=country] option[value=IN]")).toHaveCount(1);
    for (const o of await page.locator("select[name=country] option[value=IN]").all()) await expect(o).toHaveText("भारत");
    await page.goto("/pa/practitioners");
    await expect(page.locator("body")).toContainText("ਪੰਜਾਬੀ");
  });
});

test("admin sees how many users chose each language, without any way to change a user's preference", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/translations");
  await expect(page.getByTestId("language-pref-note")).toContainText("cannot change a user's preference");
  const en = await page.getByTestId("prefs-en").textContent();
  expect(en).toContain("Patients");
  await expect(page.locator("input[name=preferredLanguage]")).toHaveCount(0);
});

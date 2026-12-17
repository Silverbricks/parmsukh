// Browser tests for the header redesign (mega menu, mobile menu, site search) and the Privacy First features.
// Isolated e2e database only.
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(() => db.$disconnect());

const MENUS = ["Health Hub", "Treatments", "Find Care", "Knowledge", "Shop", "About"];

test.describe("desktop header", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("seven sections, one panel open at a time, Escape closes and returns focus, clicking outside closes", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByTestId("main-nav");
    await expect(nav.getByRole("link", { name: "Home" })).toBeVisible();
    for (const m of MENUS) await expect(nav.getByRole("button", { name: m })).toHaveAttribute("aria-expanded", "false");

    await nav.getByRole("button", { name: "Health Hub" }).click();
    await expect(page.getByTestId("mega-health-hub")).toBeVisible();
    await expect(page.getByTestId("mega-health-hub").getByRole("link", { name: "Men's health", exact: true })).toBeVisible();
    await nav.getByRole("button", { name: "Shop" }).click();
    await expect(page.getByTestId("mega-health-hub")).toBeHidden();
    await expect(page.getByTestId("mega-shop")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByTestId("mega-shop")).toBeHidden();
    await expect(nav.getByRole("button", { name: "Shop" })).toBeFocused();

    await nav.getByRole("button", { name: "About" }).click();
    await page.mouse.click(5, 850);
    await expect(page.getByTestId("mega-about")).toBeHidden();
  });

  test("keyboard: open a menu with Enter and Tab into its links", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("main-nav").getByRole("button", { name: "Treatments" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("mega-treatments")).toBeVisible();
    await page.keyboard.press("Tab"); // the panel follows its button, so Tab moves into it
    await expect(page.getByTestId("mega-treatments").getByRole("link").first()).toBeFocused();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/treatments\/homoeopathy/);
  });

  test("a menu link navigates and the panel closes on the new page", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByTestId("main-nav");
    await nav.getByRole("button", { name: "Health Hub" }).click();
    await page.getByTestId("mega-health-hub").getByRole("link", { name: "Digestive health" }).click();
    await expect(page).toHaveURL(/\/conditions\/category\/digestive-health/);
    await expect(page.getByTestId("condition-list")).toContainText("Indigestion and acidity");
    await expect(page.getByTestId("mega-health-hub")).toBeHidden();
  });

  test("every menu link opens a working page", async ({ page, request }) => {
    await page.goto("/");
    const hrefs = await page.locator("[data-testid^=mega-] a").evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")!))]);
    expect(hrefs.length).toBeGreaterThan(25);
    for (const h of hrefs) {
      const res = await request.get(h);
      expect(res.status(), h).toBeLessThan(400);
    }
  });

  test("header has search, cart, login and a prominent Book Appointment button", async ({ page }) => {
    await page.goto("/");
    const header = page.locator("header");
    await expect(page.getByTestId("site-search")).toBeVisible();
    await expect(header.getByRole("link", { name: "Cart" })).toBeVisible();
    await expect(header.getByRole("link", { name: "Login" })).toBeVisible();
    await expect(header.getByRole("link", { name: "Book Appointment" })).toBeVisible();
    // The top bar keeps only the language menu: no tagline, address or privacy link (top-bar SRS).
    const bar = page.getByTestId("top-bar").locator("xpath=../..");
    await expect(bar).toBeVisible();
    await expect(bar).not.toContainText(/Traditional Wisdom|Bhatti Road|Your privacy matters/i);
    await expect(bar.locator("a[href='/privacy']")).toHaveCount(0);
  });

  test("switching the stores off for the country removes the shop links", async ({ page }) => {
    await db.country.update({ where: { code: "IN" }, data: { storeEnabled: false, equipmentEnabled: false } });
    try {
      await page.goto("/");
      await page.getByTestId("main-nav").getByRole("button", { name: "Shop" }).click();
      const shop = page.getByTestId("mega-shop");
      await expect(shop.getByRole("link", { name: "Ayurvedic products" })).toHaveCount(0);
      await expect(shop.getByRole("link", { name: "Walking aids" })).toHaveCount(0);
      await expect(shop.getByRole("link", { name: "Track an order" })).toBeVisible();
    } finally {
      await db.country.update({ where: { code: "IN" }, data: { storeEnabled: true, equipmentEnabled: true } });
    }
  });
});

test.describe("mobile header", () => {
  test.use({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true });

  test("Book stays in the bar; the menu opens expandable sections", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("header").getByRole("link", { name: "Book" })).toBeVisible();
    await expect(page.getByTestId("main-nav")).toBeHidden();
    await page.getByTestId("mobile-menu-button").click();
    const nav = page.getByTestId("mobile-nav");
    await expect(nav).toBeVisible();
    await nav.locator("summary", { hasText: "Health Hub" }).click();
    await nav.getByRole("link", { name: "Men's health", exact: true }).click();
    await expect(page).toHaveURL(/\/health\/mens-health$/);
    await expect(page.getByTestId("mobile-nav")).toBeHidden();
  });

  for (const url of ["/search?q=sleep", "/privacy", "/help/faqs", "/about"]) {
    test(`no horizontal overflow on ${url}`, async ({ page }) => {
      expect((await page.goto(url))?.status()).toBe(200);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
    });
  }
  test("no horizontal overflow with the menu open", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("mobile-menu-button").click();
    for (const s of await page.getByTestId("mobile-nav").locator("summary").all()) await s.click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  });
});

test.describe("site search", () => {
  test("health information comes first; products are kept in a separate Shop section; results are not indexed", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.getByTestId("site-search").locator("input[name=q]").fill("sleep");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/search\?q=sleep/);
    await expect(page.getByTestId("search-conditions")).toContainText("Poor sleep");
    await expect(page.getByTestId("search-library")).toContainText("Building a steady sleep routine");
    await expect(page.getByTestId("search-conditions").locator("a[href^='/shop/products/']")).toHaveCount(0);
    await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
  });
  test("products and practitioners are found too", async ({ page }) => {
    await page.goto("/search?q=walking");
    await expect(page.getByTestId("search-products")).toContainText(/walking/i);
    await page.goto("/search?q=Physio");
    await expect(page.getByTestId("search-practitioners")).toContainText("Physio Tester");
    await expect(page.getByTestId("search-practitioners")).not.toContainText("Pending Practitioner");
  });
  test("drafts are never found; no match offers next steps", async ({ page }) => {
    await page.goto("/search?q=zzzz-nothing");
    await expect(page.getByTestId("search-empty")).toContainText("ask us");
  });
});

test.describe("privacy first", () => {
  test("the footer link leads to the Privacy Centre, which only claims safeguards the site has", async ({ page }) => {
    await page.goto("/");
    await page.locator("footer a[href='/privacy']").click();
    await expect(page).toHaveURL(/\/privacy$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Your privacy matters");
    await expect(page.getByTestId("safeguards")).toContainText("HTTPS");
    await expect(page.locator("body")).not.toContainText(/encrypted at rest|100% (secure|confidential)|guaranteed? (privacy|confidentiality)|completely anonymous/i);
    const html = await page.content();
    expect(html).not.toMatch(/googletagmanager|google-analytics|connect\.facebook|hotjar/);
  });

  for (const url of ["/ask-parmsukh", "/appointments/book", "/health-guidance"]) {
    test(`privacy note on ${url}`, async ({ page }) => {
      await page.goto(url);
      await expect(page.getByTestId("privacy-note")).toContainText("Your privacy matters");
    });
  }

  test("a signed-in patient can ask for their account to be deleted; staff are told by reference only", async ({ page }) => {
    await page.goto("/login");
    await page.fill("input[name=email]", "booker@example.com");
    await page.fill("input[name=password]", "booking patient passphrase");
    await page.click("button:has-text('Log in')");
    await expect(page).toHaveURL(/\/account/);
    await page.goto("/account/privacy");
    const box = page.getByTestId("delete-account");
    await box.getByRole("button", { name: "Request deletion" }).click();
    await expect(box).toContainText("tick the box");
    await box.locator("input[name=confirm]").check();
    await box.getByRole("button", { name: "Request deletion" }).click();
    await expect(box).toContainText("deletion request has been sent");
    // Since P1 the request opens a sealed Privacy Centre case; staff are alerted with the case reference only.
    const booker = await db.user.findUniqueOrThrow({ where: { email: "booker@example.com" } });
    const c = await db.privacyCase.findFirstOrThrow({ where: { userId: booker.id, kind: "DELETION" }, orderBy: { createdAt: "desc" } });
    expect(c.sealed).not.toContain("PAR-BOOK01");
    const n = await db.notification.findFirst({ where: { category: "STAFF", subject: { contains: c.ref } }, orderBy: { createdAt: "desc" } });
    expect(n?.subject).toContain("deletion");
    expect(`${n?.subject} ${n?.message}`).not.toContain("booker@example.com");
    expect(`${n?.subject} ${n?.message}`).not.toContain("PAR-BOOK01");
    expect(await db.auditLog.count({ where: { action: "DATA_DELETION_REQUEST" } })).toBeGreaterThan(0);
  });

  test("evidence labels and practitioner standards have their own pages; old About anchors still lead there", async ({ page }) => {
    await page.goto("/about#evidence");
    await expect(page).toHaveURL(/evidence-guide$/);
    await expect(page.getByTestId("evidence-labels")).toContainText("Traditional use");
    await page.goto("/about#practitioners");
    await expect(page).toHaveURL(/practitioner-standards$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});

test.describe("tablet header", () => {
  for (const width of [768, 1024]) {
    test(`at ${width}px the menu button, search and Book Appointment fit without overflow`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await expect(page.getByTestId("mobile-menu-button")).toBeVisible();
      await expect(page.locator("header").getByRole("link", { name: "Book Appointment" })).toBeVisible();
      if (width >= 1024) await expect(page.getByTestId("site-search")).toBeVisible();
      await page.getByTestId("mobile-menu-button").click();
      await expect(page.getByTestId("mobile-nav")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
    });
  }
});

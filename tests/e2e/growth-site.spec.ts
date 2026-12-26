// Growth Centre phase 1: global site settings and the editable main menu (draft, preview, publish, rollback).
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const KEYS = ["site.settings", "menu.overrides", "menu.overrides.draft", "menu.overrides.history"];
test.beforeAll(async () => { await db.clinicSetting.deleteMany({ where: { key: { in: KEYS } } }); });
test.afterAll(async () => {
  await db.clinicSetting.deleteMany({ where: { key: { in: KEYS } } });
  await db.$disconnect();
});

test("site settings: footer wording, social links (own site only) and the default description", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin");
  // The sidebar's "Website CMS" group folds shut until opened; Site settings and Menus are in it.
  await page.locator("summary", { hasText: "Website CMS" }).click();
  await expect(page.getByRole("link", { name: "Menus", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Site settings" }).first().click();
  await expect(page).toHaveURL(/\/admin\/site-settings$/);

  // A "Facebook" link to another site is refused, and nothing is saved.
  await page.getByLabel("Facebook").fill("https://facebook.com.evil.example/parmsukh");
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByText("The Facebook link must be an https address")).toBeVisible();
  expect(await db.clinicSetting.count({ where: { key: "site.settings" } })).toBe(0);

  await page.getByLabel("Facebook").fill("https://www.facebook.com/parmsukh");
  await page.getByLabel("Instagram").fill("https://www.instagram.com/parmsukh");
  await page.getByTestId("site-footer-settings").getByLabel("English").fill("Caring for families since 2010. TEST footer line.");
  await page.getByTestId("site-footer-settings").getByLabel("Hindi").fill("परिवारों की देखभाल। TEST");
  await page.getByTestId("site-seo-settings").getByLabel("English").fill("TEST description: natural care, personalised guidance and holistic wellbeing.");
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByText("Site settings saved.")).toBeVisible();
  const audit = await db.auditLog.findFirst({ where: { action: "SITE_SETTINGS_SAVED" }, orderBy: { createdAt: "desc" } });
  expect(audit).not.toBeNull();

  const home = await page.context().newPage();
  await home.goto("/about");
  await expect(home.getByTestId("footer-text")).toHaveText("Caring for families since 2010. TEST footer line.");
  const fb = home.getByTestId("footer-social-facebook");
  await expect(fb).toHaveAttribute("href", "https://www.facebook.com/parmsukh");
  await expect(fb).toHaveAttribute("rel", /noopener/);
  await expect(fb).toHaveAttribute("target", "_blank");
  await expect(home.getByTestId("footer-social-instagram")).toBeVisible();
  await expect(home.getByTestId("footer-social-youtube")).toHaveCount(0);
  await home.goto("/");
  await expect(home.locator('meta[name="description"]')).toHaveAttribute("content", /^TEST description: natural care/);
  // Hindi footer wording in Hindi.
  await home.goto("/hi/about");
  await expect(home.getByTestId("footer-text")).toHaveText("परिवारों की देखभाल। TEST");
  await home.close();
});

test("menus: draft and preview change nothing live; publish hides, renames and adds; links are checked; rollback", async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/menus");
  const about = page.getByTestId("menu-edit-about");
  await about.getByRole("checkbox", { name: "Shown: Our approach" }).uncheck();
  await about.getByRole("textbox", { name: "English wording: Contact us" }).fill("Get in touch");

  // A new link to a page that does not exist is refused; so is one that sends visitors to sign in.
  const add = page.getByTestId("menu-add-link");
  await add.getByLabel("Menu group").selectOption({ label: "About › PARMSUKH" });
  await add.getByLabel("English wording").fill("Frequently asked");
  await add.getByLabel("Address on this site (starts with /)").fill("/no-such-page-test");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("/no-such-page-test does not open a public page")).toBeVisible();
  await add.getByLabel("Address on this site (starts with /)").fill("/account");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("/account sends visitors to another address or to a sign-in page")).toBeVisible();
  expect(await db.clinicSetting.count({ where: { key: "menu.overrides.draft" } })).toBe(0);

  await add.getByLabel("Address on this site (starts with /)").fill("/help/faqs");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Draft saved.")).toBeVisible();
  await page.reload();
  const preview = page.getByTestId("menu-preview-about");
  await expect(preview).toContainText("Get in touch");
  await expect(preview).toContainText("Frequently asked");
  await expect(preview).not.toContainText("Our approach");

  // Visitors still see the published (standard) menu.
  const visitor = await page.context().browser()!.newPage({ viewport: { width: 1440, height: 900 } });
  await visitor.goto("/");
  await expect(visitor.getByTestId("mega-about")).toContainText("Our approach");
  await expect(visitor.getByTestId("mega-about")).not.toContainText("Get in touch");

  await page.getByRole("button", { name: "Publish menu" }).click();
  await expect(page.getByText("The new menu is live.")).toBeVisible();
  // Exactly the three changes made: one hidden, one renamed, one added.
  await expect(page.getByTestId("menu-draft-status")).toContainText("3 change(s) from the standard menu");
  await visitor.goto("/");
  const mega = visitor.getByTestId("mega-about");
  await expect(mega).toContainText("Get in touch");
  await expect(mega).toContainText("Frequently asked");
  await expect(mega).not.toContainText("Our approach");
  // The panel is closed (hidden) until its button is pressed, so look the link up by its text.
  await expect(mega.locator("a", { hasText: "Frequently asked" })).toHaveAttribute("href", "/help/faqs");
  // Hindi had no new wording for "Contact us": its existing translation stays.
  await visitor.goto("/hi");
  await expect(visitor.getByTestId("mega-about")).not.toContainText("Get in touch");
  expect(await db.auditLog.count({ where: { action: "MENU_PUBLISHED" } })).toBeGreaterThan(0);

  // Roll back to the standard menu.
  await page.reload();
  await page.getByTestId("menu-history").getByRole("button", { name: "Restore this menu" }).first().click();
  await expect(page.getByText("The earlier menu is live again.")).toBeVisible();
  // The visitor chose Hindi above (remembered in a cookie): back to English.
  await visitor.context().clearCookies();
  await visitor.goto("/");
  await expect(visitor.getByTestId("mega-about")).toContainText("Our approach");
  await expect(visitor.getByTestId("mega-about")).not.toContainText("Get in touch");
  await visitor.close();
});

test("only website managers open Site settings and Menus", async ({ page }) => {
  await staffLogin(page, "seo@example.com", "SEO_MANAGER", /\/admin/);
  for (const url of ["/admin/menus", "/admin/site-settings"]) {
    await page.goto(url);
    await expect(page).toHaveURL(/\/staff-login/);
  }
});

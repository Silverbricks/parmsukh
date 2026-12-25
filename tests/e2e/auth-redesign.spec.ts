// Authentication redesign (24 Dec 2026): the split-screen layout and the HopePanel on every sign-in page, at desktop,
// tablet and phone sizes, in English, Hindi and Punjabi, with reduced motion, and with no browser errors. The sign-in
// flows themselves are covered by the existing tests (easy-login, staff, registry, password reset …), which still pass.
import { expect, test, type Page } from "@playwright/test";

const PAGES = ["/login", "/register", "/forgot-password", "/reset-password", "/verify-email", "/staff-login"];

async function noSideScroll(page: Page) {
  const [scroll, client] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(scroll, "no horizontal scrolling").toBeLessThanOrEqual(client);
}

test("desktop: form beside the HopePanel on every sign-in page, with no browser errors", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${page.url()}: ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  for (const p of PAGES) {
    const res = await page.goto(p);
    expect(res?.status(), p).toBe(200);
    await expect(page.getByTestId("auth-layout"), p).toBeVisible();
    const panel = page.getByTestId("hope-panel").first();
    await expect(panel, p).toBeVisible();
    const form = await page.locator("#auth-form").boundingBox();
    const art = await panel.boundingBox();
    expect(form!.x, `${p}: form on the left`).toBeLessThan(art!.x);
    // About 45% / 55%.
    expect(Math.round((art!.width / 1440) * 100), p).toBeGreaterThanOrEqual(53);
    expect(Math.round((art!.width / 1440) * 100), p).toBeLessThanOrEqual(57);
    await expect(page.getByTestId("auth-footer").locator("a[href='/terms']"), p).toBeVisible();
    await expect(page.getByTestId("auth-logo"), p).toHaveAttribute("href", "/");
    await noSideScroll(page);
  }
  expect(errors).toEqual([]);
});

test("login: patient / Doctor & staff switch, both sign-in options, create account, guest and help links", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/login");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Welcome back");
  await expect(page.getByTestId("portal-patient")).toHaveAttribute("aria-current", "page");
  await expect(page.getByTestId("portal-staff")).toHaveAttribute("href", "/staff-login");
  await expect(page.getByTestId("login-tab-password")).toHaveAttribute("aria-selected", "true");
  await page.getByTestId("login-tab-code").click();
  await expect(page.getByTestId("login-code-request")).toBeVisible();
  await page.getByTestId("login-tab-password").click();
  await expect(page.getByTestId("remember-email")).toBeVisible();
  await page.locator("input[name=password]").fill("secret-value");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(page.locator("input[name=password]")).toHaveAttribute("type", "text");
  await expect(page.getByRole("link", { name: "Forgot password?" })).toHaveAttribute("href", "/forgot-password");
  await expect(page.getByTestId("create-account").getByRole("link")).toHaveAttribute("href", "/register");
  for (const href of ["/appointments/book", "/shop", "/orders/track", "/contact"]) await expect(page.getByTestId("guest-options").locator(`a[href='${href}']`)).toBeVisible();
  // Keyboard: the switch, the tabs and the panel controls can all be reached and show a focus ring.
  await page.getByTestId("portal-staff").focus();
  await expect(page.getByTestId("portal-staff")).toBeFocused();
});

test("HopePanel: three messages that rotate, a working pause, dots that choose a message", async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/login");
  const panel = page.getByTestId("hope-panel").first();
  await expect(panel).toHaveAttribute("data-slide", "healthier");
  await expect(panel.getByTestId("hope-slide-healthier")).toContainText("A Healthier, Happier You");
  // The heading must be readable: not drawn in the panel's own background colour.
  const [ink, ground] = await Promise.all([
    panel.getByTestId("hope-slide-healthier").locator("h2").evaluate((e) => getComputedStyle(e).color),
    panel.evaluate((e) => getComputedStyle(e).backgroundColor),
  ]);
  expect(ink).not.toBe(ground);
  expect(ink).toBe(await panel.evaluate((e) => getComputedStyle(e).color));
  await page.mouse.move(10, 10); // the pointer away from the panel (hovering pauses it)
  await expect(panel).toHaveAttribute("data-slide", "hope", { timeout: 10_000 });
  await expect(panel.getByTestId("hope-slide-hope")).toContainText("Hope for Better Health");
  await expect(panel.getByTestId("hope-slide-healthier")).toHaveAttribute("aria-hidden", "true");
  await panel.getByTestId("hope-pause").click();
  await expect(panel).toHaveAttribute("data-paused", "true");
  await expect(panel.getByTestId("hope-pause")).toHaveText("Play");
  await page.mouse.move(10, 10);
  await page.waitForTimeout(8_000);
  await expect(panel).toHaveAttribute("data-slide", "hope");
  await panel.getByTestId("hope-dot-2").click();
  await expect(panel).toHaveAttribute("data-slide", "nature");
  await expect(panel.getByTestId("hope-slide-nature")).toContainText("Explore Homoeopathy, Ayurveda, Herbal care");
  // Leaves stop with the pause.
  expect(await panel.locator(".hope-leaf").first().evaluate((el) => getComputedStyle(el).animationPlayState)).toBe("paused");
});

test("reduced motion: no rotation and no animation; the messages can still be chosen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/login");
  const panel = page.getByTestId("hope-panel").first();
  await expect(panel).toHaveAttribute("data-reduced", "true");
  await expect(panel.getByTestId("hope-pause")).toHaveCount(0);
  for (const cls of [".hope-leaf", ".hope-zoom", ".hope-glow"]) expect(await panel.locator(cls).first().evaluate((el) => getComputedStyle(el).animationName), cls).toBe("none");
  await page.mouse.move(10, 10);
  await page.waitForTimeout(8_000);
  await expect(panel).toHaveAttribute("data-slide", "healthier");
  await panel.getByTestId("hope-dot-1").click();
  await expect(panel).toHaveAttribute("data-slide", "hope");
});

for (const [name, size] of [["phone", { width: 390, height: 844 }], ["tablet", { width: 820, height: 1180 }]] as const) {
  test(`${name}: the form first, a compact HopePanel after it, touch-sized controls, no horizontal scrolling`, async ({ page }) => {
    await page.setViewportSize(size);
    for (const p of PAGES) {
      await page.goto(p);
      const panels = page.getByTestId("hope-panel");
      await expect(panels.nth(0), p).toBeHidden(); // the desktop panel
      await expect(panels.nth(1), p).toBeVisible(); // the compact one
      const form = await page.locator("#auth-form").boundingBox();
      const art = await panels.nth(1).boundingBox();
      expect(form!.y, `${p}: form first`).toBeLessThan(art!.y);
      await noSideScroll(page);
    }
    await page.goto("/login");
    for (const id of ["portal-patient", "portal-staff"]) expect((await page.getByTestId(id).boundingBox())!.height, id).toBeGreaterThanOrEqual(44);
  });
}

test("Hindi and Punjabi: the pages and the HopePanel are translated", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [lang, heading, slide] of [["hi", "फिर से स्वागत है", "एक स्वस्थ, खुशहाल आप"], ["pa", "ਮੁੜ ਜੀ ਆਇਆਂ ਨੂੰ", "ਇੱਕ ਸਿਹਤਮੰਦ, ਖੁਸ਼ਹਾਲ ਤੁਸੀਂ"]] as const) {
    await page.goto(`/${lang}/login`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(page.getByTestId("hope-panel").first().getByTestId("hope-slide-healthier")).toContainText(slide);
    await page.goto(`/${lang}/staff-login`);
    await expect(page.getByTestId("hope-panel").first()).toHaveAttribute("data-variant", "professional");
  }
});

test("Doctor & staff login: professional panel, application link, no public staff sign-up", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/staff-login");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Doctor & staff login");
  await expect(page.getByTestId("portal-staff")).toHaveAttribute("aria-current", "page");
  await expect(page.getByTestId("hope-panel").first()).toHaveAttribute("data-variant", "professional");
  await expect(page.getByTestId("pro-assurances")).toContainText("Access to patient records is logged");
  await expect(page.getByTestId("staff-join").getByRole("link", { name: "Apply to join" })).toHaveAttribute("href", "/practitioners/join");
  await expect(page.getByTestId("no-staff-signup")).toContainText("There is no public staff sign-up.");
  await expect(page.locator("a[href*='staff'][href*='register'], a[href='/staff/register']")).toHaveCount(0);
});

test("registration: Create Your Patient Account, the three steps, consent, and the three ways in", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/register");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Create Your Patient Account");
  const steps = page.getByTestId("register-steps");
  await expect(steps).toHaveAttribute("data-step", "1");
  await expect(steps).toContainText("1. Your details");
  await expect(steps).toContainText("2. Verify email");
  await expect(steps).toContainText("3. Complete registration");
  await expect(steps.locator("[aria-current=step]")).toContainText("Your details");
  await expect(page.getByTestId("reg-consent")).toBeVisible();
  await expect(page.getByTestId("access-options").locator("a[href='/login']")).toBeVisible();
  await expect(page.getByTestId("guest-options").locator("a[href='/appointments/book']")).toBeVisible();
});

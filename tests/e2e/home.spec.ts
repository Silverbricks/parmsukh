// Homepage review fixes: no empty sections, the same category names as the conditions page, full grids, a solid and
// compact sticky header, feature cards that look clickable, and a phone-width check. Isolated e2e database only.
import { expect, test } from "@playwright/test";
import fs from "node:fs";






test("Health Hub tiles use the conditions page's category names and fill the grid", async ({ page }) => {
  await page.goto("/");
  const grid = page.getByTestId("home-health-hub").getByTestId("health-hub-grid");
  await expect(grid.locator("li")).toHaveCount(12); // 2, 3 and 4 columns all divide 12
  for (const name of ["Pregnancy & fertility", "Healthy ageing", "Brain, sleep & mental wellbeing", "Bones, joints & muscles"]) {
    await expect(grid, name).toContainText(name);
  }
  // "Stress, sleep & relationships" was renamed for the health library's catalogue (23 Dec 2026).
  for (const old of ["Pregnancy & maternal health", "Senior health", "Mental wellness – stress & sleep", "Joint & bone health", "Stress, sleep & relationships"]) {
    await expect(grid, old).not.toContainText(old);
  }
  await expect(grid.locator("a[href='/health-library']")).toHaveCount(1);
  await page.goto("/health-library");
  await expect(page.getByTestId("health-hub-grid")).toContainText("Bones, joints & muscles");
});

test("feature cards: 8 in a 4-column grid, each with a visible call to action", async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 900 });
  await page.goto("/");
  const cards = page.getByTestId("home-what").locator("a");
  await expect(cards).toHaveCount(8);
  const tops = await cards.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(2); // two full rows
  for (let i = 0; i < 8; i++) await expect(cards.nth(i)).toContainText("Open →");
});

test("the sticky header is solid and compact", async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 900 });
  await page.goto("/");
  const header = page.locator("header").first();
  const bg = await header.evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(bg).not.toMatch(/rgba\(.*, 0(\.\d+)?\)$/); // no transparency
  expect(await header.evaluate((e) => getComputedStyle(e).backdropFilter)).toBe("none");
  const h = await header.evaluate((e) => e.getBoundingClientRect().height);
  expect(h).toBeLessThanOrEqual(140);
});

test("practitioner and shop sections show only when there is something to show", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("home-team").locator("a[href^='/practitioners/']").first()).toBeVisible();
  await expect(page.getByTestId("home-shop").locator("a[href^='/shop/products/']").first()).toBeVisible();
  // Each section heading is only rendered together with its cards (never a heading over an empty grid).
  for (const id of ["home-team", "home-shop"]) {
    expect(await page.getByTestId(id).locator("a.card, article, a[href*='/products/']").count(), id).toBeGreaterThan(0);
  }
});

test("phone width: no sideways scrolling, grids stack, header fits", async ({ page }) => {
  for (const width of [360, 390, 430]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${width}px`).toBeLessThanOrEqual(0);
    const header = await page.locator("header").first().evaluate((e) => e.getBoundingClientRect().height);
    expect(header, `${width}px header`).toBeLessThanOrEqual(110);
    const tiles = page.getByTestId("home-health-hub").getByTestId("health-hub-grid").locator("li");
    const lefts = await tiles.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)));
    expect(new Set(lefts).size, `${width}px hub columns`).toBe(2);
  }
  fs.mkdirSync("tmp-e2e", { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.screenshot({ path: "tmp-e2e/home-390.png", fullPage: true });
});

test("listing pages share one header style: breadcrumbs, hero card and the same column width", async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 900 });
  const edges: number[] = [];
  for (const url of ["/treatments/homoeopathy", "/treatments/ayurveda", "/knowledge/health-library", "/shop/natural-products", "/shop/health-equipment", "/find-care/practitioners", "/health-library", "/sexual-health", "/treatments/physiotherapy"]) {
    await page.goto(url);
    await expect(page.getByTestId("breadcrumbs").first(), url).toBeVisible();
    await expect(page.locator("main h1, h1").first(), url).toBeVisible();
    const hero = page.locator("[data-testid=page-hero], [data-testid=mens-hero], section.rounded-2xl.bg-forest-800").first();
    await expect(hero, url).toBeVisible();
    edges.push(Math.round(await hero.evaluate((e) => e.getBoundingClientRect().left)));
  }
  expect(new Set(edges).size, `content edges: ${edges.join(", ")}`).toBe(1);
});

test("filter chips look the same on conditions, library and practitioners", async ({ page }) => {
  const classes: string[] = [];
  for (const [url, name] of [["/health-library", "Digestive health"], ["/knowledge/health-library", "Ayurveda"], ["/find-care/practitioners", "Ayurveda"]] as const) {
    await page.goto(url);
    const chip = page.locator("a.rounded-full", { hasText: name }).first();
    await expect(chip, url).toBeVisible();
    classes.push((await chip.getAttribute("class"))!.replace(/border-forest-700 bg-forest-700 text-white|border-ivory-200 bg-white text-charcoal-800 hover:border-forest-500/, ""));
  }
  expect(new Set(classes).size).toBe(1);
});

test("Homoeopathy and Ayurveda: each sentence sits with its own button, no repeated buttons", async ({ page }) => {
  for (const [url, book] of [["/treatments/homoeopathy", "Book a Homoeopathy appointment"], ["/treatments/ayurveda", "Book an Ayurveda appointment"]] as const) {
    await page.goto(url);
    const actions = page.getByTestId("system-actions");
    await expect(actions.locator(".card")).toHaveCount(3);
    await expect(actions.locator(".card").first().getByRole("link")).toHaveText(book);
    await expect(page.getByRole("link", { name: book })).toHaveCount(1);
  }
});

test("the main Health Library shows the knowledge hubs with article counts, and its search finds their articles", async ({ page }) => {
  await page.goto("/knowledge/health-library");
  const hubs = page.getByTestId("library-hubs");
  await expect(hubs.locator("a[href='/treatments/natural-wellness']")).toContainText(/\d+ articles/);
  await expect(page.getByText("No published entries yet.")).toHaveCount(0);
  await page.goto("/knowledge/health-library?q=sleep");
  await expect(page.getByTestId("library-article-results").locator("a[href='/knowledge/healthy-sleep-habits']")).toBeVisible();
  await expect(page.locator("main").getByText(/In an emergency call your local emergency number./)).toBeVisible();
});

test("small fixes: cart and order-tracking tab titles, tracking hint, no blank opening hours", async ({ page }) => {
  await page.goto("/cart");
  await expect(page).toHaveTitle(/^Cart ·/);
  await page.goto("/orders/track");
  await expect(page).toHaveTitle(/^Track your order ·/);
  await expect(page.locator("input[aria-describedby=track-hint]")).not.toHaveAttribute("placeholder", /ORD-/);
  await expect(page.locator("#track-hint")).toContainText("for example ORD-260001");
  await page.goto("/contact");
  await expect(page.getByText(/^Hours:\s*$/)).toHaveCount(0);
});

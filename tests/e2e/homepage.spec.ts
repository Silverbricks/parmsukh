// Website manager › Homepage (18 Dec 2026): reorder and hide sections and set a hero picture from the media library; the
// public homepage follows at once; the picture counts as used; everything is put back afterwards.
// Generated plain-colour picture and synthetic staff in the e2e database only.
import sharp from "sharp";
import { expect, test, type Page } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
let assetId = "";
const order = (page: Page) => page.locator("[data-home-section]").evaluateAll((els) => els.map((e) => e.getAttribute("data-home-section")));

test("Content Admin moves the store up, hides daily wellness and sets a hero picture; the homepage follows", async ({ page }) => {
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  await page.goto("/");
  expect(await order(page)).toEqual(["hero", "cards", "hub", "what", "daily", "team", "shop"]);
  await expect(page.getByTestId("home-hero-image")).toHaveCount(0);

  // A picture for the hero.
  await page.goto("/admin/media");
  const up = page.getByTestId("media-upload");
  await up.locator("input[type=file]").setInputFiles({ name: "hero.png", mimeType: "image/png", buffer: await sharp({ create: { width: 1200, height: 800, channels: 3, background: "#4a7a50" } }).png().toBuffer() });
  await up.getByLabel("Title").fill("TEST Homepage hero");
  await up.getByLabel(/^Description for people/).fill("A calm green background");
  await up.getByRole("checkbox").check();
  await up.getByRole("button", { name: "Upload" }).click();
  await expect(page).toHaveURL(/\/admin\/media\/c[a-z0-9]+$/);
  assetId = page.url().split("/").pop()!;

  await page.goto("/admin/homepage");
  const form = page.getByTestId("homepage-layout");
  await expect(form.getByTestId("home-row-hero")).toContainText("Always shown first");
  await form.getByLabel("Position: From the store").selectOption("2");
  await form.getByLabel("Shown: Daily wellness").uncheck();
  await form.getByLabel("Main picture (optional)").selectOption(assetId);
  await form.getByRole("button", { name: "Save homepage" }).click();
  await expect(form).toContainText("Saved.");

  await page.goto("/");
  expect(await order(page)).toEqual(["hero", "shop", "cards", "hub", "what", "team"]);
  await expect(page.getByTestId("home-hero-image")).toHaveAttribute("src", new RegExp(`/api/media/${assetId}`));
  await expect(page.getByTestId("home-hero-image")).toHaveAttribute("alt", "A calm green background");

  // The picture is in use, so it cannot be deleted.
  await page.goto(`/admin/media/${assetId}`);
  await expect(page.getByTestId("media-usage")).toContainText("Homepage");
  await expect(page.getByTestId("media-delete").getByRole("button")).toHaveCount(0);
});

test("the standard layout is put back; then the picture can be deleted; writers cannot open the homepage manager", async ({ page }) => {
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  await page.goto("/admin/homepage");
  const form = page.getByTestId("homepage-layout");
  const std = ["cards", "hub", "what", "daily", "team", "shop"] as const;
  const names = { cards: "Ways to get started", hub: "Health hub and condition finder", what: "What PARMSUKH offers", daily: "Daily wellness", team: "Our practitioners", shop: "From the store" };
  for (const [i, s] of std.entries()) await form.getByLabel(`Position: ${names[s]}`).selectOption(String(i + 2));
  await form.getByLabel("Shown: Daily wellness").check();
  await form.getByLabel("Main picture (optional)").selectOption("");
  await form.getByRole("button", { name: "Save homepage" }).click();
  await expect(form).toContainText("Saved.");
  await page.goto("/");
  expect(await order(page)).toEqual(["hero", "cards", "hub", "what", "daily", "team", "shop"]);
  await expect(page.getByTestId("home-hero-image")).toHaveCount(0);

  await page.goto(`/admin/media/${assetId}`);
  await page.getByTestId("media-delete").getByRole("checkbox").check();
  await page.getByTestId("media-delete").getByRole("button", { name: "Delete picture" }).click();
  await expect(page).toHaveURL(/\/admin\/media$/);

  await staffLogin(page, "writer@example.com", "CONTENT_WRITER", /\/admin/);
  await page.goto("/admin/homepage");
  await expect(page).not.toHaveURL(/\/admin\/homepage$/);
});

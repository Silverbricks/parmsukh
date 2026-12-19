// Website manager › Homepage (18 Dec 2026): reorder and hide sections and set a hero picture from the media library. Changes
// are saved as a draft that visitors do not see, previewed, then published; an earlier version is restored to roll back.
// The picture counts as used while live or in the draft. Responsive check at phone, tablet and desktop widths.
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
  await form.getByRole("button", { name: "Save draft" }).click();
  await expect(form).toContainText("Draft saved.");

  // Visitors still see the published homepage; the preview shows the draft.
  await page.goto("/");
  expect(await order(page)).toEqual(["hero", "cards", "hub", "what", "daily", "team", "shop"]);
  await page.goto("/admin/homepage");
  await expect(page.getByTestId("home-draft-status")).toContainText("Unpublished draft");
  await page.getByTestId("home-preview-link").click();
  await expect(page.getByTestId("home-preview-banner")).toContainText("unpublished draft");
  expect(await order(page)).toEqual(["hero", "shop", "cards", "hub", "what", "team"]);
  await expect(page.getByTestId("home-preview").getByTestId("home-hero-image")).toHaveAttribute("src", new RegExp(`/api/media/${assetId}`));
  await page.goto("/admin/homepage");
  await page.getByTestId("home-draft-status").getByRole("button", { name: "Publish draft" }).click();
  await expect(page.getByTestId("home-draft-status")).toContainText("No draft");

  await page.goto("/");
  expect(await order(page)).toEqual(["hero", "shop", "cards", "hub", "what", "team"]);
  const ld = JSON.parse((await page.getByTestId("home-jsonld").textContent())!);
  expect(ld).toMatchObject({ "@type": "Organization", name: "PARMSUKH Natural Cure Centre" });
  await expect(page.getByTestId("home-hero-image")).toHaveAttribute("src", new RegExp(`/api/media/${assetId}`));
  await expect(page.getByTestId("home-hero-image")).toHaveAttribute("alt", "A calm green background");

  // The picture is in use, so it cannot be deleted.
  await page.goto(`/admin/media/${assetId}`);
  await expect(page.getByTestId("media-usage")).toContainText("Homepage");
  await expect(page.getByTestId("media-delete").getByRole("button")).toHaveCount(0);
});

test("a draft can be discarded; rolling back restores the earlier version; then the picture can be deleted; writers are refused", async ({ page }) => {
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  await page.goto("/admin/homepage");
  const form = page.getByTestId("homepage-layout");
  await form.getByLabel("Shown: Our practitioners").uncheck();
  await form.getByRole("button", { name: "Save draft" }).click();
  await expect(form).toContainText("Draft saved.");
  await page.getByTestId("home-draft-status").getByRole("button", { name: "Discard draft" }).click();
  await expect(page.getByTestId("home-draft-status")).toContainText("No draft");
  await page.goto("/");
  expect(await order(page)).toEqual(["hero", "shop", "cards", "hub", "what", "team"]);

  // Roll back: the version replaced by the last publish is the standard layout.
  await page.goto("/admin/homepage");
  const history = page.getByTestId("home-history");
  await expect(history.locator("li").first()).toContainText("Daily wellness");
  await history.locator("li").first().getByRole("button", { name: "Restore this version" }).click();
  await expect(history.locator("li").first()).toContainText("From the store · Ways to get started");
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

test("homepage and blog fit phone, tablet and desktop screens without sideways scrolling", async ({ page }) => {
  for (const width of [375, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/blogs"]) {
      await page.goto(path);
      const [scroll, inner] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      expect(scroll, `${path} at ${width}px`).toBeLessThanOrEqual(inner);
      // Staging acceptance D4 (19 Dec 2026): the breadcrumb and header keep the page margin, never touching the edge.
      if (path === "/blogs") {
        const crumb = await page.getByTestId("breadcrumbs").boundingBox();
        const hero = await page.getByTestId("blog-hero").boundingBox();
        expect([crumb!.x >= 12, hero!.x >= 12, hero!.x + hero!.width <= width - 12], `/blogs margins at ${width}px`).toEqual([true, true, true]);
      }
    }
  }
});

test("the site icon is served from the PARMSUKH wordmark artwork, so browsers log no missing favicon", async ({ page, request }) => {
  for (const [path, type] of [["/favicon.ico", "image/x-icon"], ["/icon.png", "image/png"], ["/apple-icon.png", "image/png"]]) {
    const res = await request.get(path);
    expect([path, res.status(), res.headers()["content-type"]]).toEqual([path, 200, type]);
  }
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto("/blogs");
  await expect(page.locator("head link[rel=icon]").first()).toHaveAttribute("href", /icon/);
  await expect(page.locator("head link[rel=apple-touch-icon]")).toHaveCount(1);
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});

test("two administrators: a save or publish based on an outdated draft is refused, so nobody overwrites another unseen", async ({ browser }) => {
  const [one, two] = [await browser.newPage(), await browser.newPage()];
  await staffLogin(one, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  await staffLogin(two, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await one.goto("/admin/homepage");
  await two.goto("/admin/homepage");
  await one.getByTestId("homepage-layout").getByLabel("Shown: Our practitioners").uncheck();
  await one.getByTestId("homepage-layout").getByRole("button", { name: "Save draft" }).click();
  await expect(one.getByTestId("homepage-layout")).toContainText("Draft saved.");
  // The second administrator still has the page from before that save.
  await two.getByTestId("homepage-layout").getByLabel("Shown: From the store").uncheck();
  await two.getByTestId("homepage-layout").getByRole("button", { name: "Save draft" }).click();
  await expect(two.getByTestId("homepage-layout")).toContainText("Someone else changed the homepage draft");
  // Reloaded, they see the first draft; meanwhile the first administrator changes it again, so their publish is refused.
  await two.goto("/admin/homepage");
  await expect(two.getByTestId("home-draft-status")).not.toContainText("Our practitioners");
  await one.goto("/admin/homepage");
  await one.getByTestId("homepage-layout").getByLabel("Shown: Our practitioners").check();
  await one.getByTestId("homepage-layout").getByRole("button", { name: "Save draft" }).click();
  await expect(one.getByTestId("homepage-layout")).toContainText("Draft saved.");
  await two.getByTestId("home-draft-status").getByRole("button", { name: "Publish draft" }).click();
  await expect(two.getByTestId("home-draft-status")).toContainText("Someone else changed the homepage draft");
  // Nothing was published by either refusal; the draft is thrown away again.
  await one.goto("/admin/homepage");
  await one.getByTestId("home-draft-status").getByRole("button", { name: "Discard draft" }).click();
  await expect(one.getByTestId("home-draft-status")).toContainText("No draft");
  await one.goto("/");
  expect(await order(one)).toEqual(["hero", "cards", "hub", "what", "daily", "team", "shop"]);
  await Promise.all([one.close(), two.close()]);
});

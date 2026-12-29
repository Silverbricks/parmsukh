// F3 Page Builder acceptance on STAGING (owner command 27 Dec 2026), never production. The staging TEST role accounts
// walk one builder page through its life while the public address is checked at every stage: writer creates a health
// page from blocks → Content Admin cannot approve (clinical sign-off) → clinical reviewer approves → Content Admin
// publishes → guest reads it on phone, tablet and desktop → SEO manager hides it from search and back → unpublish →
// republish → archive. Fictional TEST content only; the page ends archived (off the site). Screenshots go to SHOTS.
// Run through an SSH tunnel: see playwright.staging.config.ts. Sign-in codes are read from the staging mail sandbox.
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { staffLogin } from "../e2e/staff";

const PASSWORD = process.env.STAGING_TEST_PASSWORD ?? "";
const HOST = process.env.STAGING_SSH_HOST ?? "", KEY = process.env.STAGING_SSH_KEY ?? "";
const MAIL = path.resolve(process.env.E2E_MAIL_DIR ?? "tmp-staging/mail");
const SHOTS = process.env.STAGING_SHOTS ?? "tmp-staging/shots";
// STAGING_BUILDER_SLUG continues with a page made by an earlier run (the second test alone, e.g. after the sign-in limit).
const SLUG = process.env.STAGING_BUILDER_SLUG ?? `test-staging-builder-${Date.now().toString(36)}`, KEY_ = `c-${SLUG}`;
const EDITOR = `/admin/cms/pages/${KEY_}`, PUBLIC = `/pages/${SLUG}`;
test.describe.configure({ mode: "serial" });
test.setTimeout(600_000);

const seen = new Set<string>();
let timer: NodeJS.Timeout | undefined;
const PY = "import json,os;d='/var/lib/docker/volumes/parmsukh-staging_staging-sandbox/_data/mail';f=sorted(os.listdir(d))[-15:] if os.path.isdir(d) else [];print(json.dumps([[n,open(os.path.join(d,n)).read()] for n in f]))";
const pull = (cb: (out: string) => void) => execFile("ssh", ["-i", KEY, "-o", "BatchMode=yes", HOST, `python3 -c "${PY}"`], { maxBuffer: 1 << 24 }, (err, out) => cb(err ? "[]" : out || "[]"));
test.beforeAll(async () => {
  expect(PASSWORD.length, "STAGING_TEST_PASSWORD").toBeGreaterThanOrEqual(12);
  fs.mkdirSync(MAIL, { recursive: true });
  fs.mkdirSync(SHOTS, { recursive: true });
  await new Promise<void>((resolve) => pull((out) => { for (const [n] of JSON.parse(out) as [string, string][]) seen.add(n); resolve(); }));
  timer = setInterval(() => pull((out) => {
    for (const [name, body] of JSON.parse(out) as [string, string][]) {
      if (seen.has(name)) continue;
      seen.add(name);
      fs.writeFileSync(path.join(MAIL, `${Date.now()}-${name.replace(/[^a-z0-9.]/gi, "_")}`), body);
    }
  }), 1500);
});
test.afterAll(() => clearInterval(timer));

type Who = "content-writer" | "content-admin" | "content-reviewer" | "seo-manager";
const login = (page: Page, who: Who) => staffLogin(page, `test-${who}@example.com`, who, /\/admin/, PASSWORD);
const shot = (page: Page, name: string) => page.screenshot({ path: path.join(SHOTS, `builder-${name}.png`), fullPage: true });
const blocks = (page: Page) => page.getByTestId("builder-lang-en").locator("li[data-testid^=block-en-]");
const save = (page: Page) => page.getByTestId("page-edit").getByRole("button", { name: "Save working copy", exact: true }).click();
async function addBlock(page: Page, label: string) {
  const n = await blocks(page).count();
  await page.getByTestId("builder-add-en").selectOption({ label });
  await save(page);
  await expect(blocks(page)).toHaveCount(n + 1);
}
const step = (page: Page, label: string) => page.getByTestId("page-workflow").getByRole("button", { name: label, exact: true }).click();
const status = async (page: Page) => (await page.request.get(PUBLIC, { maxRedirects: 0 })).status();

test("builder page on staging: create, clinical review, publish, read on phone, tablet and desktop", async ({ page, browser }) => {
  const guest = await browser.newPage({ baseURL: process.env.STAGING_BASE ?? "http://localhost:3160" });

  await login(page, "content-writer");
  await page.goto("/admin/cms/pages");
  const create = page.getByTestId("builder-pages");
  await create.getByLabel("Page title (English)").fill("TEST Staging builder page");
  await create.locator("input[name=slug]").fill(SLUG);
  await create.getByLabel(/contains health information/).check();
  await create.getByRole("button", { name: "Create page" }).click();
  await expect(page.getByTestId("page-done")).toContainText("Page created as a draft.");
  await addBlock(page, "Heading");
  await page.getByTestId("block-en-0").locator("input[name$=_text]").fill("TEST staging heading");
  await addBlock(page, "Text");
  await page.getByTestId("block-en-1").locator("textarea[name$=_text]").fill("TEST staging paragraph for the builder journey.\n\n- TEST point one\n- TEST point two");
  await addBlock(page, "Button");
  await page.getByTestId("block-en-2").locator("input[name$=_label]").fill("TEST contact");
  await page.getByTestId("block-en-2").locator("input[name$=_href]").fill("/contact");
  await addBlock(page, "Notice");
  await page.getByTestId("block-en-3").locator("textarea[name$=_text]").fill("TEST staging notice wording.");
  await save(page);
  await expect(page.getByTestId("preview-mobile-body")).toContainText("TEST staging notice wording.");
  await shot(page, "1-editor-previews");
  expect(await status(guest)).toBe(404);
  await step(page, "Send for review");
  await expect(page.getByTestId("page-done")).toHaveText("Sent for review.");

  await login(page, "content-admin");
  await page.goto(EDITOR);
  await expect(page.getByTestId("review-not-yours")).toContainText("only a clinical reviewer can approve it");
  await shot(page, "2-content-admin-cannot-approve");

  await login(page, "content-reviewer");
  await page.goto(EDITOR);
  await step(page, "Approve");
  await expect(page.getByTestId("page-done")).toContainText("Approved.");
  expect(await status(guest)).toBe(404);

  await login(page, "content-admin");
  await page.goto(EDITOR);
  await step(page, "Publish");
  await expect(page.getByTestId("page-done")).toHaveText("Published.");
  await shot(page, "3-published");

  for (const [name, width] of [["phone", 390], ["tablet", 768], ["desktop", 1280]] as const) {
    await guest.setViewportSize({ width, height: 900 });
    const res = await guest.goto(PUBLIC);
    expect(res!.status()).toBe(200);
    await expect(guest.getByTestId("builder-page").locator("h1")).toHaveText("TEST Staging builder page");
    expect(await guest.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await shot(guest, `4-public-${name}`);
  }
  expect(await (await guest.request.get("/sitemap.xml")).text()).toContain(PUBLIC);
  await guest.close();
});

test("builder page on staging: SEO settings, unpublish, republish, archive", async ({ page, browser }) => {
  const guest = await browser.newPage({ baseURL: process.env.STAGING_BASE ?? "http://localhost:3160" });
  expect(await status(guest)).toBe(200);
  await login(page, "seo-manager");
  await page.goto(EDITOR);
  await expect(page.getByTestId("page-edit")).toHaveCount(0);
  const settings = page.getByTestId("builder-settings");
  await settings.getByLabel("Keep this page out of search engines").check();
  await settings.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByTestId("page-done")).toHaveText("Page settings saved.");
  await shot(page, "5-seo-settings");
  expect(await (await guest.request.get("/sitemap.xml")).text()).not.toContain(PUBLIC);
  await page.getByTestId("builder-settings").getByLabel("Keep this page out of search engines").uncheck();
  await page.getByTestId("builder-settings").getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByTestId("page-done")).toHaveText("Page settings saved.");

  await login(page, "content-admin");
  await page.goto(EDITOR);
  await step(page, "Unpublish (take off the site, keep approval)");
  await expect(page.getByTestId("page-done")).toContainText("Unpublished");
  expect(await status(guest)).toBe(404);
  await step(page, "Publish");
  await expect(page.getByTestId("page-done")).toHaveText("Published.");
  expect(await status(guest)).toBe(200);
  // Staging ends clean: the TEST page is archived (off the site, kept with its history).
  await step(page, "Archive (take off the site)");
  await expect(page.getByTestId("page-done")).toContainText("Archived");
  expect(await status(guest)).toBe(404);
  await shot(page, "6-archived");
  await guest.close();
});

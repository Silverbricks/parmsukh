// P5 operational acceptance on STAGING (owner command 18 Dec 2026), never production. Real role accounts (the staging
// TEST writer, content administrator and content reviewer) walk the whole journey while the public site is checked at
// every stage: write → editorial review → clinical review → publish → read → correct (re-reviewed) → withdraw; and the
// homepage draft → preview → publish → roll back. Fictional TEST content only; the homepage ends as it started.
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
const TITLE = "TEST Staging journey – drinking water";
test.describe.configure({ mode: "serial" });

// Copies new mails from the staging sandbox; each is saved under the local time it was first seen, so the sign-in
// helper's "newer than the click" rule works whatever the server clock says. Only TEST addresses receive mail there.
const seen = new Set<string>();
let timer: NodeJS.Timeout | undefined;
const PY = "import json,os;d='/var/lib/docker/volumes/parmsukh-staging_staging-sandbox/_data/mail';f=sorted(os.listdir(d))[-15:] if os.path.isdir(d) else [];print(json.dumps([[n,open(os.path.join(d,n)).read()] for n in f]))";
function syncMail() {
  execFile("ssh", ["-i", KEY, "-o", "BatchMode=yes", HOST, `python3 -c "${PY}"`], { maxBuffer: 1 << 24 }, (err, out) => {
    if (err) return;
    for (const [name, body] of JSON.parse(out) as [string, string][]) {
      if (seen.has(name)) continue;
      seen.add(name);
      fs.writeFileSync(path.join(MAIL, `${Date.now()}-${name.replace(/[^a-z0-9.]/gi, "_")}`), body);
    }
  });
}
test.beforeAll(async () => {
  expect(PASSWORD.length, "STAGING_TEST_PASSWORD").toBeGreaterThanOrEqual(12);
  fs.mkdirSync(MAIL, { recursive: true });
  fs.mkdirSync(SHOTS, { recursive: true });
  // Mails already there are not new: mark them seen without copying.
  await new Promise<void>((resolve) => execFile("ssh", ["-i", KEY, "-o", "BatchMode=yes", HOST, `python3 -c "${PY}"`], { maxBuffer: 1 << 24 }, (_, out) => {
    for (const [name] of JSON.parse(out || "[]") as [string, string][]) seen.add(name);
    resolve();
  }));
  timer = setInterval(syncMail, 1500);
});
test.afterAll(() => clearInterval(timer));

const errors: string[] = [];
// Each role signs in once (password + second step) and its session is reused afterwards, as in the browser suite:
// all tunnelled requests come from one address, and staff sign-in allows 10 attempts per address in 15 minutes.
// The server re-checks every reused session, so an ended one leads to a full sign-in.
async function login(page: Page, who: "content-writer" | "content-admin" | "content-reviewer") {
  await staffLogin(page, `test-${who}@example.com`, who, /\/admin/, PASSWORD);
}
const wf = (page: Page) => page.getByTestId("knowledge-workflow");
const status = (page: Page) => page.getByTestId("knowledge-status");
async function decide(page: Page, button: string, note?: string) {
  const form = wf(page).locator("form", { has: page.getByRole("button", { name: button, exact: true }) });
  if (note) await form.locator("textarea").fill(note);
  await form.getByRole("button", { name: button, exact: true }).click();
}
async function publicCheck(page: Page, slug: string, expected: "missing" | "live" | "withdrawn") {
  const res = await page.request.get(`/blogs/${slug}`);
  const html = await res.text();
  const list = await (await page.request.get("/blogs")).text();
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  if (expected === "missing") expect(res.status()).toBe(404);
  if (expected === "live") expect([res.status(), html.includes("BlogPosting")]).toEqual([200, true]);
  if (expected === "withdrawn") expect([res.status(), html.includes("This post has been withdrawn")]).toEqual([200, true]);
  expect(list.includes(`/blogs/${slug}"`)).toBe(expected === "live");
  expect(sitemap.includes(`/blogs/${slug}<`)).toBe(expected === "live");
}
let postUrl = "", slug = "";

test("blog: writer → editorial review → clinical review → publish, with the public site checked at each stage", async ({ page }) => {
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${page.url()}: ${m.text()}`); });
  await login(page, "content-writer");
  await page.goto("/admin/knowledge/new?system=BLOG");
  await page.fill("input[name=title]", TITLE);
  await page.selectOption("select[name=categoryId]", { label: "Nutrition" });
  await page.fill("textarea[name=summary]", "Fictional TEST post on staging: why drinking water through the day helps.");
  await page.fill("textarea[name=body]", `## Drink through the day\n\n${"Sip water regularly, more in hot weather or when active, and ask a doctor if you have a heart or kidney condition. ".repeat(6)}`);
  await page.fill("textarea[name=references]", "Drinking-water – World Health Organization, 2023. https://www.who.int/news-room/fact-sheets/detail/drinking-water");
  await page.fill("input[name=tags]", "hydration");
  await page.getByRole("button", { name: "Create draft" }).click();
  await expect(page).toHaveURL(/\/admin\/knowledge\/c/);
  postUrl = new URL(page.url()).pathname;
  slug = (await page.locator("text=/\\/blogs\\/test-staging-journey[a-z0-9-]*/").first().innerText()).match(/\/blogs\/([a-z0-9-]+)/)![1];
  await wf(page).getByRole("button", { name: "Submit for editorial review", exact: true }).click();
  await expect(status(page)).toHaveText("Editorial review");
  await publicCheck(page, slug, "missing");

  await login(page, "content-admin");
  await page.goto(postUrl);
  await expect(wf(page).getByRole("button", { name: "Approve", exact: true })).toHaveCount(0);
  await decide(page, "Pass editorial review", "Staging journey: wording and source checked.");
  await expect(status(page)).toHaveText("Clinical review");
  await publicCheck(page, slug, "missing");

  await login(page, "content-reviewer");
  await page.goto(postUrl);
  await decide(page, "Approve");
  await expect(status(page)).toHaveText("Approved");
  await publicCheck(page, slug, "missing");

  await login(page, "content-admin");
  await page.goto(postUrl);
  await wf(page).getByRole("button", { name: "Publish", exact: true }).click();
  await expect(status(page)).toHaveText("Published");
  await publicCheck(page, slug, "live");
  await page.goto(`/blogs/${slug}`);
  await expect(page.getByTestId("article-meta")).toContainText("Written by: TEST Content Writer");
  await expect(page.getByTestId("article-meta")).toContainText("Medically reviewed by: TEST Content Reviewer");
  for (const [w, name] of [[375, "phone"], [768, "tablet"], [1280, "desktop"]] as const) {
    await page.setViewportSize({ width: w, height: 900 });
    for (const [p, n] of [[`/blogs/${slug}`, "post"], ["/blogs", "list"]] as const) {
      await page.goto(p);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${p} ${w}`).toBe(true);
      await page.screenshot({ path: `${SHOTS}/blog-${n}-${name}.png`, fullPage: false });
    }
  }
  await page.setViewportSize({ width: 1280, height: 900 });
});

test("blog: correction re-reviewed by both reviewers and republished; then withdrawn with a public reason", async ({ page }) => {
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${page.url()}: ${m.text()}`); });
  await login(page, "content-admin");
  await page.goto(postUrl);
  await wf(page).getByRole("button", { name: "Take down to edit", exact: true }).click();
  await expect(status(page)).toHaveText("Draft");
  await publicCheck(page, slug, "missing");

  await login(page, "content-writer");
  await page.goto(postUrl);
  await page.fill("textarea[name=correctionNote]", "TEST correction: we added advice for people with kidney conditions.");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Draft saved.")).toBeVisible();
  await wf(page).getByRole("button", { name: "Submit for editorial review", exact: true }).click();
  await expect(status(page)).toHaveText("Editorial review");
  await login(page, "content-admin");
  await page.goto(postUrl);
  await decide(page, "Pass editorial review");
  await expect(status(page)).toHaveText("Clinical review");
  await login(page, "content-reviewer");
  await page.goto(postUrl);
  await decide(page, "Approve");
  await expect(status(page)).toHaveText("Approved");
  await login(page, "content-admin");
  await page.goto(postUrl);
  await wf(page).getByRole("button", { name: "Publish", exact: true }).click();
  await expect(status(page)).toHaveText("Published");
  await publicCheck(page, slug, "live");
  await page.goto(`/blogs/${slug}`);
  await expect(page.getByTestId("blog-correction")).toContainText("TEST correction");
  await page.screenshot({ path: `${SHOTS}/blog-post-corrected.png` });

  await page.goto(postUrl);
  await decide(page, "Withdraw from the site", "TEST: staging journey finished.");
  await expect(status(page)).toHaveText("Archived");
  await publicCheck(page, slug, "withdrawn");
  await page.goto(`/blogs/${slug}`);
  await page.screenshot({ path: `${SHOTS}/blog-post-withdrawn.png` });
  await page.goto("/admin/blog");
  await expect(page.getByTestId("blog-withdrawn-list")).toContainText("staging journey finished");
  await expect(page.getByTestId("blog-ai-assistant")).toContainText("Off");
});

test("homepage: draft hidden from visitors, preview, publish, roll back to the version before; ends as it started", async ({ page }) => {
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${page.url()}: ${m.text()}`); });
  const order = () => page.locator("[data-home-section]").evaluateAll((els) => els.map((e) => e.getAttribute("data-home-section")));
  await page.goto("/");
  const before = await order();
  await login(page, "content-admin");
  await page.goto("/admin/homepage");
  await expect(page.getByTestId("home-draft-status")).toContainText("No draft");
  const form = page.getByTestId("homepage-layout");
  await form.getByLabel("Position: From the store").selectOption("2");
  await form.getByRole("button", { name: "Save draft" }).click();
  await expect(form).toContainText("Draft saved.");
  await page.goto("/");
  expect(await order()).toEqual(before);
  await page.goto("/admin/homepage/preview");
  const previewed = await order();
  expect(previewed[1]).toBe("shop");
  await page.screenshot({ path: `${SHOTS}/homepage-preview.png` });
  await page.goto("/admin/homepage");
  await page.getByTestId("home-draft-status").getByRole("button", { name: "Publish draft" }).click();
  await expect(page.getByTestId("home-draft-status")).toContainText("No draft");
  await page.goto("/");
  expect(await order()).toEqual(previewed);
  await page.goto("/admin/homepage");
  await page.getByTestId("home-history").locator("li").first().getByRole("button", { name: "Restore this version" }).click();
  await expect(page.getByTestId("home-history").locator("li").first()).toContainText("From the store · Ways to get started");
  await page.goto("/");
  expect(await order()).toEqual(before);
  for (const [w, name] of [[375, "phone"], [768, "tablet"], [1280, "desktop"]] as const) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `/ ${w}`).toBe(true);
    await page.screenshot({ path: `${SHOTS}/homepage-${name}.png` });
  }
});

test("no browser console errors on the pages visited", async () => {
  expect(errors).toEqual([]);
});

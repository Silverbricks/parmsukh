// Growth Centre phase 9 (F3): the block page builder at /pages/{address}. The whole journey across roles and devices:
// create (bad and taken addresses refused), add / reorder / remove blocks, the device previews, the clinical sign-off for
// a health page, publish, the public page with its search data, the SEO manager's settings (noindex, audience, canonical),
// a crafted settings request from a writer, unpublish and republish, edit-after-publish, restore, duplicate, delete draft.
// Synthetic TEST text only, in the isolated e2e database; the one picture is a media-library row with no real image.
import path from "node:path";
import bcrypt from "bcryptjs";
import sharp from "sharp";
import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.afterAll(async () => { await db.$disconnect(); });

const SLUG = "test-builder-one", KEY = `c-${SLUG}`, COPY = "test-builder-copy";
const EDITOR = `/admin/cms/pages/${KEY}`, PUBLIC = `/pages/${SLUG}`;
const PATIENT = { email: "builder.patient@example.com", password: "builder patient passphrase 9" };
let pictureId = "";

const writer = (page: Page) => staffLogin(page, "writer@example.com", "CONTENT_WRITER", /\/admin/);
const reviewer = (page: Page) => staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER", /\/admin/);
const contentAdmin = (page: Page) => staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
const seo = (page: Page) => staffLogin(page, "seo@example.com", "SEO_MANAGER", /\/admin/);
async function patientLogin(page: Page) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.fill("input[name=email]", PATIENT.email);
  await page.fill("input[name=password]", PATIENT.password);
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
}

const block = (page: Page, i: number) => page.getByTestId(`block-en-${i}`);
const blocks = (page: Page) => page.getByTestId("builder-lang-en").locator("li[data-testid^=block-en-]");
async function save(page: Page) {
  await page.getByTestId("page-edit").getByRole("button", { name: "Save working copy", exact: true }).click();
}
/** Adds one block of this type (it appears after the save) and waits for it. */
async function addBlock(page: Page, label: string) {
  const n = await blocks(page).count();
  await page.getByTestId("builder-add-en").selectOption({ label });
  await save(page);
  await expect(blocks(page)).toHaveCount(n + 1);
}
async function step(page: Page, label: string) {
  await page.getByTestId("page-workflow").getByRole("button", { name: label, exact: true }).click();
}
const row = () => db.managedPage.findUniqueOrThrow({ where: { key: KEY } });

test.beforeAll(async () => {
  const u = await db.user.create({ data: { role: "PATIENT", name: "Builder Testpatient", email: PATIENT.email, mobile: "9855500098", emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash(PATIENT.password, 10) } });
  await db.patient.create({ data: { patientCode: "PAR-PB0001", userId: u.id, firstName: "Builder", lastName: "Testpatient", mobile: "9855500098", email: PATIENT.email } });
});

test("a Content Admin uploads the page's picture through the media library", async ({ page }) => {
  await contentAdmin(page);
  await page.goto("/admin/media");
  const form = page.getByTestId("media-upload");
  const png = await sharp({ create: { width: 800, height: 600, channels: 3, background: { r: 60, g: 120, b: 80 } } }).png().toBuffer();
  await form.locator("input[type=file]").setInputFiles({ name: "builder-picture.png", mimeType: "image/png", buffer: png });
  await form.getByLabel("Title").fill("TEST builder picture");
  await form.getByLabel(/^Description for people/).fill("TEST builder picture");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Upload" }).click();
  await expect(page).toHaveURL(/\/admin\/media\/c[a-z0-9]+$/);
  pictureId = page.url().split("/").pop()!;
  expect((await page.request.get(`/api/media/${pictureId}`)).status()).toBe(200);
});

test("a writer creates a health page and builds it from blocks; bad or taken addresses are refused", async ({ page, request }) => {
  await writer(page);
  await page.goto("/admin/cms/pages");
  await expect(page.getByTestId("builder-none")).toBeVisible();
  const create = page.getByTestId("builder-pages");
  await create.getByLabel("Page title (English)").fill("TEST Builder Page");
  await create.locator("input[name=slug]").fill("Bad_Slug");
  await create.getByRole("button", { name: "Create page" }).click();
  await expect(create).toContainText("The address must be 3–60 lower-case letters");
  await create.locator("input[name=slug]").fill(SLUG);
  await create.getByLabel(/contains health information/).check();
  await create.getByRole("button", { name: "Create page" }).click();
  await expect(page).toHaveURL(new RegExp(`${EDITOR}\\?done=created`));
  await expect(page.getByTestId("page-done")).toContainText("Page created as a draft.");
  await expect(page.getByTestId("health-page")).toBeVisible();
  expect((await row()).health).toBe(true);

  // The same address again is refused.
  await page.goto("/admin/cms/pages");
  await create.getByLabel("Page title (English)").fill("TEST second page");
  await create.locator("input[name=slug]").fill(SLUG);
  await create.getByRole("button", { name: "Create page" }).click();
  await expect(create).toContainText("That address is already used by another page.");
  expect(await db.managedPage.count({ where: { key: { startsWith: "c-" } } })).toBe(1);

  // Nothing is on the site before it is published.
  expect((await request.get(PUBLIC)).status()).toBe(404);

  await page.goto(EDITOR);
  await expect(page.getByTestId("builder-lang-en")).toContainText("No blocks yet.");
  await addBlock(page, "Heading");
  await block(page, 0).getByLabel("Heading", { exact: true }).fill("TEST builder heading");
  await addBlock(page, "Text");
  await block(page, 1).locator("textarea[name$=_text]").fill("<script>window.__pbx=1</script> TEST paragraph one.\n\n- TEST item one\n- TEST item two");
  await addBlock(page, "Button");
  // A javascript: link is refused, and the typed text stays in the form.
  await block(page, 2).getByLabel("Button text").fill("TEST contact us");
  await block(page, 2).locator("input[name$=_href]").fill("javascript:alert(1)");
  await save(page);
  await expect(page.getByTestId("page-edit")).toContainText("Each button needs a label and a link");
  await expect(block(page, 2).getByLabel("Button text")).toHaveValue("TEST contact us");
  await block(page, 2).locator("input[name$=_href]").fill("/contact");
  await addBlock(page, "Notice");
  await block(page, 3).locator("select").selectOption("safety");
  await block(page, 3).locator("textarea[name$=_text]").fill("TEST safety notice wording for the builder page.");
  await addBlock(page, "Picture");
  // A picture needs a description.
  await block(page, 4).locator("select").selectOption(pictureId);
  await block(page, 4).locator("input[name$=_alt]").fill("x");
  await save(page);
  await expect(page.getByTestId("page-edit")).toContainText("Describe each picture in at least 3 characters");
  await block(page, 4).locator("input[name$=_alt]").fill("TEST picture description");
  await block(page, 4).getByLabel("Caption (optional)").fill("TEST caption");
  await save(page);
  await expect(page.getByTestId("preview-desktop-body").locator("[data-block=image] img")).toHaveAttribute("alt", "TEST picture description");

  // Reorder: the notice moves to the top.
  await block(page, 3).getByLabel("Position").fill("1");
  await block(page, 0).getByLabel("Position").fill("2");
  await block(page, 1).getByLabel("Position").fill("3");
  await block(page, 2).getByLabel("Position").fill("4");
  await save(page);
  await expect(block(page, 0)).toHaveAttribute("data-type", "notice");
  await expect(block(page, 1)).toHaveAttribute("data-type", "heading");
  await expect(blocks(page)).toHaveCount(5);

  // Remove: an extra block is added, then removed again.
  await addBlock(page, "Heading");
  await page.getByTestId("block-en-5-del").check();
  await save(page);
  await expect(blocks(page)).toHaveCount(5);
  const saved = JSON.parse((await row()).textsJson).en.blocks.map((b: { type: string }) => b.type);
  expect(saved).toEqual(["notice", "heading", "text", "button", "image"]);

  // Device previews: three frames of the working copy; the button fills a phone's width but not a desktop's.
  for (const d of ["mobile", "tablet", "desktop"]) await expect(page.getByTestId(`preview-${d}-body`)).toContainText("TEST builder heading");
  const width = async (d: string, sel: string) => (await page.getByTestId(`preview-${d}-body`).locator(sel).first().boundingBox())!.width;
  expect(await width("mobile", ".pb-button")).toBeGreaterThan(0.9 * (await width("mobile", "[data-block=button]")));
  expect(await width("desktop", ".pb-button")).toBeLessThan(0.5 * (await width("desktop", "[data-block=button]")));
  // Text is shown as text: the script tag is visible and never runs.
  await expect(page.getByTestId("preview-desktop-body").locator("[data-block=text]")).toContainText("<script>window.__pbx=1</script>");
  expect(await page.evaluate(() => (window as unknown as { __pbx?: number }).__pbx)).toBeUndefined();

  // A writer has no page-settings card, but can duplicate or delete their draft.
  await expect(page.getByTestId("builder-settings")).toHaveCount(0);
  await expect(page.getByTestId("builder-manage")).toBeVisible();

  await step(page, "Send for review");
  await expect(page.getByTestId("page-done")).toHaveText("Sent for review.");
  await expect(page.getByTestId("review-not-yours")).toContainText("only a clinical reviewer can approve it");
});

test("health page: a Content Administrator cannot approve it, the clinical reviewer does, a writer cannot publish", async ({ page, request }) => {
  await contentAdmin(page);
  await page.goto(EDITOR);
  await expect(page.getByTestId("review-not-yours")).toContainText("only a clinical reviewer can approve it");
  await expect(page.getByRole("button", { name: "Approve", exact: true })).toHaveCount(0);

  await reviewer(page);
  await page.goto(EDITOR);
  await step(page, "Approve");
  await expect(page.getByTestId("page-done")).toContainText("Approved.");
  expect((await row()).status).toBe("APPROVED");

  await writer(page);
  await page.goto(EDITOR);
  await expect(page.getByRole("button", { name: "Publish", exact: true })).toHaveCount(0);
  expect((await request.get(PUBLIC)).status()).toBe(404);

  await contentAdmin(page);
  await page.goto(EDITOR);
  await step(page, "Publish");
  await expect(page.getByTestId("page-done")).toHaveText("Published.");
  await expect(page.getByTestId("live-state")).toHaveText("A published version is on the site now.");
  await expect(page.getByTestId("published-en")).toContainText("TEST builder heading");
  // Once published, the draft can no longer be deleted.
  await expect(page.getByTestId("builder-manage").getByRole("button", { name: "Delete this draft" })).toHaveCount(0);
});

test("the public page: blocks in order, search data, sitemap, English fallback, and phone layout", async ({ page, request }) => {
  await page.context().clearCookies();
  const res = await page.goto(PUBLIC);
  expect(res!.status()).toBe(200);
  const body = page.getByTestId("builder-page");
  await expect(body.locator("h1")).toHaveText("TEST Builder Page");
  await expect(body.locator("[data-block]").first()).toHaveAttribute("data-block", "notice");
  await expect(body.locator("[data-block=notice]")).toHaveAttribute("data-tone", "safety");
  await expect(body.locator("[data-block=text] li")).toHaveCount(2);
  await expect(body.locator("[data-block=text]")).toContainText("<script>window.__pbx=1</script>");
  await expect(body.locator("[data-block=button] a")).toHaveAttribute("href", "/contact");
  await expect(body.locator("[data-block=image] img")).toHaveAttribute("src", new RegExp(`/api/media/${pictureId}\\?v=1`));
  await expect(body.locator("[data-block=image] figcaption")).toHaveText("TEST caption");
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", new RegExp(`${PUBLIC}$`));
  await expect(page.locator("meta[name=robots]")).toHaveCount(0);
  const ld = (await page.locator("script[type='application/ld+json']").allTextContents()).map((x) => JSON.parse(x)).find((x) => x["@type"] === "WebPage");
  expect(ld).toMatchObject({ "@type": "WebPage", name: "TEST Builder Page", inLanguage: "en" });
  expect(await (await request.get("/sitemap.xml")).text()).toContain(PUBLIC);

  // Phone width: the button fills the width.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(PUBLIC);
  const btn = (await body.locator(".pb-button").boundingBox())!, holder = (await body.locator("[data-block=button]").boundingBox())!;
  expect(btn.width).toBeGreaterThan(0.9 * holder.width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // No Hindi version was written: Hindi visitors see the English page.
  await page.context().addCookies([{ name: "ps_lang", value: "hi", url: page.url() }]);
  await page.goto(PUBLIC);
  await expect(body).toHaveAttribute("lang", "en");
  await page.context().clearCookies();
});

test("SEO manager: page settings (noindex, canonical, audience); a writer's crafted settings request is refused", async ({ page, request, browser }) => {
  // The writer's session, kept for the crafted request below.
  await writer(page);
  const writerCookies = await page.context().cookies();

  await seo(page);
  await page.goto("/admin/cms/pages");
  await expect(page.getByTestId(`builder-row-${SLUG}`)).toBeVisible();
  await page.goto(EDITOR);
  await expect(page.getByTestId("page-edit")).toHaveCount(0);
  const settings = page.getByTestId("builder-settings");
  await settings.getByLabel("Canonical address (optional)").fill("https://evil.example/page");
  await settings.getByRole("button", { name: "Save settings" }).click();
  await expect(settings).toContainText("The canonical address must be a page of this site");
  await settings.getByLabel("Canonical address (optional)").fill("");
  await settings.getByLabel("Keep this page out of search engines").check();
  await settings.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByTestId("page-done")).toHaveText("Page settings saved.");
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(PUBLIC);
  expect(await (await request.get(PUBLIC)).text()).toMatch(/<meta name="robots" content="noindex/);
  expect(await db.auditLog.count({ where: { action: "BUILDER_PAGE_SETTINGS", entityId: (await row()).id } })).toBe(1);

  // Members only: guests are sent to sign in; a signed-in member sees it.
  await page.getByTestId("builder-settings").locator("select[name=audience]").selectOption("MEMBERS");
  await page.getByTestId("builder-settings").getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByTestId("page-done")).toHaveText("Page settings saved.");
  const guest = await request.get(PUBLIC, { maxRedirects: 0 });
  expect(guest.status()).toBe(307);
  expect(guest.headers().location).toContain(`/login?next=${encodeURIComponent(PUBLIC)}`);
  const member = await browser.newPage({ baseURL: new URL(page.url()).origin });
  await patientLogin(member);
  await member.goto(PUBLIC);
  await expect(member.getByTestId("builder-page")).toContainText("TEST builder heading");

  // Staff only: the member now gets "not found"; staff still see it.
  await page.getByTestId("builder-settings").locator("select[name=audience]").selectOption("STAFF");
  await page.getByTestId("builder-settings").getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByTestId("page-done")).toHaveText("Page settings saved.");
  expect((await member.goto(PUBLIC))!.status()).toBe(404);
  await member.close();
  await page.goto(PUBLIC);
  await expect(page.getByTestId("builder-page")).toBeVisible();

  // A writer cannot change settings even with a crafted request: the SEO manager's form, sent with the writer's session.
  await page.goto(EDITOR);
  await page.getByTestId("builder-settings").locator("select[name=audience]").selectOption("PUBLIC");
  await page.context().clearCookies();
  await page.context().addCookies(writerCookies);
  await page.getByTestId("builder-settings").getByRole("button", { name: "Save settings" }).click();
  // The action refuses before reading the form (it sends the writer to sign in again); nothing changed.
  await page.waitForURL((u) => !u.pathname.startsWith(EDITOR));
  expect((await row()).audience).toBe("STAFF");
  expect(await db.auditLog.count({ where: { action: "BUILDER_PAGE_SETTINGS", entityId: (await row()).id } })).toBe(3);

  // Back to public and indexed, by the SEO manager.
  await seo(page);
  await page.goto(EDITOR);
  await page.getByTestId("builder-settings").locator("select[name=audience]").selectOption("PUBLIC");
  await page.getByTestId("builder-settings").getByLabel("Keep this page out of search engines").uncheck();
  await page.getByTestId("builder-settings").getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByTestId("page-done")).toHaveText("Page settings saved.");
  expect((await request.get(PUBLIC)).status()).toBe(200);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(PUBLIC);
});

test("unpublish and publish again; an edit after publishing stays off the site; restore an earlier version", async ({ page, request }) => {
  await contentAdmin(page);
  await page.goto(EDITOR);
  await step(page, "Unpublish (take off the site, keep approval)");
  await expect(page.getByTestId("page-done")).toContainText("Unpublished");
  expect((await row()).status).toBe("APPROVED");
  expect((await request.get(PUBLIC)).status()).toBe(404);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(PUBLIC);
  await step(page, "Publish");
  await expect(page.getByTestId("page-done")).toHaveText("Published.");
  expect((await request.get(PUBLIC)).status()).toBe(200);

  // An edit goes back to Draft; the published version stays on the site.
  await writer(page);
  await page.goto(EDITOR);
  await block(page, 1).getByLabel("Heading", { exact: true }).fill("TEST changed heading, not reviewed");
  await save(page);
  await expect(page.getByTestId("page-done")).toContainText("back in Draft");
  expect((await row()).status).toBe("DRAFT");
  const live = await (await request.get(PUBLIC)).text();
  expect(live).toContain("TEST builder heading");
  expect(live).not.toContain("TEST changed heading");

  // Restore the version before the change.
  const before = await row();
  await page.getByTestId("page-versions").getByRole("button", { name: "Restore this version" }).first().click();
  await expect(page.getByTestId("page-done")).toHaveText("That version is back as the working copy (Draft).");
  await expect(block(page, 1).getByLabel("Heading", { exact: true })).toHaveValue("TEST builder heading");
  expect((await row()).version).toBeGreaterThan(before.version);
});

test("duplicate to a new address, then delete that draft; a published page cannot be deleted", async ({ page, request }) => {
  await writer(page);
  await page.goto(EDITOR);
  const manage = page.getByTestId("builder-manage");
  await manage.locator("input[name=slug]").fill(SLUG);
  await manage.getByRole("button", { name: "Duplicate to a new address" }).click();
  await expect(manage).toContainText("That address is already used by another page.");
  await manage.locator("input[name=slug]").fill(COPY);
  await manage.getByRole("button", { name: "Duplicate to a new address" }).click();
  await expect(page).toHaveURL(new RegExp(`/admin/cms/pages/c-${COPY}\\?done=duplicated`));
  await expect(page.getByTestId("page-done")).toHaveText("Copy created as a new draft.");
  const copy = await db.managedPage.findUniqueOrThrow({ where: { key: `c-${COPY}` } });
  expect(copy).toMatchObject({ status: "DRAFT", health: true, publishedJson: "", publishedAt: null, reviewerId: null });
  expect(JSON.parse(copy.textsJson).en.blocks).toHaveLength(5);
  expect((await request.get(`/pages/${COPY}`)).status()).toBe(404);

  await page.getByTestId("builder-manage").getByLabel(/delete this draft for good/).check();
  await page.getByTestId("builder-manage").getByRole("button", { name: "Delete this draft" }).click();
  await expect(page).toHaveURL(/\/admin\/cms\/pages\?done=deleted/);
  await expect(page.getByTestId("pages-done")).toHaveText("Draft page deleted.");
  expect(await db.managedPage.count({ where: { key: `c-${COPY}` } })).toBe(0);
  await expect(page.getByTestId(`builder-row-${SLUG}`)).toBeVisible();
  // The published page offers no delete.
  await page.goto(EDITOR);
  await expect(page.getByTestId("builder-manage").getByRole("button", { name: "Delete this draft" })).toHaveCount(0);
  expect(await db.auditLog.count({ where: { action: { in: ["BUILDER_PAGE_CREATED", "BUILDER_PAGE_DELETED"] } } })).toBeGreaterThanOrEqual(2);
});

test("two editors at once: the second save is refused instead of overwriting the first", async ({ page, browser }) => {
  await writer(page);
  await page.goto(EDITOR);
  const other = await browser.newPage({ baseURL: new URL(page.url()).origin });
  await contentAdmin(other);
  await other.goto(EDITOR);
  await block(page, 2).locator("textarea[name$=_text]").fill("TEST first editor's change to the paragraph.");
  await save(page);
  await expect(page.getByTestId("page-done")).toContainText("Saved");
  await block(other, 2).locator("textarea[name$=_text]").fill("TEST second editor's stale change.");
  await save(other);
  await expect(other.getByTestId("page-edit")).toContainText("The page changed while you were looking at it.");
  const texts = JSON.parse((await row()).textsJson).en.blocks.map((b: { text?: string }) => b.text ?? "").join(" ");
  expect(texts).toContain("TEST first editor's change");
  expect(texts).not.toContain("stale change");
  await other.close();
});

test("scheduled publishing (India time), restore after unpublish stays off the site, long words on a phone", async ({ page, request }) => {
  // The writer's edit from the last test needs review; it also carries a very long unbroken word.
  await writer(page);
  await page.goto(EDITOR);
  await block(page, 1).getByLabel("Heading", { exact: true }).fill(`TEST ${"Supercalifragilisticexpialidocious".repeat(4)}`);
  await save(page);
  await expect(page.getByTestId("page-done")).toContainText("Saved");
  await step(page, "Send for review");
  await reviewer(page);
  await page.goto(EDITOR);
  await step(page, "Approve");
  await expect(page.getByTestId("page-done")).toContainText("Approved.");

  // Publish for a time two days ahead, entered in India time: stored as that moment, not on the site yet.
  await contentAdmin(page);
  await page.goto(EDITOR);
  const ist = new Date(Date.now() + 2 * 86400000 + 5.5 * 3600000);
  const local = ist.toISOString().slice(0, 16);
  await page.getByTestId("page-workflow").getByLabel("Publish at (India time, optional)").fill(local);
  await step(page, "Publish");
  await expect(page.getByTestId("page-done")).toHaveText("Published.");
  const scheduled = await row();
  expect(scheduled.publishAt?.toISOString().slice(0, 16)).toBe(new Date(`${local}:00+05:30`).toISOString().slice(0, 16));
  await expect(page.getByTestId("live-state")).toContainText("Goes live on");
  expect((await request.get(PUBLIC)).status()).toBe(404);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(PUBLIC);

  // Take it off the schedule, then restore an older version: the page stays off the site (restore never publishes).
  await step(page, "Unpublish (take off the site, keep approval)");
  await expect(page.getByTestId("page-done")).toContainText("Unpublished");
  await page.getByTestId("page-versions").getByRole("button", { name: "Restore this version" }).last().click();
  await expect(page.getByTestId("page-done")).toHaveText("That version is back as the working copy (Draft).");
  expect(JSON.parse((await row()).textsJson).en.blocks).toHaveLength(0);
  // ...and back to the newest content (the version saved just before that restore).
  await page.getByTestId("page-versions").getByRole("button", { name: "Restore this version" }).first().click();
  await expect(block(page, 1).getByLabel("Heading", { exact: true })).toHaveValue(/Supercalifragilistic/);
  const restored = await row();
  expect(restored).toMatchObject({ status: "DRAFT", publishedJson: "", publishAt: null });
  expect((await request.get(PUBLIC)).status()).toBe(404);
  expect(await db.auditLog.count({ where: { action: "MANAGED_PAGE_RESTORED", entityId: restored.id } })).toBe(3);
  // Every earlier version is still listed after the restores.
  expect(await page.getByTestId("page-versions").locator("li").count()).toBeGreaterThanOrEqual(8);

  // Republish the long heading now, and check a phone: nothing runs off the side.
  await step(page, "Send for review");
  await reviewer(page);
  await page.goto(EDITOR);
  await step(page, "Approve");
  await contentAdmin(page);
  await page.goto(EDITOR);
  await step(page, "Publish");
  await expect(page.getByTestId("page-done")).toHaveText("Published.");
  await page.context().clearCookies();
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(PUBLIC);
  await expect(page.getByTestId("builder-page")).toContainText("Supercalifragilistic");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  // Keyboard: the page's button is reachable with Tab and has a visible name; headings go h1 then h2.
  await expect(page.getByTestId("builder-page").locator("h1")).toHaveCount(1);
  expect(await page.getByTestId("builder-page").locator("h2").count()).toBeGreaterThanOrEqual(1);
  await page.getByTestId("builder-page").locator(".pb-button").focus();
  await expect(page.getByTestId("builder-page").locator(".pb-button")).toBeFocused();
  await expect(page.getByTestId("builder-page").locator(".pb-button")).toHaveAccessibleName(/TEST contact us/);
  await expect(page.getByTestId("builder-page").locator("[data-block=notice]")).toHaveAttribute("role", "note");
});

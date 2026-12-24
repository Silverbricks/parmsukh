// Addendum AD phase 6: managed pages (draft → review → approve → publish → archive, per-language approval, the clinical
// sign-off for the emergency information page, versions and restore), central content search with permission
// filtering, bulk article steps through the normal rules, and PDF documents in the media library.
// Synthetic TEST text only, in the isolated e2e database; no emergency or spiritual content is invented (placeholder text).
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.afterAll(async () => { await db.$disconnect(); });

const writer = (page: Page) => staffLogin(page, "writer@example.com", "CONTENT_WRITER", /\/admin/);
const reviewer = (page: Page) => staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER", /\/admin/);
const contentAdmin = (page: Page) => staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
const pdf = (body: string) => Buffer.from(`%PDF-1.4\n1 0 obj << /Type /Catalog ${body} >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF\n`, "latin1");

async function step(page: Page, label: string, check?: (form: ReturnType<Page["locator"]>) => Promise<void>) {
  const form = page.getByTestId("page-workflow").locator("form").filter({ has: page.getByRole("button", { name: label, exact: true }) });
  if (check) await check(form);
  await form.getByRole("button", { name: label, exact: true }).click();
}

test("the About page: writer drafts, reviewer approves English only, Content Admin publishes; edits stay off the site until published", async ({ page }) => {
  await writer(page);
  await page.goto("/admin/cms/pages");
  await expect(page.getByTestId("managed-page-row-ABOUT")).toContainText("Not started");
  await page.goto("/admin/cms/pages/ABOUT");
  const edit = page.getByTestId("page-edit");
  await page.getByTestId("page-texts-en").getByLabel("Title").fill("TEST About PARMSUKH");
  await page.getByTestId("page-texts-en").getByLabel("Text").fill("## TEST heading\n\nTEST first version of the about text.\n\n- TEST point one\n- TEST point two");
  await page.getByTestId("page-texts-hi").getByLabel("Title").fill("TEST परिचय");
  await page.getByTestId("page-texts-hi").getByLabel("Text").fill("TEST हिंदी पाठ जो अभी जाँचा नहीं गया है।");
  await edit.getByRole("button", { name: "Save working copy" }).click();
  await expect(page.getByTestId("page-done")).toHaveText("Saved.");
  await step(page, "Send for review");
  await expect(page.getByTestId("page-done")).toHaveText("Sent for review.");
  // The writer cannot approve their own page (no reviewer permission at all).
  await expect(page.getByTestId("review-not-yours")).toContainText("Only a reviewer can approve");
  // Nothing on the site yet.
  await page.goto("/about");
  await expect(page.getByTestId("managed-page-ABOUT")).toHaveCount(0);

  await reviewer(page);
  await page.goto("/admin/cms/pages/ABOUT");
  await step(page, "Approve", async (f) => { await expect(f.getByTestId("approve-hi")).not.toBeChecked(); });
  await expect(page.getByTestId("page-done")).toContainText("Approved.");
  const row = await db.managedPage.findUniqueOrThrow({ where: { key: "ABOUT" } });
  expect(row.status).toBe("APPROVED");
  expect(JSON.parse(row.textsJson).hi.approved).toBe(false);

  await contentAdmin(page);
  await page.goto("/admin/cms/pages/ABOUT");
  await step(page, "Publish");
  await expect(page.getByTestId("page-done")).toHaveText("Published.");
  await expect(page.getByTestId("live-state")).toHaveText("A published version is on the site now.");
  await page.goto("/admin/cms/pages");
  await expect(page.getByTestId("lang-ABOUT-en")).toHaveText("Published");
  await expect(page.getByTestId("lang-ABOUT-hi")).toHaveText("Draft");

  await page.context().clearCookies();
  await page.goto("/about");
  const body = page.getByTestId("managed-page-ABOUT");
  await expect(body).toContainText("TEST first version of the about text.");
  await expect(body.locator("h3")).toHaveText("TEST heading");
  await expect(body.locator("li")).toHaveCount(2);
  // The unapproved Hindi translation never shows: Hindi visitors see the English text.
  await page.context().addCookies([{ name: "ps_lang", value: "hi", url: page.url() }]);
  await page.goto("/about");
  await expect(page.getByTestId("managed-page-ABOUT")).toHaveAttribute("lang", "en");
  await expect(page.getByTestId("managed-page-ABOUT")).not.toContainText("हिंदी पाठ");
  await page.context().clearCookies();

  // A later edit goes back to Draft; the published version stays on the site until a new one is published.
  await writer(page);
  await page.goto("/admin/cms/pages/ABOUT");
  await page.getByTestId("page-texts-en").getByLabel("Text").fill("TEST second version, not yet reviewed, of the about text.");
  await page.getByTestId("page-edit").getByRole("button", { name: "Save working copy" }).click();
  await expect(page.getByTestId("page-done")).toContainText("back in Draft");
  await page.context().clearCookies();
  await page.goto("/about");
  await expect(page.getByTestId("managed-page-ABOUT")).toContainText("TEST first version");
  await expect(page.getByTestId("managed-page-ABOUT")).not.toContainText("second version");

  // Every earlier version is kept, and one can be restored as the working copy.
  await writer(page);
  await page.goto("/admin/cms/pages/ABOUT");
  const versions = page.getByTestId("page-versions");
  await expect(versions.getByRole("button", { name: "Restore this version" }).first()).toBeVisible();
  await versions.getByRole("button", { name: "Restore this version" }).first().click();
  await expect(page.getByTestId("page-done")).toContainText("back as the working copy");
  await expect(page.getByTestId("page-texts-en").getByLabel("Text")).toHaveValue(/TEST first version/);
  const audits = await db.auditLog.findMany({ where: { entity: "ManagedPage", entityId: row.id }, select: { action: true } });
  expect(audits.map((a) => a.action)).toEqual(expect.arrayContaining(["MANAGED_PAGE_SAVED", "MANAGED_PAGE_SUBMIT", "MANAGED_PAGE_APPROVE", "MANAGED_PAGE_PUBLISH", "MANAGED_PAGE_RESTORED"]));

  // Archived by the publisher: off the site at once.
  await contentAdmin(page);
  await page.goto("/admin/cms/pages/ABOUT");
  await step(page, "Archive (take off the site)");
  await expect(page.getByTestId("page-done")).toContainText("Archived");
  await page.context().clearCookies();
  await page.goto("/about");
  await expect(page.getByTestId("managed-page-ABOUT")).toHaveCount(0);
});

test("emergency information: answers not found until published, and only a clinical reviewer can approve it", async ({ page }) => {
  expect((await page.goto("/emergency-information"))?.status()).toBe(404);
  await writer(page);
  await page.goto("/admin/cms/pages/EMERGENCY_INFORMATION");
  await expect(page.getByTestId("health-page")).toBeVisible();
  await page.getByTestId("page-texts-en").getByLabel("Title").fill("TEST Emergency information");
  await page.getByTestId("page-texts-en").getByLabel("Text").fill("TEST placeholder text written only for the automated test.");
  await page.getByTestId("page-edit").getByRole("button", { name: "Save working copy" }).click();
  await expect(page.getByTestId("page-done")).toHaveText("Saved.");
  await step(page, "Send for review");
  await expect(page.getByTestId("page-done")).toHaveText("Sent for review.");

  // A Content Administrator (editorial, no clinical sign-off) is refused.
  await contentAdmin(page);
  await page.goto("/admin/cms/pages/EMERGENCY_INFORMATION");
  await expect(page.getByTestId("review-not-yours")).toContainText("only a clinical reviewer can approve it");
  await expect(page.getByTestId("page-workflow").getByRole("button", { name: "Approve", exact: true })).toHaveCount(0);

  await reviewer(page);
  await page.goto("/admin/cms/pages/EMERGENCY_INFORMATION");
  await step(page, "Approve");
  await expect(page.getByTestId("page-done")).toContainText("Approved.");
  await contentAdmin(page);
  await page.goto("/admin/cms/pages/EMERGENCY_INFORMATION");
  await step(page, "Publish");
  await expect(page.getByTestId("page-done")).toHaveText("Published.");
  await page.context().clearCookies();
  const res = await page.goto("/emergency-information");
  expect(res?.status()).toBe(200);
  await expect(page.getByText("TEST placeholder text written only for the automated test.")).toBeVisible();

  await contentAdmin(page);
  await page.goto("/admin/cms/pages/EMERGENCY_INFORMATION");
  await step(page, "Archive (take off the site)");
  await expect(page.getByTestId("page-done")).toContainText("Archived");
  await page.context().clearCookies();
  expect((await page.goto("/emergency-information"))?.status()).toBe(404);
  expect((await page.goto("/spiritual-protection"))?.status()).toBe(404);
});

test("PDF documents in the media library: screened, downloaded rather than opened, filtered by type", async ({ page }) => {
  await contentAdmin(page);
  await page.goto("/admin/media");
  const form = page.getByTestId("media-upload");
  await form.locator("input[type=file]").setInputFiles({ name: "leaflet.pdf", mimeType: "application/pdf", buffer: pdf("/OpenAction << /S /J#61vaScript /JS (app.alert(1)) >>") });
  await form.getByLabel("Title").fill("TEST Leaflet");
  await form.getByLabel(/^Description for people/).fill("A printable TEST leaflet");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Upload" }).click();
  await expect(form).toContainText("contains scripts, automatic actions or embedded files");
  expect(await db.mediaAsset.count({ where: { title: "TEST Leaflet" } })).toBe(0);

  await form.locator("input[type=file]").setInputFiles({ name: "leaflet.pdf", mimeType: "application/pdf", buffer: pdf("/Pages 2 0 R") });
  await form.getByRole("button", { name: "Upload" }).click();
  await expect(page).toHaveURL(/\/admin\/media\/c[a-z0-9]+$/);
  const id = page.url().split("/").pop()!;
  await expect(page.getByTestId("media-preview")).toHaveText("Open the PDF");
  const asset = await db.mediaAsset.findUniqueOrThrow({ where: { id } });
  expect(asset.kind).toBe("DOCUMENT");
  const res = await page.request.get(`/api/media/${id}`);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toBe("application/pdf");
  expect(res.headers()["content-disposition"]).toMatch(/^attachment; filename="leaflet\.pdf"$/);
  expect(res.headers()["content-security-policy"]).toContain("sandbox");

  // A PDF is replaced only by a PDF.
  const rep = page.getByTestId("media-replace");
  await rep.locator("input[type=file]").setInputFiles({ name: "x.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64") });
  await rep.getByRole("checkbox").check();
  await rep.getByRole("button", { name: "Replace" }).click();
  await expect(rep).toContainText("a PDF by a PDF");

  await page.goto("/admin/media?type=DOCUMENT");
  await expect(page.getByTestId("media-doc")).toHaveCount(await db.mediaAsset.count({ where: { kind: "DOCUMENT" } }));
  await page.goto("/admin/media?type=IMAGE");
  await expect(page.getByTestId("media-doc")).toHaveCount(0);
});

test("central search: titles across content, filtered by what the person may manage", async ({ page }) => {
  await contentAdmin(page);
  await page.goto("/admin/cms/search?q=TEST+Leaflet");
  await expect(page.getByTestId("cms-search-media")).toContainText("TEST Leaflet");
  await page.goto("/admin/cms/search?q=TEST+About");
  await expect(page.getByTestId("cms-search-page")).toContainText("TEST About PARMSUKH");
  // The Content Writer has no media permission: the media library is not searched for them.
  await writer(page);
  await page.goto("/admin/cms/search?q=TEST+Leaflet");
  await expect(page.getByTestId("cms-search-count")).toBeVisible();
  await expect(page.getByTestId("cms-search-media")).toHaveCount(0);
});

test("bulk article steps go through the normal rules, and approval is never offered in bulk", async ({ page }) => {
  const cat = await db.knowledgeCategory.findFirstOrThrow({ where: { system: "HOMOEOPATHY" } });
  const mk = (n: number) => db.knowledgeArticle.create({ data: { slug: `test-bulk-${n}`, categoryId: cat.id, system: "HOMOEOPATHY", title: `TEST Bulk article ${n}`, summary: "TEST summary for the bulk test.", body: "TEST body for the bulk test.", status: "DRAFT" } });
  const a1 = await mk(1), a2 = await mk(2);

  await contentAdmin(page);
  await page.goto("/admin/knowledge?q=TEST+Bulk");
  const bar = page.getByTestId("bulk-bar");
  await expect(bar.locator("select option")).toHaveCount(5);
  expect(await bar.locator("select option[value=APPROVE]").count()).toBe(0);
  const form = page.locator("#bulk-articles");
  await form.getByRole("button", { name: "Apply to selected" }).click();
  await expect(form).toContainText("Choose a step for the selected articles.");
  await bar.locator("select").selectOption("ARCHIVE");
  await form.getByRole("button", { name: "Apply to selected" }).click();
  await expect(form).toContainText("Select at least one article");
  await page.getByTestId("bulk-test-bulk-1").check();
  await page.getByTestId("bulk-test-bulk-2").check();
  await bar.locator("select").selectOption("ARCHIVE");
  await form.getByRole("button", { name: "Apply to selected" }).click();
  await expect(form).toContainText("2 article(s) changed; 0 left unchanged");
  for (const a of [a1, a2]) expect((await db.knowledgeArticle.findUniqueOrThrow({ where: { id: a.id } })).status).toBe("ARCHIVED");

  // Publishing archived drafts does not suit them: both are left as they are.
  await page.goto("/admin/knowledge?q=TEST+Bulk");
  await page.getByTestId("bulk-test-bulk-1").check();
  await page.getByTestId("bulk-test-bulk-2").check();
  await page.getByTestId("bulk-bar").locator("select").selectOption("PUBLISH");
  await page.locator("#bulk-articles").getByRole("button", { name: "Apply to selected" }).click();
  await expect(page.locator("#bulk-articles")).toContainText("0 article(s) changed; 2 left unchanged");
  for (const a of [a1, a2]) expect((await db.knowledgeArticle.findUniqueOrThrow({ where: { id: a.id } })).status).toBe("ARCHIVED");
  expect(await db.auditLog.count({ where: { action: "KNOWLEDGE_BULK_ACTION" } })).toBeGreaterThanOrEqual(2);
});

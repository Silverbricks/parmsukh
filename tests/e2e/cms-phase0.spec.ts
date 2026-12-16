// CMS Phase 0 (owner-approved plan, 15 Dec 2026): Super Admin control centre and grouped menu, the Content Writer role,
// the email delivery log, and restoring a previous version. Synthetic accounts in the isolated e2e database only.
import { expect, test } from "@playwright/test";
import { staffLogin } from "./staff";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });

test.describe.configure({ mode: "serial" });

test("Super Admin dashboard: totals, quick actions, workflow, activity, website health and a grouped menu", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin");
  await expect(page.getByTestId("dash-overview")).toContainText("Welcome, Super Admin");
  await expect(page.getByTestId("dash-tiles").getByRole("link")).toHaveCount(5);
  await expect(page.getByTestId("dash-quick").getByRole("link", { name: "Add medicine or product" })).toBeVisible();
  await expect(page.getByTestId("dash-workflow")).toContainText("Published");
  await expect(page.getByTestId("dash-health")).toContainText("Search titles and descriptions complete");
  await expect(page.getByTestId("dash-activity")).toBeVisible();
  const nav = page.getByTestId("admin-nav");
  for (const g of ["Overview", "Website CMS", "Medicine & store", "Health knowledge", "Customers & enquiries", "SEO & marketing", "Users & roles", "Settings & compliance"]) {
    await expect(nav.getByText(g, { exact: true })).toBeVisible();
  }
  // Groups fold open: the Store group shows its pages once opened.
  await nav.getByText("Medicine & store", { exact: true }).click();
  await expect(nav.getByRole("link", { name: "Products & equipment" })).toBeVisible();
});

test("dashboard figures match the database", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin");
  const inReview = { status: "IN_REVIEW" };
  const expected: Record<string, number> = {
    products: await db.product.count({ where: { kind: "NATURAL", active: true, status: "PUBLISHED", requiresPrescription: false } }),
    knowledge: await db.knowledgeArticle.count({ where: { status: "PUBLISHED" } }),
    orders: await db.order.count(),
    patients: await db.patient.count(),
    approvals: (await Promise.all([
      db.knowledgeArticle.count({ where: inReview }), db.knowledgeFaq.count({ where: inReview }), db.libraryEntry.count({ where: inReview }),
      db.healthCondition.count({ where: inReview }), db.anatomyPage.count({ where: inReview }), db.anatomyDiagram.count({ where: inReview }),
      db.product.count({ where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } } }),
    ])).reduce((a, b) => a + b, 0),
  };
  for (const [k, n] of Object.entries(expected)) {
    const shown = await page.getByTestId(`tile-${k}`).getByTestId("tile-value").innerText();
    expect(Number(shown.replace(/[^0-9]/g, "")), k).toBe(n);
  }
  const published = await db.knowledgeArticle.count({ where: { status: "PUBLISHED" } });
  await expect(page.getByTestId("dash-health")).toContainText(`of ${published} published articles`);
});

test("Email delivery page: set-up check and the delivery log", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/email");
  await expect(page.getByRole("heading", { name: "Email delivery" })).toBeVisible();
  await expect(page.getByTestId("email-config")).toBeVisible();
  // The set-up line follows real results: once the fake Resend has accepted an email it reads as working, before that
  // as not yet confirmed (never "set up" on settings alone)…
  const accepted = await db.emailDelivery.count({ where: { sentAt: { not: null } } });
  const latest = await db.emailDelivery.findFirst({ orderBy: { createdAt: "desc" }, select: { status: true } });
  const expectedHealth = latest?.status === "FAILED" ? "failing" : accepted ? "ok" : "unconfirmed";
  await expect(page.getByTestId("email-health")).toHaveAttribute("data-health", expectedHealth);
  if (expectedHealth === "ok") await expect(page.getByTestId("email-health")).toContainText("Email is working");
  if (expectedHealth === "unconfirmed") await expect(page.getByTestId("email-health")).toContainText("no email has been accepted by Resend yet");
  // …and when the latest attempt was refused (as on the live site with an unverified domain) it says so, with the reason.
  const refused = await db.emailDelivery.create({ data: { tag: "verify_email", toMasked: "t***@example.com", toHash: "test-refused", status: "FAILED", error: "The parmsukh.com domain is not verified.", createdAt: new Date(Date.now() + 3600_000) } });
  try {
    await page.reload();
    await expect(page.getByTestId("email-health")).toHaveAttribute("data-health", "failing");
    await expect(page.getByTestId("email-health")).toContainText("Email is NOT working");
    await expect(page.getByTestId("email-health")).toContainText("The parmsukh.com domain is not verified.");
  } finally {
    await db.emailDelivery.delete({ where: { id: refused.id } });
  }
  await page.reload();
  await expect(page.getByTestId("email-log")).toBeVisible();
  await page.fill("input[name=q]", "nobody@example.com");
  await page.getByRole("button", { name: "Show" }).click();
  await expect(page.getByTestId("email-log")).toContainText("No emails match.");
  await expect(page.getByTestId("email-webhook")).toContainText("Delivery updates from Resend are off");
  // The delivery-update endpoint stays shut until its signing secret is set.
  expect((await page.request.post("/api/webhooks/resend", { data: { type: "email.delivered", data: { email_id: "x" } } })).status()).toBe(503);
});

test("Content Writer: drafts and submits own work only; cannot take live content down, publish, or change site parts", async ({ page }) => {
  await staffLogin(page, "writer@example.com", "CONTENT_WRITER", /\/admin/);
  await page.goto("/admin");
  await expect(page.getByTestId("dash-overview")).toContainText("Welcome, Content Writer");
  await expect(page.getByText("Clinic and store today")).toHaveCount(0);
  await expect(page.getByTestId("admin-nav").getByRole("link", { name: "Banners & posters" })).toHaveCount(0);
  for (const p of ["/admin/banners", "/admin/knowledge/categories", "/admin/conditions/groups", "/admin/staff", "/admin/patients", "/admin/email"]) {
    await page.goto(p);
    await expect(page).not.toHaveURL(new RegExp(`${p}$`));
  }
  // Someone else's published article: read-only, and no button takes it off the site.
  await page.goto("/admin/knowledge?system=LIFESTYLE&q=Handwashing");
  await expect(page.getByRole("link", { name: "Categories" })).toHaveCount(0);
  await page.getByRole("link", { name: "Open", exact: true }).first().click();
  await page.waitForURL(/\/admin\/knowledge\/[^/?]+$/);
  const wf = page.getByTestId("knowledge-workflow");
  await expect(wf).toContainText("Published");
  await expect(wf.getByRole("button")).toHaveCount(0);
  await expect(page.locator("input[name=title]")).toHaveCount(0);
  await expect(page.getByTestId("revision-history").getByRole("button")).toHaveCount(0);
  // Their own new article: edit and submit, but never approve or publish.
  await page.goto("/admin/knowledge/new");
  await page.fill("input[name=title]", "Washing fruit and vegetables");
  await page.fill("input[name=slug]", "washing-fruit-and-vegetables");
  await page.fill("textarea[name=summary]", "Simple steps to wash fresh produce before eating.");
  await page.fill("textarea[name=body]", `## Rinse under running water

${"Rinse fresh produce under clean running water before eating or cutting it. ".repeat(10)}`);
  await page.fill("textarea[name=references]", "Food safety – World Health Organization, 2024. https://www.who.int/news-room/fact-sheets/detail/food-safety");
  await page.getByRole("button", { name: "Create draft" }).click();
  await expect(page).toHaveURL(/\/admin\/knowledge\/c/);
  await page.fill("input[name=title]", "Washing fresh fruit and vegetables");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText(/Draft saved/)).toBeVisible();
  await page.getByTestId("knowledge-workflow").getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByTestId("knowledge-workflow")).toContainText("Under review");
  await expect(page.getByTestId("knowledge-workflow").getByRole("button", { name: /Approve|Publish/ })).toHaveCount(0);
});

test("Content Administrator publishes and runs site parts but cannot approve; SEO Manager has no content editing", async ({ page }) => {
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  await page.goto("/admin/knowledge?system=LIFESTYLE&q=Handwashing");
  await page.getByRole("link", { name: "Open", exact: true }).first().click();
  const wf = page.getByTestId("knowledge-workflow");
  await expect(wf.getByRole("button", { name: "Take down to edit" })).toBeVisible();
  await expect(wf.getByRole("button", { name: "Archive" })).toBeVisible();
  await page.goto("/admin/banners");
  await expect(page).toHaveURL(/\/admin\/banners$/);
  await page.goto("/admin/knowledge/categories");
  await expect(page).toHaveURL(/\/admin\/knowledge\/categories/);
  // The writer's article waits for a clinical reviewer: no Approve button for the Content Administrator.
  await page.goto("/admin/knowledge?q=Washing");
  await page.getByRole("link", { name: "Open", exact: true }).first().click();
  await expect(page.getByTestId("knowledge-workflow")).toContainText("Under review");
  await expect(page.getByTestId("knowledge-workflow").getByRole("button", { name: "Approve", exact: true })).toHaveCount(0);
  for (const p of ["/admin/staff", "/admin/patients", "/admin/audit"]) {
    await page.goto(p);
    await expect(page).not.toHaveURL(new RegExp(`${p}$`));
  }

  await staffLogin(page, "seo@example.com", "SEO_MANAGER", /\/admin/);
  await page.goto("/admin/redirects");
  await expect(page).toHaveURL(/\/admin\/redirects/);
  for (const p of ["/admin/knowledge", "/admin/banners", "/admin/library", "/admin/staff"]) {
    await page.goto(p);
    await expect(page).not.toHaveURL(new RegExp(`${p}$`));
  }
});

test("previous versions: an edit is saved as a version that can be restored, then reviewed and republished", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/knowledge?system=LIFESTYLE&q=Handwashing");
  await page.getByRole("link", { name: "Open", exact: true }).first().click();
  await page.waitForURL(/\/admin\/knowledge\/[^/?]+$/);
  const url = page.url();
  const wf = page.getByTestId("knowledge-workflow");
  await wf.getByRole("button", { name: "Take down to edit" }).click();
  await expect(page.getByRole("button", { name: "Save draft" })).toBeVisible();
  await page.fill("input[name=title]", "Handwashing (edited)");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText(/Draft saved/)).toBeVisible();
  await page.goto(url);
  const hist = page.getByTestId("revision-history");
  await expect(hist).toContainText("Different from the current text: Title");
  await hist.getByRole("button", { name: "Restore this version" }).first().click();
  await expect(page.getByText("Earlier version restored as the current draft.")).toBeVisible();
  await page.goto(url);
  await expect(page.locator("input[name=title]")).toHaveValue("Handwashing");
  await expect(page.getByTestId("revision-history")).toContainText("saved before a restore");
  // Who restored it and when, and the restored text stays a draft: nothing is published by a restore.
  await expect(page.getByTestId("revision-restore-note").first()).toContainText("Super Admin restored the version saved");
  await expect(page.getByTestId("knowledge-workflow")).toContainText("Draft");
  expect((await page.request.get("/knowledge/handwashing")).status()).toBe(404);
  await page.getByTestId("knowledge-workflow").getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByTestId("knowledge-workflow")).toContainText(/In review|Under review/);
  // A reviewer (not the editor) approves and publishes again.
  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER", /\/admin/);
  await page.goto(url);
  await page.getByTestId("knowledge-workflow").getByRole("button", { name: "Approve" }).click();
  await expect(page.getByTestId("knowledge-workflow").getByRole("button", { name: "Publish" })).toBeVisible();
  await page.getByTestId("knowledge-workflow").getByRole("button", { name: "Publish" }).click();
  await expect(page.getByTestId("knowledge-workflow")).toContainText("Published");
});

test("previous versions also work for FAQs: restore keeps the item a draft and records who restored it", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/knowledge/faqs");
  await page.getByRole("link", { name: "Open", exact: true }).first().click();
  await page.waitForURL(/faqs\/[^/?]+$/);
  const url = page.url();
  const wf = page.getByTestId("knowledge-workflow");
  const takeDown = wf.getByRole("button", { name: "Take down to edit" });
  if (await takeDown.count()) await takeDown.click();
  const q = page.locator("input[name=question]");
  await expect(q).toBeVisible();
  const original = await q.inputValue();
  await q.fill(original + " (edited)");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText(/Draft saved|Saved/).first()).toBeVisible();
  await page.goto(url);
  const hist = page.getByTestId("revision-history");
  await expect(hist).toContainText("Different from the current text: Question");
  await hist.getByRole("button", { name: "Restore this version" }).first().click();
  await expect(page.getByTestId("revision-restored")).toBeVisible();
  await expect(page.locator("input[name=question]")).toHaveValue(original);
  await expect(page.getByTestId("revision-restore-note").first()).toContainText("Super Admin restored");
  await expect(page.getByTestId("knowledge-workflow")).toContainText("Draft");
  // Put it back live through the normal review, so the public FAQ list is unchanged for later tests.
  await page.getByTestId("knowledge-workflow").getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByTestId("knowledge-workflow")).toContainText("Under review");
  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER", /\/admin/);
  await page.goto(url);
  await page.getByTestId("knowledge-workflow").getByRole("button", { name: "Approve", exact: true }).click();
  await page.getByTestId("knowledge-workflow").getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByTestId("knowledge-workflow")).toContainText("Published");
});

test("admin pages open without browser console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror ${page.url()}: ${e.message}`));
  page.on("console", (m) => {
    // Web fonts come from Google and may be unreachable on a test machine; that is not an application error.
    if (m.type() === "error" && !/fonts\.(googleapis|gstatic)\.com|Failed to load resource/.test(m.text() + (m.location().url ?? ""))) errors.push(`console ${page.url()}: ${m.text()}`);
  });
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  for (const p of ["/admin", "/admin/email", "/admin/knowledge", "/admin/knowledge/faqs", "/admin/knowledge/categories", "/admin/library", "/admin/conditions",
    "/admin/conditions/groups", "/admin/anatomy", "/admin/banners", "/admin/products", "/admin/approvals", "/admin/reports", "/admin/staff", "/admin/redirects", "/admin/audit"]) {
    const res = await page.goto(p);
    expect(res?.status(), p).toBe(200);
  }
  await page.goto("/admin/knowledge?system=LIFESTYLE&q=Handwashing");
  await page.getByRole("link", { name: "Open", exact: true }).first().click();
  await expect(page.getByTestId("revision-history")).toBeVisible();
  await page.getByTestId("admin-nav").getByText("Medicine & store", { exact: true }).click();
  expect(errors).toEqual([]);
});

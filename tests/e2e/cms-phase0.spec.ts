// CMS Phase 0 (owner-approved plan, 15 Dec 2026): Super Admin control centre and grouped menu, the Content Writer role,
// the email delivery log, and restoring a previous version. Synthetic accounts in the isolated e2e database only.
import { expect, test } from "@playwright/test";
import { staffLogin } from "./staff";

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

test("Email delivery page: set-up check and the delivery log", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/email");
  await expect(page.getByRole("heading", { name: "Email delivery" })).toBeVisible();
  await expect(page.getByTestId("email-config")).toBeVisible();
  await expect(page.getByTestId("email-log")).toBeVisible();
  await page.fill("input[name=q]", "nobody@example.com");
  await page.getByRole("button", { name: "Show" }).click();
  await expect(page.getByTestId("email-log")).toContainText("No emails match.");
});

test("Content Writer: drafts content but cannot publish, change banners or categories, or see clinic figures", async ({ page }) => {
  await staffLogin(page, "writer@example.com", "CONTENT_WRITER", /\/admin/);
  await page.goto("/admin");
  await expect(page.getByTestId("dash-overview")).toContainText("Welcome, Content Writer");
  await expect(page.getByText("Clinic and store today")).toHaveCount(0);
  await expect(page.getByTestId("admin-nav").getByRole("link", { name: "Banners & posters" })).toHaveCount(0);
  for (const p of ["/admin/banners", "/admin/knowledge/categories", "/admin/staff", "/admin/patients"]) {
    await page.goto(p);
    await expect(page).not.toHaveURL(new RegExp(`${p}$`));
  }
  await page.goto("/admin/knowledge?system=LIFESTYLE&q=Handwashing");
  await expect(page.getByRole("link", { name: "Categories" })).toHaveCount(0);
  await page.getByRole("link", { name: "Open", exact: true }).first().click();
  const wf = page.getByTestId("knowledge-workflow");
  await expect(wf.getByRole("button", { name: "Take down to edit" })).toBeVisible();
  await expect(wf.getByRole("button", { name: "Publish" })).toHaveCount(0);
  await expect(wf.getByRole("button", { name: "Approve" })).toHaveCount(0);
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

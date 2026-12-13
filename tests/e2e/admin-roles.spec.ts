// Browser tests for the central administration roles: the Verification Team sees and verifies practitioners only;
// the Platform Admin runs the platform (owner decision 13 Dec 2026: also practitioners, content editing and the audit
// log) with no patient, clinical-approval or private-enquiry access.
// Synthetic staff accounts in the isolated e2e database only.
import { expect, test, type Page } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });

/** A page the role may not open sends it away (to sign-in, which forwards a signed-in member to their home). */
async function refused(page: Page, path: string) {
  await page.goto(path);
  await expect(page).not.toHaveURL(new RegExp(`${path.replace(/[?]/g, "\\?")}$`));
}

test("Verification Team: lands on practitioners waiting for verification and sees only verification tabs", async ({ page }) => {
  await staffLogin(page, "verify@example.com", "VERIFICATION_TEAM", /\/admin/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/practitioners\?status=SUBMITTED$/);
  await expect(page.getByTestId("add-practitioner")).toHaveCount(0);
  const row = page.locator("tr", { hasText: "Pending Practitioner" });
  await expect(row.getByRole("link")).toHaveCount(2); // View and Verify only
  await row.getByRole("link", { name: "View" }).click();
  await expect(page).toHaveURL(/\/admin\/practitioners\/[^/?]+/);
  const tabs = page.getByTestId("practitioner-tabs").getByRole("link");
  await expect(tabs).toHaveCount(4); // overview, qualifications, documents, verification history
  await expect(page.getByTestId("practitioner-review")).toBeVisible();
  // Management tabs fall back to the overview.
  await page.goto(`${page.url().split("?")[0]}?tab=account`);
  await expect(page.getByTestId("account-tab")).toHaveCount(0);
  await expect(page.getByTestId("practitioner-review")).toBeVisible();
  await page.goto(`${page.url().split("?")[0]}?tab=documents`);
  await expect(page.getByTestId("documents-tab")).toBeVisible();
  await expect(page.getByRole("button", { name: "Upload" })).toHaveCount(0);
  for (const p of ["/admin/patients", "/admin/practitioners/new", "/admin/staff", "/admin/appointments", "/admin/private-enquiries", "/admin/audit"]) await refused(page, p);
});

test("Platform Admin: platform, practitioners, content editing and audit log open; patients and private areas do not", async ({ page }) => {
  await staffLogin(page, "platform@example.com", "PLATFORM_ADMIN", /\/admin/);
  for (const p of ["/admin/countries", "/admin/redirects", "/admin/translations", "/admin/notifications", "/admin/staff", "/admin/practitioners", "/admin/audit", "/admin/knowledge", "/admin/conditions/groups"]) {
    await page.goto(p);
    await expect(page).toHaveURL(new RegExp(`${p}$`));
  }
  const nav = page.getByRole("navigation").first();
  await expect(nav.getByRole("link", { name: "Patient registry" })).toHaveCount(0);
  for (const p of ["/admin/patients", "/admin/private-enquiries", "/admin/appointments", "/admin/orders"]) await refused(page, p);
  // Content: may edit, never approve or publish clinical content.
  await page.goto("/admin/approvals");
  await expect(page.getByTestId("content-queue")).toHaveCount(0);
});

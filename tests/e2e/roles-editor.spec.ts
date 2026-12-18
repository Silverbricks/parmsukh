// Roles editor in the browser (owner decision 18 Dec 2026: some permissions fixed, some editable per role, roles can be
// added or removed). The Super Admin adds a role, gives it to a TEST staff account, and changes it while that person is
// signed in; locked permissions cannot be given even by a changed form; other staff cannot open the editor.
// Fictional TEST accounts in the isolated e2e database only.
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.afterAll(async () => { await db.$disconnect(); });

const KEY = "CUSTOM_TEST_EVENTS_TEAM";
const MEMBER = "test.events.member@example.com";

async function refused(page: Page, p: string) {
  await page.goto(p);
  await expect(page).not.toHaveURL(new RegExp(`${p}$`));
}
async function allowed(page: Page, p: string) {
  await page.goto(p);
  await expect(page).toHaveURL(new RegExp(`${p}$`));
}

test("Super Admin adds a role with editable permissions only; a changed form cannot give a locked one", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/roles");
  await expect(page.getByTestId("role-SUPER_ADMIN")).toContainText("Fixed");
  await expect(page.getByTestId("role-PLATFORM_ADMIN")).toContainText("Built-in");
  const form = page.getByTestId("new-role");
  // Locked permissions are shown but cannot be ticked.
  await expect(form.locator('input[data-perm="patients:read"]')).toBeDisabled();
  await expect(form.locator('input[data-perm="content:review"]')).toBeDisabled();

  // A changed form that adds a locked permission is refused, and nothing is created.
  await form.getByLabel("Name").fill("TEST Events team");
  await form.locator('input[data-perm="site:manage"]').check();
  await form.locator('input[data-perm="patients:read"]').evaluate((el: HTMLInputElement) => { el.disabled = false; el.name = "perm"; el.checked = true; });
  await form.getByRole("button", { name: "Create role" }).click();
  await expect(form).toContainText("Locked permissions cannot be given or taken away here.");
  expect(await db.roleDefinition.count({ where: { key: KEY } })).toBe(0);

  // Without it, the role is created and the editor opens.
  await page.reload();
  const again = page.getByTestId("new-role");
  await again.getByLabel("Name").fill("TEST Events team");
  await again.getByLabel("What this role is for (optional)").fill("TEST role for the browser tests");
  await again.locator('input[data-perm="site:manage"]').check();
  await again.getByRole("button", { name: "Create role" }).click();
  await expect(page).toHaveURL(new RegExp(`/admin/roles/${KEY}$`));
  await expect(page.getByTestId("role-summary")).toContainText("2 permissions");
  await expect(page.getByTestId("role-history")).toContainText("Created");
  await expect(page.getByTestId("role-history")).toContainText("site:manage");

  // The same name cannot be used twice.
  await page.goto("/admin/roles");
  await page.getByTestId("new-role").getByLabel("Name").fill("test events TEAM");
  await page.getByTestId("new-role").locator('input[data-perm="seo:manage"]').check();
  await page.getByTestId("new-role").getByRole("button", { name: "Create role" }).click();
  await expect(page.getByTestId("new-role")).toContainText("A role with this name already exists.");
  await expect(page.getByTestId(`role-${KEY}`)).toContainText("Added by you");

  // Audited.
  const a = await db.auditLog.findFirst({ where: { action: "ROLE_CREATED", entityId: KEY } });
  expect(a).toBeTruthy();
});

test("the role is offered for staff accounts and gives exactly its permissions", async ({ page }) => {
  // A fictional TEST staff account, created for this test (existing accounts are not changed).
  await db.user.deleteMany({ where: { email: MEMBER } });
  const u = await db.user.create({ data: { role: "CONTENT_WRITER", name: "TEST Events Member", email: MEMBER, passwordHash: await bcrypt.hash("content_writer test passphrase", 10) } });

  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto(`/admin/staff/${u.id}`);
  const edit = page.getByTestId("staff-edit");
  await edit.getByLabel("Role").selectOption(KEY);
  await edit.getByRole("button", { name: "Save" }).click();
  await expect(page.getByTestId("staff-permissions")).toContainText("Banners and site parts");
  expect((await db.user.findUniqueOrThrow({ where: { id: u.id } })).role).toBe(KEY);

  await staffLogin(page, MEMBER, "CONTENT_WRITER", /\/admin/);
  await allowed(page, "/admin/banners");
  for (const p of ["/admin/patients", "/admin/roles", "/admin/staff", "/admin/audit", "/admin/redirects", "/admin/private-enquiries"]) await refused(page, p);
});

test("changing the role applies to the signed-in member on their next page", async ({ browser }) => {
  const adminCtx = await browser.newContext(), memberCtx = await browser.newContext();
  const admin = await adminCtx.newPage(), member = await memberCtx.newPage();
  await staffLogin(member, MEMBER, "CONTENT_WRITER", /\/admin/);
  await allowed(member, "/admin/banners");

  await staffLogin(admin, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await admin.goto(`/admin/roles/${KEY}`);
  const edit = admin.getByTestId("role-edit");
  await edit.locator('input[data-perm="site:manage"]').uncheck();
  await edit.locator('input[data-perm="urls:manage"]').check();
  await edit.getByRole("button", { name: "Save changes" }).click();
  await expect(edit).toContainText("Saved.");
  await expect(admin.getByTestId("role-history")).toContainText("− site:manage");

  // Same sign-in, next page: the removed permission is gone and the added one works.
  await refused(member, "/admin/banners");
  await allowed(member, "/admin/redirects");

  // A changed form cannot take a locked permission away from a built-in role either.
  await admin.goto("/admin/roles/PRIVACY_OFFICER");
  const po = admin.getByTestId("role-edit");
  await expect(po.locator('input[data-perm="privacy:cases"]')).toBeDisabled();
  await expect(po.locator('input[data-perm="privacy:cases"]')).toBeChecked();
  await po.locator('input[data-perm="audit:view"]').evaluate((el: HTMLInputElement) => { el.disabled = false; el.name = "perm"; el.checked = true; });
  await po.getByRole("button", { name: "Save changes" }).click();
  await expect(po).toContainText("Locked permissions cannot be given or taken away here.");
  await adminCtx.close(); await memberCtx.close();
});

test("a role with members cannot be retired or deleted; fixed roles cannot be edited", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto(`/admin/roles/${KEY}`);
  const actions = page.getByTestId("role-actions");
  await actions.getByRole("button", { name: "Retire role" }).click();
  await expect(actions).toContainText("People still hold this role.");
  await actions.getByRole("checkbox").check();
  await actions.getByRole("button", { name: "Delete role" }).click();
  await expect(actions).toContainText("Accounts still hold this role");
  expect(await db.roleDefinition.count({ where: { key: KEY } })).toBe(1);

  await page.goto("/admin/roles/SUPER_ADMIN");
  await expect(page.getByTestId("role-edit").getByRole("button")).toHaveCount(0);
  await expect(page.getByTestId("role-actions")).toHaveCount(0);
  await expect(page.getByTestId("role-edit").locator("input:not([disabled])")).toHaveCount(0);
});

test("after its member moves on, a custom role can be retired, restored and deleted", async ({ page }) => {
  await db.user.update({ where: { email: MEMBER }, data: { role: "CONTENT_WRITER" } });
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto(`/admin/roles/${KEY}`);
  const actions = page.getByTestId("role-actions");
  await actions.getByRole("button", { name: "Retire role" }).click();
  await expect(actions).toContainText("Retired.");
  // A retired role is not offered for accounts.
  const u = await db.user.findUniqueOrThrow({ where: { email: MEMBER } });
  await page.goto(`/admin/staff/${u.id}`);
  await expect(page.getByTestId("staff-edit").locator(`option[value="${KEY}"]`)).toHaveCount(0);
  await page.goto(`/admin/roles/${KEY}`);
  await page.getByTestId("role-actions").getByRole("button", { name: "Restore role" }).click();
  await expect(page.getByTestId("role-actions")).toContainText("Restored.");

  // Delete needs the confirmation box.
  await page.reload();
  await page.getByTestId("role-actions").getByRole("button", { name: "Delete role" }).click();
  await expect(page.getByTestId("role-actions")).toContainText("Tick the box to confirm.");
  await page.getByTestId("role-actions").getByRole("checkbox").check();
  await page.getByTestId("role-actions").getByRole("button", { name: "Delete role" }).click();
  await expect(page).toHaveURL(/\/admin\/roles$/);
  await expect(page.getByTestId(`role-${KEY}`)).toHaveCount(0);
  // The history stays.
  const kinds = (await db.roleChange.findMany({ where: { roleKey: KEY }, orderBy: { createdAt: "asc" } })).map((c) => c.action);
  expect(kinds).toEqual(["CREATED", "UPDATED", "RETIRED", "RESTORED", "DELETED"]);
  await db.user.deleteMany({ where: { email: MEMBER } });
});

test("only the Super Admin can open the roles editor", async ({ page }) => {
  await staffLogin(page, "platform@example.com", "PLATFORM_ADMIN", /\/admin/);
  await refused(page, "/admin/roles");
  await refused(page, "/admin/roles/PLATFORM_ADMIN");
  await expect(page.getByRole("navigation").first().getByRole("link", { name: "Roles & permissions" })).toHaveCount(0);
});

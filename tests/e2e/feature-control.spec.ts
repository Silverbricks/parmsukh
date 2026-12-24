// Master CMS V2 phase 2 (owner command 22 Dec 2026): the CMS control centre and the Feature Control Centre. The Super Admin
// switches the Anatomy module through each status; visitors get the notice page (or "not found", or sign-in) from the
// server, its links leave the menus and the sitemap, staff still see the module, every change needs a reason and is
// audited, and no other role can open the control centre. Fictional TEST accounts in the isolated e2e database only.
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.afterAll(async () => {
  await db.clinicSetting.deleteMany({ where: { key: "feature.anatomy" } });
  await db.$disconnect();
});

async function setAnatomy(page: Page, v: { status: string; audience?: string; launchAt?: string; announcement?: string; feedback?: boolean; reason?: string }) {
  await page.goto("/admin/cms/features/anatomy");
  const f = page.getByTestId("feature-form");
  await f.locator("select[name=status]").selectOption(v.status);
  await f.locator("select[name=audience]").selectOption(v.audience ?? "PUBLIC");
  await f.locator("input[name=launchAt]").fill(v.launchAt ?? "");
  await f.locator("textarea[name=announcement]").fill(v.announcement ?? "");
  await f.locator("input[name=feedback]").setChecked(!!v.feedback);
  await f.locator("input[name=reason]").fill(v.reason ?? `TEST ${v.status}`);
  await f.getByRole("button", { name: "Save change" }).click();
  await expect(f).toContainText("Saved.");
}

/** A visitor with no session: status code and page for an address (polled while the 10-second cache catches up). */
async function guest(browser: Browser, p: string) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const res = await page.goto(p);
  return { page, status: res?.status() ?? 0, url: page.url(), close: () => ctx.close() };
}
async function expectGuest(browser: Browser, p: string, check: (g: Awaited<ReturnType<typeof guest>>) => Promise<boolean>) {
  await expect.poll(async () => { const g = await guest(browser, p); try { return await check(g); } finally { await g.close(); } }, { timeout: 20_000, intervals: [500, 1000, 2000] }).toBe(true);
}

test("the control centre lists every module; core parts cannot be switched; other roles cannot open it", async ({ page }) => {
  await staffLogin(page, "platform@example.com", "PLATFORM_ADMIN", /\/admin/);
  await page.goto("/admin/cms");
  await expect(page).not.toHaveURL(/\/admin\/cms$/);
  await page.goto("/admin/cms/features/anatomy");
  await expect(page).not.toHaveURL(/\/admin\/cms\/features\/anatomy$/);

  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/superadmin/cms");
  await expect(page).toHaveURL(/\/admin\/cms$/);
  await expect(page.getByTestId("cms-stats")).toBeVisible();
  await expect(page.getByTestId("module-status-anatomy")).toHaveText("Active");
  await expect(page.getByTestId("module-status-home")).toContainText("Always on");
  await expect(page.getByTestId("module-status-online-payments")).toContainText("Needs:");
  // Reinstated as a managed page (Addendum AD phase 6): a real, switchable module now.
  await expect(page.getByTestId("module-status-spiritual-protection")).toHaveText("Active");
  await expect(page.getByTestId("module-edit-home")).toHaveCount(0);
  await page.goto("/admin/cms/features/home");
  await expect(page.getByText("This page could not be found").or(page.getByRole("heading", { name: /not found/i }))).toBeVisible();
});

test("a reason is required; Coming soon shows the notice with its launch date and announcement", async ({ page, browser }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/cms/features/anatomy");
  const f = page.getByTestId("feature-form");
  await f.locator("select[name=status]").selectOption("INACTIVE");
  // The browser asks for 3 characters; the server checks again for a changed form.
  await f.locator("input[name=reason]").evaluate((el: HTMLInputElement) => el.removeAttribute("minlength"));
  await f.locator("input[name=reason]").fill("x");
  await f.getByRole("button", { name: "Save change" }).click();
  await expect(f).toContainText("Give a reason for the change.");
  expect(await db.clinicSetting.count({ where: { key: "feature.anatomy" } })).toBe(0);

  await setAnatomy(page, { status: "COMING_SOON", launchAt: "2030-01-15T10:00", announcement: "TEST: new diagrams arrive soon.", feedback: true, reason: "TEST launch planning" });
  await expectGuest(browser, "/anatomy", async (g) => g.status === 200 && (await g.page.getByTestId("feature-notice").getAttribute("data-status").catch(() => null)) === "COMING_SOON");
  const g = await guest(browser, "/anatomy/organs/heart");
  await expect(g.page.getByRole("heading", { level: 1 })).toHaveText("Anatomy is coming soon");
  await expect(g.page.getByTestId("feature-launch")).toContainText("2030");
  await expect(g.page.getByTestId("feature-announcement")).toHaveText("TEST: new diagrams arrive soon.");
  await expect(g.page.getByRole("link", { name: "Tell us what you think" })).toBeVisible();
  const sitemap = await (await g.page.request.get("/sitemap.xml")).text();
  expect(sitemap).not.toContain("/anatomy<");
  await g.close();

  // Staff still see the module itself, with a reminder that visitors do not.
  await page.goto("/anatomy");
  await expect(page.getByTestId("feature-notice")).toHaveCount(0);
  await expect(page.getByTestId("module-staff-note")).toContainText("Coming soon");

  const log = await db.auditLog.findFirst({ where: { action: "FEATURE_CHANGED", entityId: "anatomy" }, orderBy: { createdAt: "desc" } });
  const meta = JSON.parse(log?.meta ?? "{}");
  expect(meta.after.status).toBe("COMING_SOON");
  expect(meta.before.status).toBe("ACTIVE");
  expect(meta.reason).toBe("TEST launch planning");
  await page.goto("/admin/cms/features/anatomy");
  await expect(page.getByTestId("feature-history")).toContainText("TEST launch planning");
});

test("Inactive answers 'not found' and leaves the menus; Maintenance answers 503; members-only asks guests to sign in", async ({ page, browser }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await setAnatomy(page, { status: "INACTIVE" });
  await expectGuest(browser, "/anatomy", async (g) => g.status === 404);
  const g = await guest(browser, "/");
  await expect(g.page.locator('header a[href="/anatomy"]')).toHaveCount(0);
  await g.close();

  await setAnatomy(page, { status: "MAINTENANCE", announcement: "TEST: back on Monday." });
  await expectGuest(browser, "/anatomy", async (x) => x.status === 503 && (await x.page.getByTestId("feature-announcement").textContent().catch(() => "")) === "TEST: back on Monday.");

  await setAnatomy(page, { status: "ACTIVE", audience: "MEMBERS" });
  await expectGuest(browser, "/anatomy", async (x) => /\/login\?next=%2Fanatomy$/.test(x.url));

  await setAnatomy(page, { status: "ACTIVE", audience: "PUBLIC", reason: "TEST back to normal" });
  await expectGuest(browser, "/anatomy", async (x) => x.status === 200 && (await x.page.getByTestId("feature-notice").count()) === 0);
  await page.goto("/admin/cms");
  await expect(page.getByTestId("module-status-anatomy")).toHaveText("Active");
  expect(await db.auditLog.count({ where: { action: "FEATURE_CHANGED", entityId: "anatomy" } })).toBe(5);
});

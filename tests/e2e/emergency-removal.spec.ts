// Emergency Services removal (2026-12-12): the standalone section, its directory, admin module and account pages are
// gone; old addresses answer 410 Gone; the emergency warnings in health information and the Health Guidance red-flag
// check stay; the address and notification features that used to live inside the module keep working.
import { expect, test } from "@playwright/test";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { staffLogin } from "./staff";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.afterAll(async () => { await db.$disconnect(); });

test("old Emergency Services addresses answer 410 Gone, still tell people what to do in an emergency, and are not indexed", async ({ request }) => {
  for (const p of ["/emergency-services", "/emergency-services/in", "/emergency-services/ambulance", "/emergency-services/hospitals", "/hi/emergency-services"]) {
    const res = await request.get(p, { maxRedirects: 0 });
    expect(res.status(), p).toBe(410);
    expect(res.headers()["x-robots-tag"]).toBe("noindex");
    const html = await res.text();
    expect(html).toContain("call your local emergency number now");
    expect(html).toContain("does not provide emergency services");
  }
  const api = await request.get("/api/emergency/countries");
  expect(api.status()).toBe(410);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toContain("emergency-services");
  expect(sitemap).toContain("/health-guidance");
});

test("no Emergency Services link in the header, footer or home page; the footer safety line stays", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("emergency-link")).toHaveCount(0);
  await expect(page.locator("a[href*='emergency-services']")).toHaveCount(0);
  await expect(page.locator("footer")).toContainText("In an emergency call your local emergency number");
});

test("Health Guidance keeps the emergency warning and red-flag check, without a directory or location chooser", async ({ page }) => {
  await page.goto("/health-guidance");
  await expect(page.getByRole("note")).toContainText("Call your local emergency number now");
  await expect(page.getByTestId("location-chooser")).toHaveCount(0);
  await expect(page.locator("a[href*='emergency-services']")).toHaveCount(0);
  await page.check("input[name=emergency][value=chest]");
  await expect(page.getByTestId("emergency-now")).toContainText("call your local emergency number");
  await page.click("button[type=submit]");
  const r = page.getByTestId("guidance-result");
  await expect(r).toHaveAttribute("data-outcome", "EMERGENCY");
  await expect(r).toContainText("Call your local emergency number");
});

test("Super Admin: no Emergency Services module; country address settings live under Countries", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin");
  await expect(page.locator("nav a[href='/admin/emergency-services']")).toHaveCount(0);
  expect((await page.goto("/admin/emergency-services"))?.status()).toBe(404);
  await page.goto("/admin/countries");
  await page.getByTestId("address-countries-link").click();
  await expect(page).toHaveURL(/\/admin\/countries\/addresses$/);
  const india = page.getByTestId("addr-country-IN");
  await expect(india.locator("input[name=listed]")).toBeChecked();
  await india.locator("input[name=dialCode]").fill("91");
  await india.getByRole("button", { name: "Save", exact: true }).click();
  await expect(india).toContainText("Saved.");
  expect(await db.auditLog.count({ where: { action: "ADDRESS_COUNTRY_UPDATE", entityId: "IN" } })).toBeGreaterThan(0);
  expect(await db.auditLog.count({ where: { action: { startsWith: "EMERGENCY_" } } })).toBe(0);
});

test("member area: no emergency pages or menu item; address and notifications still work", async ({ page }) => {
  const email = "noemergency@example.com", password = "removal test passphrase 42";
  const u = await db.user.create({ data: { role: "PATIENT", name: "Removal Test", email, mobile: "9822200091", emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash(password, 10) } });
  await db.patient.create({ data: { patientCode: "PAR-RMV001", userId: u.id, firstName: "Removal", lastName: "Test", mobile: "9822200091", email } });
  await page.goto("/login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", password);
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
  await expect(page.locator("a[href='/account/emergency']")).toHaveCount(0);
  await expect(page.locator("a[href*='emergency-services']")).toHaveCount(0);
  for (const p of ["/account/emergency", "/account/emergency-contacts", "/account/medical-card"]) expect((await page.goto(p))?.status(), p).toBe(404);
  await page.goto("/account/profile");
  await expect(page.getByTestId("profile-address")).toBeVisible();
  await page.getByTestId("profile-address").getByRole("link").click();
  await expect(page).toHaveURL(/\/account\/address$/);
  await page.goto("/account/notifications/settings");
  await expect(page.locator("body")).not.toContainText("Emergency information updates");
  await expect(page.locator("body")).toContainText("News and announcements");
});

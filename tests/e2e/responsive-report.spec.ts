// Responsive check for release (13 Dec 2026): every fixed public page at tablet sizes (iPad portrait 768 and landscape
// 1024) must not scroll sideways. Phone width (375) is covered by seo-report.spec.ts. Staff dashboards are measured at
// tablet width and reported. Writes tmp-e2e/responsive-report.csv.
import { expect, test } from "@playwright/test";
import fs from "node:fs";
import { PUBLIC_FIXED_PATHS } from "../../src/lib/public-pages";
import { staffLogin } from "./staff";

const csv = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
const overflow = () => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth);
const rows: string[] = [["viewport", "path", "status", "overflow_px"].map(csv).join(",")];
test.describe.configure({ mode: "serial" });
test.afterAll(() => {
  fs.mkdirSync("tmp-e2e", { recursive: true });
  fs.writeFileSync("tmp-e2e/responsive-report.csv", rows.join("\n") + "\n");
});

for (const vp of [{ name: "tablet-portrait", width: 768, height: 1024 }, { name: "tablet-landscape", width: 1024, height: 768 }]) {
  test(`public pages do not scroll sideways on ${vp.name} (${vp.width}px)`, async ({ page }) => {
    test.setTimeout(600_000);
    await page.setViewportSize({ width: vp.width, height: vp.height });
    const wide: string[] = [];
    for (const path of PUBLIC_FIXED_PATHS) {
      const res = await page.goto(path, { waitUntil: "domcontentloaded" });
      const px = await page.evaluate(overflow);
      rows.push([vp.name, path, res?.status() ?? 0, px].map(csv).join(","));
      if (px > 1) wide.push(`${path}: ${px}px`);
    }
    expect(wide).toEqual([]);
  });
}

test("staff dashboards at tablet width (reported)", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  for (const path of ["/admin", "/admin/approvals", "/admin/conditions", "/admin/conditions/groups", "/admin/library", "/admin/knowledge", "/admin/practitioners", "/admin/patients", "/admin/staff", "/admin/audit", "/admin/appointments", "/admin/orders"]) {
    const res = await page.goto(path, { waitUntil: "domcontentloaded" });
    expect(res?.status(), path).toBe(200);
    rows.push(["admin-768", path, res?.status() ?? 0, await page.evaluate(overflow)].map(csv).join(","));
  }
});

// Phone width (release readiness 13 Dec 2026): sign-in steps, the patient's own pages and the practitioner portal must
// not scroll sideways at 390px (iPhone 12-15); admin dashboards at phone width are measured and reported (their wide
// tables scroll inside their own box).
test("phone (390px): staff sign-in, patient account pages and practitioner portal do not scroll sideways", async ({ page }) => {
  const path = await import("node:path");
  const bcrypt = (await import("bcryptjs")).default;
  const { PrismaClient } = await import("@prisma/client");
  const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
  await page.setViewportSize({ width: 390, height: 844 });
  const wide: string[] = [];
  const measure = async (name: string, p: string) => {
    const res = await page.goto(p, { waitUntil: "domcontentloaded" });
    const px = await page.evaluate(overflow);
    rows.push([name, p, res?.status() ?? 0, px].map(csv).join(","));
    return px;
  };
  // Staff sign-in, including the authenticator set-up screen (a new account sees it).
  await db.user.create({ data: { role: "RECEPTIONIST", name: "Phone Testdesk", email: "phone.desk@example.com", passwordHash: await bcrypt.hash("receptionist test passphrase", 10) } });
  await page.goto("/staff-login");
  await page.fill("input[name=email]", "phone.desk@example.com");
  await page.fill("input[name=password]", "receptionist test passphrase");
  await page.click("button[type=submit]");
  const { latestCode } = await import("./staff");
  await page.fill("input[name=code]", await latestCode("phone.desk@example.com", Date.now() - 5000));
  await page.getByTestId("staff-code-step").getByRole("button").click();
  await expect(page.getByTestId("staff-totp-enrol")).toBeVisible();
  const enrolPx = await page.evaluate(overflow);
  rows.push(["phone-390", "/staff-login (authenticator set-up)", 200, enrolPx].map(csv).join(","));
  if (enrolPx > 1) wide.push(`authenticator set-up: ${enrolPx}px`);

  // Patient pages.
  const email = "phone.patient@example.com", password = "phone patient passphrase 3";
  const u = await db.user.create({ data: { role: "PATIENT", name: "Phone Testpatient", email, mobile: "9855500390", emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash(password, 10) } });
  await db.patient.create({ data: { patientCode: "PAR-PHN390", userId: u.id, firstName: "Phone", lastName: "Testpatient", mobile: "9855500390", email } });
  await page.context().clearCookies();
  await page.goto("/login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", password);
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
  for (const p of ["/account", "/account/care", "/account/profile", "/account/notifications", "/account/appointments", "/account/orders", "/account/privacy", "/account/family"]) {
    const px = await measure("phone-390", p);
    if (px > 1) wide.push(`${p}: ${px}px`);
  }

  // Practitioner portal.
  await staffLogin(page, "physio@example.com", "DOCTOR", /\/practitioner/);
  for (const p of ["/practitioner", "/practitioner/appointments", "/practitioner/patients", "/practitioner/profile"]) {
    const px = await measure("phone-390", p);
    if (px > 1) wide.push(`${p}: ${px}px`);
  }

  // Admin dashboards at phone width: reported.
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  for (const p of ["/admin", "/admin/approvals", "/admin/conditions", "/admin/practitioners", "/admin/patients", "/admin/staff", "/admin/audit", "/admin/settings"]) await measure("admin-390", p);
  await db.$disconnect();
  expect(wide).toEqual([]);
});

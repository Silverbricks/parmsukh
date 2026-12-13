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

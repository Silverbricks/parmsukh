// Whole-site audit (19 Dec 2026, full-system audit before the production release).
// Every public page in the sitemap and every admin page in the Super Admin menu is opened at phone, tablet and desktop
// widths. A page fails when it answers 4xx/5xx, shows the error screen, logs a browser console error, or scrolls sideways.
import { expect, test } from "@playwright/test";
import { audit } from "./audit";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
test.setTimeout(900_000);

test("public pages: every sitemap address opens cleanly on phone, tablet and desktop", async ({ page, request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const paths = [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname))];
  const extra = ["/login", "/staff-login", "/register", "/cart", "/checkout", "/robots.txt"];
  const all = [...new Set([...paths, ...extra])];
  expect(all.length).toBeGreaterThan(20);
  const problems = await audit(page, all.filter((p) => !p.endsWith(".txt")));
  expect(problems, `${all.length} public pages`).toEqual([]);
});

test("admin pages: every page in the Super Admin menu opens cleanly on phone, tablet and desktop", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin");
  const links = await page.locator("a[href^='/admin']").evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href).pathname));
  const paths = [...new Set(links)];
  expect(paths.length).toBeGreaterThan(20);
  const problems = await audit(page, paths);
  expect(problems, `${paths.length} admin pages`).toEqual([]);
});

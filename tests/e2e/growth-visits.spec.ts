// Growth Centre phase 6: first-party visit counts. Public pages send one count, private pages send nothing, other sites
// and "do not track" visitors are not counted, and the Visits page shows the totals. Uses its own made-up addresses.
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const TAG = `/e2e-visit-${Date.now().toString(36)}`;
test.afterAll(async () => {
  await db.pageVisit.deleteMany({ where: { path: { startsWith: "/e2e-visit-" } } });
  await db.$disconnect();
});

/** Every request the page makes to the visit counter while `run` runs. */
async function beacons(page: Page, run: () => Promise<unknown>): Promise<string[]> {
  const seen: string[] = [];
  const on = (r: { url(): string; postData(): string | null }) => { if (r.url().endsWith("/api/visit")) seen.push(r.postData() ?? ""); };
  page.on("request", on);
  await run();
  await page.waitForTimeout(1500);
  page.off("request", on);
  return seen;
}

test("public pages send one count with the bare address; private pages send nothing", async ({ page }) => {
  const sent = await beacons(page, () => page.goto("/about?utm_source=test"));
  expect(sent).toEqual(["/about"]);
  for (const p of ["/sexual-health", "/sexual-health/private-help", "/login"]) {
    expect(await beacons(page, () => page.goto(p)), p).toEqual([]);
  }
  // No cookie is set for counting, and no outside analytics script is loaded.
  expect((await page.context().cookies()).map((c) => c.name).filter((n) => /visit|_ga|analytics/i.test(n))).toEqual([]);
  expect(await page.locator("script[src*='google-analytics'], script[src*='googletagmanager'], script[src*='plausible'], script[src*='clarity']").count()).toBe(0);
});

test("the counter: once per address and page, private and made-up addresses refused, other sites and do-not-track ignored", async ({ page }) => {
  const post = (data: string, headers: Record<string, string> = {}) => page.request.post("/api/visit", { data, headers: { "content-type": "text/plain", ...headers } });
  expect((await post(`${TAG}/a?x=1`)).status()).toBe(204);
  expect((await post(`${TAG}/a`)).status()).toBe(204); // same address and page within 30 minutes: not counted again
  await expect.poll(async () => (await db.pageVisit.findFirst({ where: { path: `${TAG}/a` } }))?.count).toBe(1);

  expect((await post(`${TAG}/b`, { "sec-fetch-site": "cross-site" })).status()).toBe(403);
  expect((await post(`${TAG}/c`, { dnt: "1" })).status()).toBe(204);
  expect((await post(`${TAG}/d`, { "sec-gpc": "1" })).status()).toBe(204);
  for (const bad of ["/sexual-health/x", "/account", "https://evil.example/", "/a/../admin", "x' OR 1=1 --"]) expect((await post(bad)).status(), bad).toBe(400);
  expect(await db.pageVisit.count({ where: { path: { in: [`${TAG}/b`, `${TAG}/c`, `${TAG}/d`] } } })).toBe(0);
  expect(await db.pageVisit.count({ where: { path: { startsWith: "/sexual-health" } } })).toBe(0);
});

test("Visits page: totals for reporting staff, not for content writers", async ({ page }) => {
  const day = new Date().toISOString().slice(0, 10);
  await db.pageVisit.upsert({ where: { day_path: { day, path: `${TAG}/top` } }, create: { day, path: `${TAG}/top`, count: 5000 }, update: { count: 5000 } });
  await staffLogin(page, "seo@example.com", "SEO_MANAGER", /\/admin/);
  await page.goto("/admin/visits?days=7");
  await expect(page.getByTestId("visits-top-table").locator("tbody tr").first()).toContainText(`${TAG}/top`);
  await expect(page.getByTestId(`visit-row-${TAG}/top`)).toContainText("5,000");
  await expect(page.getByTestId("visits-chart").locator("li")).toHaveCount(7);
  await expect(page.getByTestId("visits-privacy")).toContainText("No cookies, visitor IDs or IP addresses are stored");
  await page.context().clearCookies();
  await staffLogin(page, "writer@example.com", "CONTENT_WRITER", /\/admin/);
  await page.goto("/admin/visits");
  await expect(page).not.toHaveURL(/\/admin\/visits/);
});

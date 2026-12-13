// SEO and mobile report for go-live: opens every fixed public page (PUBLIC_FIXED_PATHS, the sitemap's list) on a
// 375-pixel phone screen. Each page must answer 200 with a title. Also recorded, for the report rather than as a
// failure: the number of H1 headings, the meta description, the canonical address and any sideways scrolling.
// Writes tmp-e2e/seo-report.csv.
import { expect, test } from "@playwright/test";
import fs from "node:fs";
import { PUBLIC_FIXED_PATHS } from "../../src/lib/public-pages";

const csv = (v: string | number | boolean) => `"${String(v).replace(/"/g, '""')}"`;

test.use({ viewport: { width: 375, height: 800 } });

test("every fixed public page answers 200 with a title; H1, description, canonical and mobile width are reported", async ({ page }) => {
  test.setTimeout(600_000);
  const rows: string[] = [["path", "status", "title", "h1_count", "description_length", "canonical", "overflow_px"].map(csv).join(",")];
  const failures: string[] = [];
  for (const path of PUBLIC_FIXED_PATHS) {
    const res = await page.goto(path, { waitUntil: "domcontentloaded" });
    const status = res?.status() ?? 0;
    const info = await page.evaluate(() => ({
      title: document.title,
      h1: document.querySelectorAll("h1").length,
      description: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "",
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? "",
      overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
    }));
    rows.push([path, status, info.title, info.h1, info.description.length, info.canonical, info.overflow].map(csv).join(","));
    if (status !== 200) failures.push(`${path}: status ${status}`);
    else if (!info.title.trim()) failures.push(`${path}: no title`);
  }
  fs.mkdirSync("tmp-e2e", { recursive: true });
  fs.writeFileSync("tmp-e2e/seo-report.csv", rows.join("\n") + "\n");
  expect(failures).toEqual([]);
});

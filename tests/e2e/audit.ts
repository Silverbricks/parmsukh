// Page audit shared by the browser suite and the staging journey (19 Dec 2026): each page is opened at phone, tablet and
// desktop widths and fails on HTTP 4xx/5xx, the error screen, a browser console error or sideways scrolling.
import type { Page } from "@playwright/test";

export const WIDTHS = [375, 768, 1280];

export async function audit(page: Page, paths: string[]) {
  const problems: string[] = [];
  let current = "";
  page.on("console", (m) => { if (m.type() === "error") problems.push(`${current}: console: ${m.text().slice(0, 160)}`); });
  page.on("pageerror", (e) => problems.push(`${current}: page error: ${e.message.slice(0, 160)}`));
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of paths) {
      current = `${path} @${width}`;
      const res = await page.goto(path, { waitUntil: "load" });
      const status = res?.status() ?? 0;
      if (status >= 400) { problems.push(`${current}: HTTP ${status}`); continue; }
      if (await page.locator("#__next_error__").count()) problems.push(`${current}: error screen`);
      const [scroll, inner] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      if (scroll > inner) problems.push(`${current}: sideways scroll ${scroll} > ${inner}`);
    }
  }
  return problems;
}


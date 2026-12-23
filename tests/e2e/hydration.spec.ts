// D8 (22 Dec 2026): pages must hydrate without React error #418 over a slow connection. Before the hydration-replay
// fix (ops/patches/react-hydration-replay.mjs) about 1 load in 10 failed here; on a fast local connection it almost never
// shows, which is why the ordinary page audit missed it. Each load uses a fresh browser context (no cached scripts).
import { expect, test } from "@playwright/test";

const PAGES = ["/health-library", "/find-care", "/knowledge/articles", "/shop"];
const ROUNDS = 8;

test("pages hydrate cleanly over a slow connection (no React #418)", async ({ browser, baseURL }) => {
  test.setTimeout(600_000);
  const problems: string[] = [];
  for (let round = 0; round < ROUNDS; round++) {
    for (const path of PAGES) {
      const context = await browser.newContext({ viewport: { width: 768, height: 900 } });
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 100_000 });
      page.on("pageerror", (e) => problems.push(`${path} (round ${round + 1}): ${e.message.slice(0, 120)}`));
      const res = await page.goto(`${baseURL}${path}`, { waitUntil: "load" });
      expect(res?.status(), path).toBe(200);
      await page.waitForTimeout(1_000);
      await context.close();
    }
  }
  expect(problems, `${ROUNDS * PAGES.length} slow page loads`).toEqual([]);
});

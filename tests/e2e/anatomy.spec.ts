// Browser tests for the Anatomy SRS: nothing is public until reviewed, an editor drafts a page and a licensed diagram
// with labelled areas, another reviewer approves both, and the public page then shows the diagram with its credit,
// text description and clickable labels. Isolated e2e database only.
import { expect, test, type Page } from "@playwright/test";
import { submitStaffLogin } from "./staff";
import path from "node:path";
import fs from "node:fs";
import zlib from "node:zlib";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(() => db.$disconnect());

async function staffLogin(page: Page, email: string, role: string) {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", `${role.toLowerCase()} test passphrase`);
  await submitStaffLogin(page, email, /\/admin/);
}

/** A real 200 × 150 grey PNG, so the upload check and the size reader see a proper image. */
function pngFile(): string {
  const crc = (b: Buffer) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
  const chunk = (type: string, data: Buffer) => { const t = Buffer.from(type, "latin1"); const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc(Buffer.concat([t, data]))); return Buffer.concat([len, t, data, c]); };
  const [w, h] = [200, 150];
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 0;
  const raw = Buffer.alloc((w + 1) * h, 0xcc); for (let y = 0; y < h; y++) raw[y * (w + 1)] = 0;
  const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
  const file = path.resolve("tmp-e2e/anatomy-test.png");
  fs.writeFileSync(file, png);
  return file;
}

test("before review: /anatomy says pages are being reviewed and draft pages are not found", async ({ page }) => {
  await page.goto("/anatomy");
  await expect(page.getByRole("heading", { level: 1, name: "Anatomy & body diagrams" })).toBeVisible();
  await expect(page.getByTestId("anatomy-coming-soon")).toContainText("medical content review");
  expect((await page.request.get("/anatomy/digestive-system")).status()).toBe(404);
  expect((await page.request.get("/anatomy/organs/stomach")).status()).toBe(404);
  expect(await db.anatomyPage.count({ where: { status: "DRAFT", kind: "SYSTEM" } })).toBe(13);
});

test("a page with diagnosis wording cannot be submitted", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/anatomy");
  await page.selectOption("select[name=kind]", "PART");
  await page.selectOption("select[name=system]", "digestive-system");
  await page.fill("input[name=slug]", "stomach");
  await page.fill("input[name=title]", "Stomach");
  await page.fill("textarea[name=summary]", "The stomach stores food and mixes it with digestive juices.");
  await page.fill("textarea[name=body]", "## What it does\n\nThe stomach is a muscular bag in the upper abdomen. Pain here means you have an ulcer and should take this dose.");
  await page.fill("textarea[name=parts]", "Fundus: the upper part\nPylorus: the outlet to the small intestine");
  await page.fill("textarea[name=sources]", "https://training.seer.cancer.gov/anatomy/digestive/regions/stomach.html");
  await page.locator("form").filter({ has: page.locator("select[name=kind]") }).getByRole("button", { name: "Save", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/anatomy\/c/);
  const wf = page.getByTestId("page-workflow");
  await wf.getByRole("button", { name: "Submit for review" }).click();
  await expect(wf).toContainText("Remove diagnosis, cure, dosing or prescribing wording");
});

test("editor drafts a diagram with labelled areas; drafts stay private; a second reviewer publishes", async ({ page, browser }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  const sys = await db.anatomyPage.findUniqueOrThrow({ where: { slug: "digestive-system" } });
  await page.goto(`/admin/anatomy/${sys.id}`);

  // New diagram: Servier credit is pre-filled.
  const form = page.locator("form").filter({ has: page.locator("input[name=image]") }).last();
  await expect(form.locator("input[name=sourceName]")).toHaveValue("Servier Medical Art");
  await form.locator("input[name=title]").fill("The digestive tract");
  await form.locator("input[name=image]").setInputFiles(pngFile());
  await form.locator("input[name=altText]").fill("Diagram of the digestive tract");
  await form.locator("textarea[name=description]").fill("The digestive tract runs from the mouth through the oesophagus and stomach to the small and large intestines.");
  await form.getByRole("button", { name: "Save diagram" }).click();
  const card = page.getByTestId("admin-diagram");
  await expect(card).toHaveCount(1);
  const d = await db.anatomyDiagram.findFirstOrThrow({ where: { pageId: sys.id } });
  expect([d.width, d.height, d.status]).toEqual([200, 150, "DRAFT"]);

  // Draw a labelled area and save it.
  const img = card.getByTestId("hotspot-editor").locator("img");
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBe(200);
  await img.scrollIntoViewIfNeeded();
  const box = (await img.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.6, { steps: 5 });
  await page.mouse.up();
  await card.getByLabel("Label", { exact: true }).fill("Stomach");
  await card.getByRole("button", { name: "Save labelled areas" }).click();
  await expect(card).toContainText("1 labelled area(s) saved.");
  const spots = JSON.parse((await db.anatomyDiagram.findUniqueOrThrow({ where: { id: d.id } })).hotspots);
  expect(spots).toHaveLength(1);
  expect(spots[0]).toMatchObject({ label: "Stomach" });
  expect(spots[0].x).toBeGreaterThan(15);
  expect(spots[0].w).toBeGreaterThan(20);

  // The author submits both but cannot approve their own diagram.
  await page.getByTestId("page-workflow").getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByTestId("page-workflow")).toContainText("Under review");
  await card.getByTestId("diagram-workflow").getByRole("button", { name: "Submit for review" }).click();
  await expect(card.getByTestId("diagram-workflow")).toContainText("Under review");
  await expect(card.getByTestId("diagram-workflow").getByRole("button", { name: "Approve", exact: true })).toHaveCount(0);

  // Not public yet: page and image are hidden from visitors.
  const visitor = await browser.newContext();
  expect((await visitor.request.get("/anatomy/digestive-system")).status()).toBe(404);
  expect((await visitor.request.get(`/api/anatomy/diagrams/${d.id}`)).status()).toBe(404);

  // A content reviewer approves the page and the diagram.
  const url = page.url();
  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER");
  await page.goto(url);
  await page.getByTestId("page-workflow").getByRole("button", { name: "Approve", exact: true }).click();
  await expect(page.getByTestId("page-workflow")).toContainText("Approved");
  await page.getByTestId("page-workflow").getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByTestId("page-workflow")).toContainText("Published");
  await page.getByTestId("diagram-workflow").getByRole("button", { name: "Approve", exact: true }).click();
  await expect(page.getByTestId("diagram-workflow")).toContainText("Approved");
  await page.getByTestId("diagram-workflow").getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByTestId("diagram-workflow")).toContainText("Published");
  expect(await db.auditLog.count({ where: { action: { in: ["ANATOMY_PAGE_APPROVE", "ANATOMY_DIAGRAM_APPROVE"] } } })).toBe(2);

  // Public page: diagram, labels, text description, credit, sources and reviewer.
  const v = await visitor.newPage();
  await v.goto("/anatomy");
  await expect(v.getByTestId("anatomy-systems")).toContainText("Digestive system");
  await v.goto("/anatomy/digestive-system");
  await expect(v.getByTestId("anatomy-note")).toContainText("Education only");
  const fig = v.getByTestId("anatomy-diagram");
  await expect(fig.locator("img")).toHaveAttribute("alt", "Diagram of the digestive tract");
  await expect(fig.getByTestId("diagram-credit")).toContainText("Servier Medical Art");
  await expect(fig.getByTestId("diagram-credit")).toContainText("CC BY 4.0");
  await expect(fig.getByTestId("diagram-description")).toContainText("oesophagus");
  await fig.getByTestId("hotspot").first().click();
  await expect(fig.getByTestId("hotspot-info")).toContainText("Stomach");
  await fig.getByRole("button", { name: "Zoom in" }).click();
  await expect(fig.getByTestId("zoom-level")).toHaveText("150%");
  await expect(v.getByTestId("anatomy-sources")).toContainText("seer.cancer.gov");
  await expect(v.getByTestId("anatomy-reviewed")).toContainText("Content Reviewer");
  expect((await visitor.request.get(`/api/anatomy/diagrams/${d.id}`)).status()).toBe(200);
  // The organ draft is still hidden; the sitemap lists only the published page.
  expect((await visitor.request.get("/anatomy/organs/stomach")).status()).toBe(404);
  const sitemap = await (await visitor.request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/anatomy/digestive-system");
  expect(sitemap).not.toContain("/anatomy/spine");
  await visitor.close();
});

test("Hindi page, and no sideways scrolling on a phone", async ({ page }) => {
  await page.context().clearCookies();
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/hi/anatomy");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("शरीर रचना");
  for (const p of ["/anatomy", "/anatomy/digestive-system", "/pa/anatomy/digestive-system"]) {
    await page.goto(p);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), p).toBeLessThanOrEqual(0);
  }
});

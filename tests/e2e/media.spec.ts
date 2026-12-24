// Media library in the browser (master command phase 4, 18 Dec 2026): upload with processing, search by tag, use as an
// article picture, usage blocks deletion, replace keeps the address, delete when unused, who may open it.
// Generated plain-colour pictures and a fictional TEST article in the isolated e2e database only.
import path from "node:path";
import sharp from "sharp";
import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.afterAll(async () => { await db.$disconnect(); });

const TITLE = "TEST Herb garden";
const colour = (w: number, h: number, g: number) => sharp({ create: { width: w, height: h, channels: 3, background: { r: 60, g, b: 80 } } });
let assetId = "";
let articleId = "";

test("Content Admin uploads a picture: refused if not a picture; otherwise resized with camera details removed", async ({ page }) => {
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  await page.goto("/admin/media");
  const form = page.getByTestId("media-upload");
  // A renamed text file.
  await form.locator("input[type=file]").setInputFiles({ name: "fake.jpg", mimeType: "image/jpeg", buffer: Buffer.from("not a picture, only text") });
  await form.getByLabel("Title").fill(TITLE);
  await form.getByLabel(/^Description for people/).fill("Rows of green herbs in a garden bed");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Upload" }).click();
  await expect(form).toContainText("Only JPG, PNG or WEBP pictures, or PDF documents, can be uploaded.");
  expect(await db.mediaAsset.count({ where: { title: TITLE } })).toBe(0);

  const photo = await colour(3000, 1000, 150).jpeg({ quality: 95 }).withExif({ IFD0: { Make: "TestCam" }, IFD3: { GPSLatitudeRef: "N", GPSLatitude: "30/1 54/1 0/1" } }).toBuffer();
  await form.locator("input[type=file]").setInputFiles({ name: "herbs.jpg", mimeType: "image/jpeg", buffer: photo });
  await form.getByLabel("Tags").fill("Garden, herbs, TEST");
  await form.getByRole("button", { name: "Upload" }).click();
  await expect(page).toHaveURL(/\/admin\/media\/c[a-z0-9]+$/);
  assetId = page.url().split("/").pop()!;
  await expect(page.getByTestId("media-details")).toContainText("2400×800");
  await expect(page.getByTestId("media-address")).toHaveValue(`/api/media/${assetId}`);
  await expect(page.getByTestId("media-usage")).toContainText("Not used anywhere yet.");

  const res = await page.request.get(`/api/media/${assetId}`);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toBe("image/jpeg");
  expect(res.headers()["x-content-type-options"]).toBe("nosniff");
  // The media route's own policy (nothing may run), not the site-wide page policy.
  expect(res.headers()["content-security-policy"]).toBe("default-src 'none'; img-src 'self'; sandbox");
  const meta = await sharp(Buffer.from(await res.body())).metadata();
  expect([meta.width, meta.height, meta.exif]).toEqual([2400, 800, undefined]);
  expect(await db.auditLog.count({ where: { action: "MEDIA_UPLOADED", entityId: assetId } })).toBe(1);
});

test("search by words and by tag; editing the description and tags", async ({ page }) => {
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  await page.goto("/admin/media?tag=herbs");
  await expect(page.getByTestId(`media-${assetId}`)).toBeVisible();
  await page.goto("/admin/media?tag=nothing-like-this");
  await expect(page.getByTestId(`media-${assetId}`)).toHaveCount(0);
  await page.goto("/admin/media?q=herb+garden");
  await expect(page.getByTestId(`media-${assetId}`)).toBeVisible();

  await page.goto(`/admin/media/${assetId}`);
  const edit = page.getByTestId("media-edit");
  await edit.getByLabel("Tags").fill("garden, herbs, TEST, Homepage");
  await edit.getByRole("button", { name: "Save" }).click();
  await expect(edit).toContainText("Saved.");
  expect((await db.mediaAsset.findUniqueOrThrow({ where: { id: assetId } })).tags).toBe(",garden,herbs,test,homepage,");
});

test("used as an article picture: listed under usage, cannot be deleted; replacing keeps the address", async ({ page }) => {
  const cat = await db.knowledgeCategory.findFirstOrThrow({ where: { system: "HOMOEOPATHY" } });
  const admin = await db.user.findUniqueOrThrow({ where: { email: "contentadmin@example.com" } });
  const art = await db.knowledgeArticle.create({ data: { slug: `test-media-article-${Date.now()}`, categoryId: cat.id, system: "HOMOEOPATHY", title: "TEST Media article", summary: "Fictional TEST article for the media library test.", body: "Fictional TEST text.", authorId: admin.id, authorName: admin.name } });
  articleId = art.id;

  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  await page.goto(`/admin/knowledge/${articleId}`);
  await page.getByLabel("Main picture (from the media library)").selectOption(assetId);
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect.poll(async () => (await db.knowledgeArticle.findUniqueOrThrow({ where: { id: articleId } })).imageName).toBe(assetId);
  // No description of its own: the library's is used.
  expect((await db.knowledgeArticle.findUniqueOrThrow({ where: { id: articleId } })).imageAlt).toBe("Rows of green herbs in a garden bed");

  await page.goto(`/admin/media/${assetId}`);
  await expect(page.getByTestId("media-usage")).toContainText("TEST Media article");
  await expect(page.getByTestId("media-delete")).toContainText("used in 1 places");
  await expect(page.getByTestId("media-delete").getByRole("button")).toHaveCount(0);

  const before = await page.request.get(`/api/media/${assetId}`);
  const png = await colour(500, 500, 40).png().toBuffer();
  const rep = page.getByTestId("media-replace");
  await rep.locator("input[type=file]").setInputFiles({ name: "square.png", mimeType: "image/png", buffer: png });
  await rep.getByRole("checkbox").check();
  await rep.getByRole("button", { name: "Replace" }).click();
  await expect(rep).toContainText("Replaced.");
  const after = await page.request.get(`/api/media/${assetId}`);
  expect(after.headers()["content-type"]).toBe("image/png");
  expect(after.headers()["etag"]).not.toBe(before.headers()["etag"]);
  const a = await db.mediaAsset.findUniqueOrThrow({ where: { id: assetId } });
  expect([a.version, a.width, a.height]).toEqual([2, 500, 500]);
});

test("once unused it can be deleted (with confirmation) and its address stops working", async ({ page }) => {
  await db.knowledgeArticle.update({ where: { id: articleId }, data: { imageName: null } });
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  await page.goto(`/admin/media/${assetId}`);
  await expect(page.getByTestId("media-usage")).toContainText("Not used anywhere yet.");
  const del = page.getByTestId("media-delete");
  await del.getByRole("button", { name: "Delete picture" }).click();
  await expect(del).toContainText("Tick the box to confirm.");
  await del.getByRole("checkbox").check();
  await del.getByRole("button", { name: "Delete picture" }).click();
  await expect(page).toHaveURL(/\/admin\/media$/);
  expect(await db.mediaAsset.count({ where: { id: assetId } })).toBe(0);
  expect((await page.request.get(`/api/media/${assetId}`)).status()).toBe(404);
  expect(await db.auditLog.count({ where: { action: "MEDIA_DELETED", entityId: assetId } })).toBe(1);
  await db.knowledgeArticle.delete({ where: { id: articleId } });
});

test("only roles with the media permission open the library", async ({ page }) => {
  await staffLogin(page, "writer@example.com", "CONTENT_WRITER", /\/admin/);
  await page.goto("/admin/media");
  await expect(page).not.toHaveURL(/\/admin\/media$/);
  await staffLogin(page, "marketing@example.com", "MARKETING_MANAGER", /\/admin/);
  await page.goto("/admin/media");
  await expect(page).toHaveURL(/\/admin\/media$/);
  await expect(page.getByTestId("media-upload")).toBeVisible();
  expect((await page.request.get("/api/media/..%2F..%2Fetc%2Fpasswd")).status()).toBe(404);
});

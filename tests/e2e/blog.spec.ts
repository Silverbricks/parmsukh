// P5 Blogs (owner decision 18 Dec 2026). The full journey from the owner's command: an administrator creates a category;
// a writer drafts (address made from the title) and submits; the editorial reviewer asks for corrections; the writer
// fixes them and submits again; the editorial review passes; a clinical reviewer approves; an administrator publishes;
// the public finds the post at /blogs, in search, by tag, in the sitemap and through the footer; it is featured and its
// readings counted; it is taken down, corrected, reviewed again and republished with a correction note; then withdrawn
// (with a public reason) and restored as a draft. The twelve approved categories are seeded; nothing else is.
// Fictional TEST category and posts in the isolated e2e database only, removed afterwards.
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const TITLE = "TEST Washing hands well";
const SLUG = "test-washing-hands-well"; // made from the title
const CAT = "test-blog-news";
let postUrl = "";

const wf = (page: Page) => page.getByTestId("knowledge-workflow");
// The status badge only (the workflow panel also prints the whole flow, which names every status).
const status = (page: Page) => page.getByTestId("knowledge-status");
const act = (page: Page, name: string) => wf(page).getByRole("button", { name, exact: true });
async function decide(page: Page, button: string, note?: string) {
  const form = wf(page).locator("form", { has: page.getByRole("button", { name: button, exact: true }) });
  if (note) await form.locator("textarea").fill(note);
  await form.getByRole("button", { name: button, exact: true }).click();
}
const as = {
  writer: (p: Page) => staffLogin(p, "writer@example.com", "CONTENT_WRITER", /\/admin/),
  editor: (p: Page) => staffLogin(p, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/), // editorial review + publish, no clinical approval
  clinician: (p: Page) => staffLogin(p, "reviewer@example.com", "CONTENT_REVIEWER", /\/admin/),
};

test.afterAll(async () => {
  const posts = await db.knowledgeArticle.findMany({ where: { slug: { startsWith: "test-washing-hands" } }, select: { id: true } });
  for (const a of posts) await db.contentRevision.deleteMany({ where: { entityId: a.id } });
  await db.knowledgeArticle.deleteMany({ where: { id: { in: posts.map((a) => a.id) } } });
  await db.knowledgeCategory.deleteMany({ where: { slug: CAT } });
  await db.$disconnect();
});

test("the twelve approved categories exist with no posts; the empty blog says so and the footer does not advertise it", async ({ page }) => {
  const cats = await db.knowledgeCategory.findMany({ where: { system: "BLOG" }, orderBy: { sort: "asc" }, select: { name: true, _count: { select: { articles: true } } } });
  expect(cats.map((c) => c.name)).toEqual(["Homoeopathy", "Ayurveda", "Herbal Wellness", "Skin & Hair Care", "Digestive Health", "Women's Wellness", "Children's Wellness", "Men's Wellness", "Lifestyle & Wellness", "Nutrition", "Health Research", "Natural Health Awareness"]);
  expect(cats.every((c) => c._count.articles === 0)).toBe(true);
  await page.goto("/blogs");
  await expect(page.getByTestId("blog-empty")).toBeVisible();
  await expect(page.getByTestId("blog-categories")).toHaveCount(0);
  await expect(page.getByTestId("footer-blog")).toHaveCount(0);
  await page.goto("/health-education");
  await expect(page).toHaveURL(/\/knowledge\/health-library$/);
  expect((await page.request.get("/blogs/no-such-post")).status()).toBe(404);
});

test("an administrator creates a category; a writer drafts a post with an automatic address; a taken address is refused", async ({ page }) => {
  await as.editor(page);
  await page.goto("/admin/knowledge/categories?system=BLOG");
  const create = page.locator("div.card", { has: page.getByRole("heading", { name: "Add category" }) });
  await create.locator("input[name=slug]").fill(CAT);
  await create.locator("input[name=name]").fill("TEST News");
  await create.getByRole("button").click();
  await expect(page.getByText("Category saved.")).toBeVisible();
  await expect.poll(() => db.knowledgeCategory.count({ where: { slug: CAT, system: "BLOG" } })).toBe(1);
  const cat = await db.knowledgeCategory.findUniqueOrThrow({ where: { slug: CAT } });

  await as.writer(page);
  await page.goto("/admin/knowledge/new?system=BLOG");
  await page.fill("input[name=title]", TITLE);
  await page.selectOption("select[name=categoryId]", cat.id);
  await page.fill("textarea[name=summary]", "Fictional TEST post: simple steps for washing hands.");
  await page.fill("textarea[name=body]", `## Use soap and water\n\n${"Wet your hands, use soap, rub all surfaces for twenty seconds, rinse and dry them with a clean towel. ".repeat(8)}`);
  await page.fill("textarea[name=references]", "Hand hygiene – World Health Organization, 2024. https://www.who.int/campaigns/world-hand-hygiene-day");
  await page.fill("input[name=tags]", "Hygiene, everyday habits");
  await page.getByLabel(/AI-assisted draft/).check();
  await page.getByRole("button", { name: "Create draft" }).click();
  await expect(page).toHaveURL(/\/admin\/knowledge\/c/);
  postUrl = page.url();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(TITLE);
  await expect(page.getByText(`/blogs/${SLUG}`).first()).toBeVisible();
  await expect(page.getByTestId("ai-assisted-badge")).toBeVisible();

  // A second post asking for the same address is refused; the server never reuses an address.
  await page.goto("/admin/knowledge/new?system=BLOG");
  await page.fill("input[name=title]", "TEST Another post");
  await page.fill("input[name=slug]", SLUG);
  await page.selectOption("select[name=categoryId]", cat.id);
  await page.fill("textarea[name=summary]", "Fictional TEST duplicate.");
  await page.fill("textarea[name=body]", "TEST body.");
  await page.getByRole("button", { name: "Create draft" }).click();
  await expect(page.getByText("That web address is already used.")).toBeVisible();
  await expect(page).toHaveURL(/\/new\?system=BLOG$/);
});

test("editorial review asks for corrections; the writer fixes them; editorial passes; only a clinical reviewer approves", async ({ page }) => {
  await as.writer(page);
  await page.goto(postUrl);
  await act(page, "Submit for editorial review").click();
  await expect(status(page)).toHaveText("Editorial review");
  await expect(act(page, "Pass editorial review")).toHaveCount(0);
  await expect(act(page, "Approve")).toHaveCount(0);
  await expect(act(page, "Publish")).toHaveCount(0);
  expect((await page.request.get(`/blogs/${SLUG}`)).status()).toBe(404);

  await as.editor(page);
  await page.goto(postUrl);
  await expect(act(page, "Approve")).toHaveCount(0); // editors have no clinical sign-off
  await decide(page, "Request changes", "Please add when to wash hands.");
  await expect(status(page)).toHaveText("Changes requested");

  await as.writer(page);
  await page.goto(postUrl);
  await expect(wf(page)).toContainText("Please add when to wash hands.");
  const body = page.locator("textarea[name=body]");
  await body.fill(`${await body.inputValue()}\n\n## When to wash\n\nBefore eating, after using the toilet and after coughing or sneezing.`);
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Draft saved.")).toBeVisible();
  await act(page, "Submit for editorial review").click();
  await expect(status(page)).toHaveText("Editorial review");

  await as.editor(page);
  await page.goto(postUrl);
  await decide(page, "Pass editorial review", "Wording and sources checked.");
  await expect(status(page)).toHaveText("Clinical review");
  await expect(act(page, "Approve")).toHaveCount(0);
  await expect(act(page, "Publish")).toHaveCount(0);

  await as.clinician(page);
  await page.goto(postUrl);
  await decide(page, "Approve");
  await expect(status(page)).toHaveText("Approved");
  const row = await db.knowledgeArticle.findUniqueOrThrow({ where: { slug: SLUG } });
  expect(row.editorialByName).not.toBe("");
  expect(row.reviewerName).not.toBe("");
  expect(row.editorialById).not.toBe(row.reviewerId);
  expect((await page.request.get(`/blogs/${SLUG}`)).status()).toBe(404); // approved is not yet published

  await as.editor(page);
  await page.goto(postUrl);
  await act(page, "Publish").click();
  await expect(status(page)).toHaveText("Published");
});

test("the public finds the post: list, search, tag, its page with author, reviewer, dates, sharing and data; sitemap; footer", async ({ page }) => {
  const row = await db.knowledgeArticle.findUniqueOrThrow({ where: { slug: SLUG }, select: { authorName: true, reviewerName: true } });
  await page.goto("/blogs");
  await expect(page.getByTestId("blog-list")).toContainText(TITLE);
  await expect(page.getByTestId("blog-categories")).toContainText("TEST News");
  await expect(page.getByTestId("footer-blog")).toHaveAttribute("href", "/blogs");

  await page.getByTestId("blog-search").getByRole("searchbox").fill("washing HANDS");
  await page.getByTestId("blog-search").getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/q=washing/);
  await expect(page.getByTestId("blog-list")).toContainText(TITLE);
  await page.goto("/blogs?q=zebra+crossing");
  await expect(page.getByTestId("blog-empty")).toContainText("No posts match");
  await page.goto("/blogs?tag=hygiene");
  await expect(page.getByTestId("blog-list")).toContainText(TITLE);

  await page.goto("/blogs");
  await page.getByRole("link", { name: TITLE, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/blogs/${SLUG}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(TITLE);
  const meta = page.getByTestId("article-meta");
  await expect(meta).toContainText(`Written by: ${row.authorName}`);
  await expect(meta).toContainText(`Medically reviewed by: ${row.reviewerName}`);
  await expect(meta).toContainText("Published:");
  await expect(page.getByTestId("blog-reading-time")).toContainText("min read");
  await expect(page.getByText("This post is general education, not personal medical advice.")).toBeVisible();
  await expect(page.getByTestId("medical-disclaimer")).toContainText("Never stop or change a prescribed medicine");
  await expect(page.getByTestId("blog-tags").getByRole("link", { name: "hygiene" })).toHaveAttribute("href", "/blogs?tag=hygiene");
  await expect(page.getByTestId("blog-share").getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", /wa\.me/);
  await expect(page.getByTestId("ai-assisted-badge")).toHaveCount(0); // internal only
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/blogs/${SLUG}$`));
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((x) => JSON.parse(x)).find((x) => x["@type"] === "BlogPosting");
  expect(ld).toMatchObject({ headline: TITLE, author: { "@type": "Person", name: row.authorName }, reviewedBy: { name: row.reviewerName } });
  expect(ld.datePublished).toBeTruthy();

  // Readings are counted (once per visitor and post), without touching the edit lock.
  await expect.poll(async () => (await db.knowledgeArticle.findUniqueOrThrow({ where: { slug: SLUG } })).views, { timeout: 10_000 }).toBeGreaterThanOrEqual(1);
  expect((await page.request.post("/api/blogs/view", { data: SLUG, headers: { "sec-fetch-site": "cross-site" } })).status()).toBe(403);

  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`/blogs/${SLUG}</loc>`);
  expect(sitemap).toMatch(/\/blogs<\/loc>/);
  // The shared knowledge address sends readers to the post's own address; other systems never show under /blogs.
  await page.goto(`/knowledge/${SLUG}`);
  await expect(page).toHaveURL(new RegExp(`/blogs/${SLUG}$`));
  const other = await db.knowledgeArticle.findFirstOrThrow({ where: { system: "HOMOEOPATHY", status: "PUBLISHED" }, select: { slug: true } });
  await page.goto(`/blogs/${other.slug}`);
  await expect(page).not.toHaveURL(/\/blogs\//);
});

test("featured on the blog; the blog desk shows queues, reading numbers, AI-assisted posts, the policy and the AI assistant off", async ({ page }) => {
  await as.editor(page);
  await page.goto(postUrl);
  await expect(wf(page).getByTestId("blog-views")).toContainText("views");
  await wf(page).getByRole("button", { name: "Feature on the blog" }).click();
  await expect(wf(page).getByRole("button", { name: "Stop featuring" })).toBeVisible();
  await page.goto("/blogs");
  await expect(page.getByTestId("blog-featured-post")).toContainText(TITLE);

  await page.goto("/admin/blog");
  await expect(page.getByTestId("blog-queue")).toContainText("Clinical review");
  await expect(page.getByTestId("blog-popular")).toContainText(TITLE);
  await expect(page.getByTestId("blog-featured-list")).toContainText(TITLE);
  await expect(page.getByTestId("blog-ai-list")).toContainText(TITLE);
  await expect(page.getByTestId("blog-policy")).toContainText("Never advise stopping prescribed medicine");
  await expect(page.getByTestId("blog-ai-assistant")).toContainText("Off");

  // A category used by a live post cannot be switched off or deleted.
  await page.goto("/admin/knowledge/categories?system=BLOG");
  const card = page.locator("div.card").filter({ hasText: `${CAT} ·` });
  await expect(card).toContainText("cannot be deleted");
  await card.getByLabel("Shown on the website").uncheck();
  await card.getByRole("button", { name: "Save", exact: true }).first().click();
  await expect(card).toContainText("has published blog posts");
  expect((await db.knowledgeCategory.findUniqueOrThrow({ where: { slug: CAT } })).active).toBe(true);
});

test("a correction: taken down, edited with a correction note, reviewed again by both reviewers and republished", async ({ page }) => {
  const first = (await db.knowledgeArticle.findUniqueOrThrow({ where: { slug: SLUG } })).publishedAt!;
  await as.editor(page);
  await page.goto(postUrl);
  await act(page, "Take down to edit").click();
  await expect(status(page)).toHaveText("Draft");
  expect((await page.request.get(`/blogs/${SLUG}`)).status()).toBe(404);
  const reset = await db.knowledgeArticle.findUniqueOrThrow({ where: { slug: SLUG } });
  expect([reset.reviewerName, reset.editorialByName]).toEqual(["", ""]); // every change is reviewed again

  await as.writer(page);
  await page.goto(postUrl);
  await page.fill("textarea[name=correctionNote]", "We clarified how long to rub your hands.");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Draft saved.")).toBeVisible();
  await act(page, "Submit for editorial review").click();
  await as.editor(page);
  await page.goto(postUrl);
  await decide(page, "Pass editorial review");
  await as.clinician(page);
  await page.goto(postUrl);
  await decide(page, "Approve");
  await as.editor(page);
  await page.goto(postUrl);
  await act(page, "Publish").click();
  await expect(status(page)).toHaveText("Published");

  const after = await db.knowledgeArticle.findUniqueOrThrow({ where: { slug: SLUG } });
  expect(after.publishedAt!.getTime()).toBe(first.getTime()); // first publication date kept
  expect(after.modifiedAt).not.toBeNull();
  await page.goto(`/blogs/${SLUG}`);
  await expect(page.getByTestId("blog-correction")).toContainText("We clarified how long to rub your hands.");
  await expect(page.getByTestId("blog-correction")).toContainText("Corrected on");

  // Revision history keeps the earlier text; the audit trail names who did each step, twice over.
  expect(await db.contentRevision.count({ where: { entity: "KnowledgeArticle", entityId: after.id } })).toBeGreaterThanOrEqual(2);
  const who = async (email: string) => (await db.user.findUniqueOrThrow({ where: { email } })).id;
  const [w, e, c] = [await who("writer@example.com"), await who("contentadmin@example.com"), await who("reviewer@example.com")];
  const trail = await db.auditLog.findMany({ where: { entity: "KnowledgeArticle", entityId: after.id }, orderBy: { createdAt: "asc" }, select: { action: true, userId: true } });
  const by = (action: string) => trail.filter((x) => x.action === action).map((x) => x.userId);
  expect(by("KNOWLEDGE_ARTICLE_CREATED")).toEqual([w]);
  expect(by("KNOWLEDGE_ARTICLE_SUBMIT")).toEqual([w, w, w]);
  expect(by("KNOWLEDGE_ARTICLE_REJECT")).toEqual([e]);
  expect(by("KNOWLEDGE_ARTICLE_EDITORIAL")).toEqual([e, e]);
  expect(by("KNOWLEDGE_ARTICLE_APPROVE")).toEqual([c, c]);
  expect(by("KNOWLEDGE_ARTICLE_PUBLISH")).toEqual([e, e]);
  expect(by("KNOWLEDGE_ARTICLE_REVISE")).toEqual([e]);
});

test("withdrawal needs a public reason; the address explains it; restored as a draft it goes through review again", async ({ page }) => {
  await as.editor(page);
  await page.goto(postUrl);
  const form = wf(page).locator("form", { has: page.getByRole("button", { name: "Withdraw from the site" }) });
  await expect(form.locator("textarea")).toHaveAttribute("required", "");
  await decide(page, "Withdraw from the site", "TEST: replaced by newer guidance.");
  await expect(status(page)).toHaveText("Archived");
  await expect(wf(page).getByTestId("withdrawn-note")).toContainText("replaced by newer guidance");

  await page.goto(`/blogs/${SLUG}`);
  await expect(page.getByTestId("blog-withdrawn")).toContainText("This post has been withdrawn");
  await expect(page.getByTestId("blog-withdrawn")).toContainText("Reason: TEST: replaced by newer guidance.");
  await expect(page.getByTestId("knowledge-article")).toHaveCount(0);
  await page.goto("/blogs");
  await expect(page.getByTestId("blog-empty")).toBeVisible();
  await expect(page.getByTestId("footer-blog")).toHaveCount(0);
  // Gone from search and the sitemap too; the audit trail records who withdrew it and why.
  await page.goto("/blogs?q=washing");
  await expect(page.getByTestId("blog-empty")).toBeVisible();
  expect(await (await page.request.get("/sitemap.xml")).text()).not.toContain(`/blogs/${SLUG}<`);
  const withdrawal = await db.auditLog.findFirstOrThrow({ where: { action: "KNOWLEDGE_ARTICLE_ARCHIVE", entityId: (await db.knowledgeArticle.findUniqueOrThrow({ where: { slug: SLUG } })).id }, include: { user: { select: { email: true } } } });
  expect(withdrawal.user?.email).toBe("contentadmin@example.com");
  expect(withdrawal.meta).toContain("replaced by newer guidance");
  await page.goto("/admin/blog");
  await expect(page.getByTestId("blog-withdrawn-list")).toContainText("replaced by newer guidance");

  await page.goto(postUrl);
  await act(page, "Restore as draft").click();
  await expect(status(page)).toHaveText("Draft");
  expect((await page.request.get(`/blogs/${SLUG}`)).status()).toBe(200); // the withdrawal notice stays until republished
  expect((await db.knowledgeArticle.findUniqueOrThrow({ where: { slug: SLUG } })).status).toBe("DRAFT");

  // Once nothing uses the TEST category any more it can be deleted (the post is removed first by this test only).
  await db.knowledgeArticle.deleteMany({ where: { slug: SLUG } });
  await page.goto("/admin/knowledge/categories?system=BLOG");
  const card = page.locator("div.card").filter({ hasText: `${CAT} ·` });
  await card.getByRole("checkbox", { name: /Yes, delete/ }).check();
  await card.getByRole("button", { name: "Delete category" }).click();
  await expect.poll(() => db.knowledgeCategory.count({ where: { slug: CAT } })).toBe(0);
});

test("tampered forms cannot skip a review: a writer who rewrites the action is refused and nothing changes", async ({ page }) => {
  const writer = await db.user.findUniqueOrThrow({ where: { email: "writer@example.com" } });
  const cat = await db.knowledgeCategory.findUniqueOrThrow({ where: { slug: "blog-nutrition" } });
  const a = await db.knowledgeArticle.create({ data: {
    slug: "test-washing-hands-bypass", system: "BLOG", categoryId: cat.id, title: "TEST bypass attempt", summary: "Fictional TEST.", status: "IN_REVIEW",
    body: "Fictional TEST body for a permission check. ".repeat(10), references: "TEST – Example, 2026. https://www.who.int/", authorId: writer.id, authorName: writer.name,
  } });
  await as.writer(page);
  await page.goto(`/admin/knowledge/${a.id}`);
  // The writer's only workflow button here is "Archive" (their own post); its form is reused with another action.
  for (const [status, action] of [["IN_REVIEW", "EDITORIAL"], ["IN_REVIEW", "APPROVE"], ["CLINICAL_REVIEW", "APPROVE"], ["APPROVED", "PUBLISH"]] as const) {
    await db.knowledgeArticle.update({ where: { id: a.id }, data: { status } });
    await page.goto(`/admin/knowledge/${a.id}`);
    const f = wf(page).locator("form").filter({ has: page.locator('input[name=action]') }).first();
    await f.locator("input[name=action]").evaluate((el, v) => { (el as HTMLInputElement).value = v; }, action);
    await f.getByRole("button").click();
    await expect(wf(page).locator("p.bg-red-50")).toBeVisible(); // refused by the server
    const now = await db.knowledgeArticle.findUniqueOrThrow({ where: { id: a.id } });
    expect([action, now.status, now.reviewerId, now.editorialById, now.publishedAt]).toEqual([action, status, null, null, null]);
  }
  expect((await page.request.get("/blogs/test-washing-hands-bypass")).status()).toBe(404);
  // Every refused attempt is in the audit log with who tried what and why it was refused.
  const refused = await db.auditLog.findMany({ where: { action: "KNOWLEDGE_ARTICLE_REFUSED", entityId: a.id }, include: { user: { select: { email: true } } } });
  expect(refused.map((r) => r.user?.email)).toEqual(Array(4).fill("writer@example.com"));
  expect(refused.map((r) => JSON.parse(r.meta ?? "{}").action).sort()).toEqual(["APPROVE", "APPROVE", "EDITORIAL", "PUBLISH"]);
  await db.knowledgeArticle.delete({ where: { id: a.id } });
});

test("access: signed-out visitors and roles without permission are refused the blog desk, categories and homepage manager", async ({ page }) => {
  for (const p of ["/admin/blog", "/admin/homepage", "/admin/homepage/preview", "/admin/knowledge/categories?system=BLOG"]) {
    await page.goto(p);
    await expect(page, p).not.toHaveURL(new RegExp(`${p.split("?")[0]}$`));
  }
  await staffLogin(page, "marketing@example.com", "MARKETING_MANAGER", /\/admin/);
  for (const p of ["/admin/blog", "/admin/homepage", "/admin/knowledge?system=BLOG"]) {
    await page.goto(p);
    await expect(page, p).not.toHaveURL(new RegExp(`${p.split("?")[0]}$`));
  }
  await as.writer(page);
  await page.goto("/admin/blog");
  await expect(page.getByTestId("blog-ai-assistant")).toContainText("Off"); // writers may read the desk
  for (const p of ["/admin/homepage/preview", "/admin/knowledge/categories"]) {
    await page.goto(`${p}?system=BLOG`);
    await expect(page, p).not.toHaveURL(new RegExp(`${p}\\?system=BLOG$`));
  }
});

test("script in search, tags or a correction note is shown as text, never run; the view counter rejects bad input", async ({ page }) => {
  let dialogs = 0;
  page.on("dialog", (d) => { dialogs++; void d.dismiss(); });
  await page.goto(`/blogs?q=${encodeURIComponent('<script>alert(1)</script>')}&tag=${encodeURIComponent('<img src=x onerror=alert(2)>')}`);
  await expect(page.getByTestId("blog-search").getByRole("searchbox")).toHaveValue("<script>alert(1)</script>");
  await expect(page.locator("img[src=x]")).toHaveCount(0);
  const writer = await db.user.findUniqueOrThrow({ where: { email: "writer@example.com" } });
  const cat = await db.knowledgeCategory.findUniqueOrThrow({ where: { slug: "blog-nutrition" } });
  await db.knowledgeArticle.create({ data: {
    slug: "test-washing-hands-xss", system: "BLOG", categoryId: cat.id, title: "TEST <b>markup</b> title", summary: "Fictional TEST.", status: "PUBLISHED", publishedAt: new Date(),
    body: "Fictional TEST body. ".repeat(20), references: "TEST – Example, 2026. https://www.who.int/", authorId: writer.id, authorName: writer.name, reviewerName: "TEST Reviewer",
    tags: ",<script>x</script>,", correctionNote: "<img src=x onerror=alert(3)>",
  } });
  await page.goto("/blogs/test-washing-hands-xss");
  await expect(page.getByTestId("blog-correction")).toContainText("<img src=x onerror=alert(3)>");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("TEST <b>markup</b> title");
  await expect(page.locator("img[src=x]")).toHaveCount(0);
  expect(dialogs).toBe(0);
  expect((await page.request.post("/api/blogs/view", { data: "../etc/passwd" })).status()).toBe(400);
  expect((await page.request.post("/api/blogs/view", { data: "x' OR 1=1 --" })).status()).toBe(400);
  await db.knowledgeArticle.deleteMany({ where: { slug: "test-washing-hands-xss" } });
});

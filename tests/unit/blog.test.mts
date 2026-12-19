// P5 Blogs (18 Dec 2026): blog posts are a knowledge system with their own address.
import { test } from "node:test";
import assert from "node:assert/strict";
const { knowledgeHref, articleHref, knowledgeCategoryHref, KNOWLEDGE_SYSTEM_KEYS } = await import("../../src/lib/knowledge-systems.ts");
const { PUBLIC_FIXED_PATHS } = await import("../../src/lib/public-pages.ts");

test("blog posts live at /blogs/{slug}; the hub at /blogs is a public page", () => {
  assert.ok(KNOWLEDGE_SYSTEM_KEYS.includes("BLOG"));
  assert.equal(knowledgeHref("BLOG"), "/blogs");
  assert.equal(knowledgeHref("BLOG", "eat-well"), "/blogs/eat-well");
  assert.equal(articleHref("BLOG", { slug: "eat-well", category: { slug: "news", section: "" } }), "/blogs/eat-well");
  assert.equal(knowledgeHref("HOMOEOPATHY", "eat-well"), "/knowledge/eat-well");
  assert.ok(PUBLIC_FIXED_PATHS.includes("/blogs"));
  assert.equal(knowledgeCategoryHref("BLOG", "blog-nutrition"), "/blogs?category=blog-nutrition");
});

const { knowledgeActionProblem, allowedKnowledgeActions, KNOWLEDGE_ACTIONS } = await import("../../src/lib/knowledge.ts");
const { blogDate, readingMinutes, slugFromTitle, freeSlug, normaliseBlogTags, tagList, matchesSearch, shareLinks, reviewOverdue } = await import("../../src/lib/blog.ts");
const { BLOG_CATEGORIES, BLOG_CATEGORIES_HI, BLOG_CATEGORIES_PA } = await import("../../prisma/knowledge/blog-categories.ts");
const { ROLE_PERMISSIONS, isLockedPermission, EDITABLE_PERMISSIONS } = await import("../../src/lib/rbac.ts");

type P = "content:review" | "content:publish" | "content:editAll" | "content:editorial";
const actor = (uid: string, perms: P[]) => ({ uid, can: (p: P) => perms.includes(p) });
const writer = actor("w", []), editor = actor("e", ["content:editorial", "content:editAll"]), clinician = actor("c", ["content:review", "content:editAll"]);
const admin = actor("a", ["content:publish", "content:editAll"]), everything = actor("w", ["content:review", "content:editorial", "content:publish", "content:editAll"]);
const post = (status: string, authorId = "w") => ({ status, authorId, system: "BLOG" });

test("blog workflow: Draft → Editorial review → Clinical review → Approved → Published, each step by the right person", () => {
  assert.equal(knowledgeActionProblem("SUBMIT", post("DRAFT"), writer), null);
  assert.equal(KNOWLEDGE_ACTIONS.SUBMIT.to, "IN_REVIEW");
  // The clinical reviewer cannot skip the editorial review.
  assert.equal(knowledgeActionProblem("APPROVE", post("IN_REVIEW"), clinician), "editorialFirst");
  assert.equal(knowledgeActionProblem("EDITORIAL", post("IN_REVIEW"), writer), "editorOnly");
  assert.equal(knowledgeActionProblem("EDITORIAL", post("IN_REVIEW"), clinician), "editorOnly");
  assert.equal(knowledgeActionProblem("EDITORIAL", post("IN_REVIEW"), editor), null);
  assert.equal(KNOWLEDGE_ACTIONS.EDITORIAL.to, "CLINICAL_REVIEW");
  // Editors cannot give the clinical sign-off; only content:review can.
  assert.equal(knowledgeActionProblem("APPROVE", post("CLINICAL_REVIEW"), editor), "reviewerOnly");
  assert.equal(knowledgeActionProblem("APPROVE", post("CLINICAL_REVIEW"), clinician), null);
  // Publishing needs approval first and the publish permission.
  assert.equal(knowledgeActionProblem("PUBLISH", post("CLINICAL_REVIEW"), admin), "wrongStatus");
  assert.equal(knowledgeActionProblem("PUBLISH", post("APPROVED"), clinician), "publisherOnly");
  assert.equal(knowledgeActionProblem("PUBLISH", post("APPROVED"), admin), null);
  // Writers cannot publish or approve anything, whatever status they claim.
  for (const s of ["DRAFT", "IN_REVIEW", "CLINICAL_REVIEW", "APPROVED"]) {
    assert.notEqual(knowledgeActionProblem("PUBLISH", post(s), writer), null);
    assert.notEqual(knowledgeActionProblem("APPROVE", post(s), writer), null);
  }
});

test("blog workflow: nobody passes or approves their own post, even holding every permission", () => {
  assert.equal(knowledgeActionProblem("EDITORIAL", post("IN_REVIEW", "w"), everything), "ownWork");
  assert.equal(knowledgeActionProblem("APPROVE", post("CLINICAL_REVIEW", "w"), everything), "ownWork");
  assert.deepEqual(allowedKnowledgeActions(post("IN_REVIEW", "w"), everything).filter((a) => a === "EDITORIAL" || a === "APPROVE"), []);
});

test("blog workflow: changes can be requested at either review; other systems keep their single review", () => {
  assert.equal(knowledgeActionProblem("REJECT", post("IN_REVIEW"), editor), null);
  assert.equal(knowledgeActionProblem("REJECT", post("CLINICAL_REVIEW"), editor), "reviewerOnly");
  assert.equal(knowledgeActionProblem("REJECT", post("CLINICAL_REVIEW"), clinician), null);
  assert.equal(knowledgeActionProblem("REJECT", post("IN_REVIEW"), writer), "editorOnly");
  const homeo = { status: "IN_REVIEW", authorId: "w", system: "HOMOEOPATHY" };
  assert.equal(knowledgeActionProblem("APPROVE", homeo, clinician), null);
  assert.equal(knowledgeActionProblem("EDITORIAL", homeo, editor), "wrongStatus");
  assert.equal(knowledgeActionProblem("REJECT", homeo, editor), "reviewerOnly");
  // Taking a live post down, or withdrawing it, is a publisher's decision.
  assert.equal(knowledgeActionProblem("ARCHIVE", post("PUBLISHED"), editor), "publisherOnly");
  assert.equal(knowledgeActionProblem("ARCHIVE", post("PUBLISHED"), admin), null);
  assert.equal(knowledgeActionProblem("REVISE", post("PUBLISHED"), writer), "publisherOnly");
});

test("editorial review permission: editable in the roles editor; clinical approval stays locked", () => {
  assert.ok(EDITABLE_PERMISSIONS.includes("content:editorial"));
  assert.ok(isLockedPermission("content:review"));
  assert.ok(ROLE_PERMISSIONS.CONTENT_REVIEWER.includes("content:editorial"));
  assert.ok(ROLE_PERMISSIONS.CONTENT_ADMIN.includes("content:editorial"));
  assert.ok(ROLE_PERMISSIONS.SUPER_ADMIN.includes("content:editorial"));
  assert.ok(!ROLE_PERMISSIONS.CONTENT_WRITER.includes("content:editorial"));
  assert.ok(!ROLE_PERMISSIONS.CONTENT_ADMIN.includes("content:review"));
});

test("the twelve approved categories, in order, with drafts in Hindi and Punjabi; no posts are seeded", () => {
  assert.deepEqual(BLOG_CATEGORIES.map((c) => c.name), [
    "Homoeopathy", "Ayurveda", "Herbal Wellness", "Skin & Hair Care", "Digestive Health", "Women's Wellness", "Children's Wellness",
    "Men's Wellness", "Lifestyle & Wellness", "Nutrition", "Health Research", "Natural Health Awareness",
  ]);
  assert.deepEqual(BLOG_CATEGORIES.map((c) => c.sort), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.equal(new Set(BLOG_CATEGORIES.map((c) => c.slug)).size, 12);
  for (const c of BLOG_CATEGORIES) { assert.ok(BLOG_CATEGORIES_HI.categories[c.slug]?.name); assert.ok(BLOG_CATEGORIES_PA.categories[c.slug]?.name); }
});

test("reading time, tags, web addresses, search, share links and review dates", async () => {
  assert.equal(readingMinutes(""), 1);
  // Staging acceptance (19 Dec 2026): a post published at 23:42 UTC on 18 Dec is 19 Dec in India, on the list and the post page alike.
  assert.equal(blogDate(new Date("2026-12-18T23:42:00Z")), "19 Dec 2026");
  assert.equal(blogDate(new Date("2026-12-18T10:00:00Z")), "18 Dec 2026");
  assert.equal(readingMinutes(Array(1000).fill("word").join(" ")), 5);
  assert.equal(readingMinutes("## Heading\n\n- item\n!> note"), 1);
  assert.equal(normaliseBlogTags(" Sleep, WINTER ,sleep,,"), ",sleep,winter,");
  assert.deepEqual(tagList(",sleep,winter,"), ["sleep", "winter"]);
  assert.equal(slugFromTitle("Eat Well in Winter!"), "eat-well-in-winter");
  assert.equal(slugFromTitle("Skin & Hair: Café basics"), "skin-and-hair-cafe-basics");
  assert.equal(slugFromTitle("नींद"), "");
  const used = new Set(["eat-well", "eat-well-2"]);
  assert.equal(await freeSlug("eat-well", async (s) => used.has(s)), "eat-well-3");
  assert.equal(await freeSlug("", async () => false), null);
  assert.ok(matchesSearch({ title: "Sleep in winter", summary: "Rest", tags: ",sleep," }, "WINTER sleep"));
  assert.ok(!matchesSearch({ title: "Sleep", summary: "Rest" }, "sleep diet"));
  const links = shareLinks("https://www.parmsukh.com/blogs/a b", "T&C");
  assert.ok(links.every((l) => !l.href.includes(" ")));
  assert.ok(links.find((l) => l.key === "whatsapp")!.href.includes("T%26C"));
  assert.ok(reviewOverdue("2026-01-01", new Date("2026-12-18T00:00:00Z")));
  assert.ok(!reviewOverdue("2027-01-01", new Date("2026-12-18T00:00:00Z")));
  assert.ok(!reviewOverdue(null));
});

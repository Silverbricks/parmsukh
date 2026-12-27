// Growth Centre phase 9 (F3): the block page builder. Addresses, safe blocks, the editor form, review checks,
// visibility, page settings, and the managed-page workflow applied to builder pages.
import { test } from "node:test";
import assert from "node:assert/strict";

const pb = await import("../../src/lib/page-blocks.ts");
const mp = await import("../../src/lib/managed-page-rules.ts");

test("addresses: lower-case words and hyphens, 3–60 characters; builder keys are c-{address}", () => {
  for (const s of ["about-our-clinic", "faq", "winter-2027"]) assert.ok(pb.slugOk(s), s);
  for (const s of ["", "ab", "About", "a--b", "-a", "a-", "a b", "a/b", "../x", "x".repeat(61)]) assert.ok(!pb.slugOk(s), s);
  assert.equal(pb.customKey("faq"), "c-faq");
  assert.ok(pb.isCustomKey("c-faq"));
  assert.ok(!pb.isCustomKey("ABOUT"));
  assert.ok(!pb.isCustomKey("c-../x"));
  assert.equal(mp.pagePath({ key: "c-faq", slug: "faq" }), "/pages/faq");
  assert.equal(mp.pagePath({ key: "ABOUT" }), "/about");
  assert.ok(mp.isPageKey("c-faq") && mp.isPageKey("CONTACT") && !mp.isPageKey("c-") && !mp.isPageKey("NOPE"));
});

test("buttons lead to this site or https only; canonical addresses stay on PARMSUKH", () => {
  for (const h of ["/contact", "/pages/faq", "https://www.who.int/health-topics"]) assert.ok(pb.buttonHrefOk(h), h);
  for (const h of ["javascript:alert(1)", "//evil.example", "http://example.com", "https://u:p@example.com", "https://example.com:8443/", "data:text/html,x", "/a\\b"]) assert.ok(!pb.buttonHrefOk(h), h);
  for (const c of ["", "/pages/faq", "https://www.parmsukh.com/pages/faq"]) assert.ok(pb.canonicalOk(c), c);
  for (const c of ["https://evil.example/pages/faq", "https://www.parmsukh.com.evil.example/x", "/pages/faq?x=1", "//evil.example"]) assert.ok(!pb.canonicalOk(c), c);
  assert.equal(pb.parseSettings(JSON.stringify({ noindex: true, canonical: "https://evil.example/", ogImage: "m1" })).canonical, "");
});

test("blocks are plain data: unknown types dropped, text trimmed and limited, control characters removed", () => {
  const b = pb.parseBlocks([{ type: "heading", text: "  Hello\nthere  " }, { type: "script", text: "<script>" }, { type: "text", text: "a\u0000b" }, { type: "notice", tone: "danger", text: "x" }, "junk"]);
  assert.deepEqual(b, [{ type: "heading", text: "Hello there" }, { type: "text", text: "ab" }, { type: "notice", tone: "info", text: "x" }]);
  assert.equal(pb.parseBlocks(Array.from({ length: 60 }, () => ({ type: "text", text: "x" }))).length, pb.MAX_BLOCKS);
  assert.equal((pb.cleanBlock({ type: "heading", text: "h".repeat(500) }) as { text: string }).text.length, pb.HEADING_MAX);
});

test("editor form: position numbers reorder, Remove deletes, one new block is added", () => {
  const f: Record<string, string> = {
    blk_en_count: "3",
    blk_en_0_type: "heading", blk_en_0_text: "First", blk_en_0_pos: "3",
    blk_en_1_type: "text", blk_en_1_text: "Second", blk_en_1_pos: "1",
    blk_en_2_type: "button", blk_en_2_label: "Go", blk_en_2_href: "/contact", blk_en_2_pos: "2", blk_en_2_del: "on",
    blk_en_add: "image",
  };
  const out = pb.blocksFromForm((n) => f[n] ?? "", "en");
  assert.deepEqual(out.map((b) => b.type), ["text", "heading", "image"]);
  assert.equal(pb.blocksFromForm((n) => ({ blk_en_count: "999", blk_en_add: "evil" } as Record<string, string>)[n] ?? "", "en").length, 0);
});

test("saving refuses broken values; sending for review also needs content and no empty blocks", () => {
  const ok = [{ type: "heading" as const, text: "Hi" }];
  assert.deepEqual(pb.blockProblems(ok, { forReview: true }), []);
  assert.deepEqual(pb.blockProblems([{ type: "text", text: "" }], { forReview: false }), []);
  assert.ok(pb.blockProblems([{ type: "text", text: "" }], { forReview: true }).includes("blockEmpty"));
  assert.ok(pb.blockProblems([], { forReview: true }).includes("blocksNone"));
  assert.ok(pb.blockProblems([{ type: "button", label: "Go", href: "javascript:x" }], { forReview: false }).includes("blockLink"));
  const ids = new Set(["m1"]);
  assert.ok(pb.blockProblems([{ type: "image", media: "m2", alt: "A picture", caption: "" }], { forReview: false, mediaIds: ids }).includes("blockImage"));
  assert.ok(pb.blockProblems([{ type: "image", media: "m1", alt: "", caption: "" }], { forReview: false, mediaIds: ids }).includes("blockAlt"));
  // Builder pages: English needs a title and content; a fixed page's text rules do not apply.
  assert.deepEqual(mp.pageProblems({ en: { title: "My page", body: "", blocks: ok } }, { custom: true, forReview: true }), []);
  assert.ok(mp.pageProblems({ en: { title: "My page", body: "", blocks: [] } }, { custom: true, forReview: true }).includes("blocksNone"));
  assert.deepEqual(mp.pageProblems({ en: { title: "My page", body: "", blocks: [] } }, { custom: true }), []);
  assert.ok(mp.pageProblems({ en: { title: "My page", body: "short" } }).includes("body"));
});

test("visibility: public for everyone, members after sign-in, staff only for staff", () => {
  assert.ok(pb.audienceAllows("PUBLIC", "GUEST"));
  assert.ok(!pb.audienceAllows("MEMBERS", "GUEST") && pb.audienceAllows("MEMBERS", "MEMBER") && pb.audienceAllows("MEMBERS", "STAFF"));
  assert.ok(!pb.audienceAllows("STAFF", "MEMBER") && pb.audienceAllows("STAFF", "STAFF"));
  assert.equal(pb.audienceOf("ADMINS"), "PUBLIC");
});

test("workflow: health builder pages need the clinical reviewer; unpublish is for publishers; authors never approve their own", () => {
  const roles = (perms: string[]) => (p: string) => perms.includes(p);
  const health = { key: "c-flu", status: "IN_REVIEW", authorId: "w", health: true };
  assert.equal(mp.pageActionProblem("APPROVE", health, { uid: "e", can: roles(["content:edit", "content:editorial"]) }), "clinicalOnly");
  assert.equal(mp.pageActionProblem("APPROVE", health, { uid: "r", can: roles(["content:review"]) }), null);
  assert.equal(mp.pageActionProblem("APPROVE", { ...health, health: false }, { uid: "e", can: roles(["content:edit", "content:editorial"]) }), null);
  assert.equal(mp.pageActionProblem("APPROVE", health, { uid: "w", can: roles(["content:review"]) }), "ownWork");
  const live = { key: "c-flu", status: "PUBLISHED", authorId: "w", health: true };
  assert.equal(mp.pageActionProblem("UNPUBLISH", live, { uid: "w", can: roles(["content:edit"]) }), "publisherOnly");
  assert.equal(mp.pageActionProblem("UNPUBLISH", live, { uid: "a", can: roles(["content:edit", "content:publish"]) }), null);
  assert.equal(mp.PAGE_ACTIONS.UNPUBLISH.to, "APPROVED");
  assert.equal(mp.pageActionProblem("UNPUBLISH", { ...live, status: "APPROVED" }, { uid: "a", can: roles(["content:publish", "content:edit"]) }), "wrongStatus");
});

test("published text: an approved translation with blocks, otherwise English; search fields carried", () => {
  const texts = { en: { title: "Hello", body: "", blocks: [{ type: "heading", text: "H" }], seoTitle: "S", description: "D" }, hi: { title: "नमस्ते", body: "", blocks: [{ type: "heading", text: "ह" }], approved: false } };
  assert.equal(mp.publishedText(texts, "hi")!.lang, "en");
  assert.equal(mp.publishedText({ ...texts, hi: { ...texts.hi, approved: true } }, "hi")!.lang, "hi");
  assert.equal(mp.publishedText(texts, "en")!.seoTitle, "S");
  assert.equal(mp.publishedText({ en: { title: "T", body: "", blocks: [] } }, "en"), null);
});

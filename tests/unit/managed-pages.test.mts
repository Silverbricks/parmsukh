// Addendum AD phase 6: managed pages (workflow, approvals, per-language publishing, safe text) and PDF media screening.
import { describe, test } from "node:test";
import assert from "node:assert/strict";

const r = await import("../../src/lib/managed-page-rules.ts");
const { pdfProblem, mediaKindOf } = await import("../../src/lib/media-rules.ts");

const actor = (uid: string, perms: string[]) => ({ uid, can: (p: string) => perms.includes(p) });
const writer = actor("w", ["content:edit"]);
const editor = actor("e", ["content:edit", "content:editorial"]);
const clinical = actor("c", ["content:edit", "content:review"]);
const publisher = actor("p", ["content:edit", "content:publish"]);
const page = (key: string, status: string, authorId: string | null = "w") => ({ key, status, authorId });

describe("AD P6 managed pages: workflow", () => {
  test("the four fixed pages and their addresses", () => {
    assert.deepEqual(Object.keys(r.MANAGED_PAGES), ["ABOUT", "CONTACT", "SPIRITUAL_PROTECTION", "EMERGENCY_INFORMATION"]);
    assert.equal(r.keyForSlug("emergency-information"), "EMERGENCY_INFORMATION");
    assert.equal(r.keyForSlug("emergency-services"), null);
    assert.equal(r.isManagedPageKey("toString"), false);
    assert.equal(r.MANAGED_PAGES.EMERGENCY_INFORMATION.health, true);
    assert.equal(r.MANAGED_PAGES.ABOUT.health, false);
  });
  test("steps only from the right status", () => {
    assert.equal(r.pageActionProblem("PUBLISH", page("ABOUT", "DRAFT"), publisher), "wrongStatus");
    assert.equal(r.pageActionProblem("APPROVE", page("ABOUT", "DRAFT"), editor), "wrongStatus");
    assert.equal(r.pageActionProblem("RESTORE", page("ABOUT", "PUBLISHED"), publisher), "wrongStatus");
    assert.equal(r.pageActionProblem("SUBMIT", page("ABOUT", "DRAFT"), writer), null);
    assert.equal(r.pageActionProblem("ARCHIVE", page("ABOUT", "ARCHIVED"), publisher), "wrongStatus");
  });
  test("no permission at all is refused", () => {
    assert.equal(r.pageActionProblem("SUBMIT", page("ABOUT", "DRAFT"), actor("x", [])), "noPermission");
  });
  test("a writer cannot approve; an editor can approve an ordinary page but not their own", () => {
    assert.equal(r.pageActionProblem("APPROVE", page("ABOUT", "IN_REVIEW"), writer), "reviewerOnly");
    assert.equal(r.pageActionProblem("APPROVE", page("ABOUT", "IN_REVIEW", "w"), editor), null);
    assert.equal(r.pageActionProblem("APPROVE", page("ABOUT", "IN_REVIEW", "e"), editor), "ownWork");
    assert.equal(r.pageActionProblem("REJECT", page("ABOUT", "IN_REVIEW", "e"), editor), null, "sending back own work is allowed");
  });
  test("the health page needs the clinical reviewer", () => {
    assert.equal(r.pageActionProblem("APPROVE", page("EMERGENCY_INFORMATION", "IN_REVIEW"), editor), "clinicalOnly");
    assert.equal(r.pageActionProblem("REJECT", page("EMERGENCY_INFORMATION", "IN_REVIEW"), editor), "clinicalOnly");
    assert.equal(r.pageActionProblem("APPROVE", page("EMERGENCY_INFORMATION", "IN_REVIEW", "w"), clinical), null);
    assert.equal(r.pageActionProblem("APPROVE", page("EMERGENCY_INFORMATION", "IN_REVIEW", "c"), clinical), "ownWork");
  });
  test("publishing, archiving and restoring need the publisher", () => {
    assert.equal(r.pageActionProblem("PUBLISH", page("ABOUT", "APPROVED"), editor), "publisherOnly");
    assert.equal(r.pageActionProblem("PUBLISH", page("ABOUT", "APPROVED"), publisher), null);
    assert.equal(r.pageActionProblem("ARCHIVE", page("ABOUT", "PUBLISHED"), clinical), "publisherOnly");
    assert.equal(r.pageActionProblem("RESTORE", page("ABOUT", "ARCHIVED"), publisher), null);
  });
});

describe("AD P6 managed pages: texts and languages", () => {
  test("English title and body are required; lengths and languages checked", () => {
    assert.deepEqual(r.pageProblems({}), ["title", "body"]);
    assert.deepEqual(r.pageProblems({ en: { title: "About us", body: "short" } }), ["body"]);
    assert.deepEqual(r.pageProblems({ en: { title: "About us", body: "x".repeat(25) } }), []);
    assert.ok(r.pageProblems({ en: { title: "t".repeat(121), body: "x".repeat(25) } }).includes("titleLong"));
    assert.ok(r.pageProblems({ en: { title: "About", body: "x".repeat(25) }, xx: { title: "a", body: "b" } }).includes("language"));
  });
  test("bad stored JSON reads as empty", () => {
    assert.deepEqual(r.parsePageTexts("{oops"), {});
    assert.deepEqual(r.parsePageTexts(null), {});
  });
  test("an unapproved translation never shows: English does", () => {
    const t = { en: { title: "About", body: "English text" }, hi: { title: "परिचय", body: "हिंदी", approved: false }, pa: { title: "ਜਾਣ", body: "ਪੰਜਾਬੀ", approved: true } };
    assert.equal(r.publishedText(t, "hi")?.lang, "en");
    assert.equal(r.publishedText(t, "pa")?.lang, "pa");
    assert.equal(r.publishedText({}, "en"), null);
  });
  test("live only when published, due and not archived", () => {
    const now = new Date("2026-12-24T10:00:00Z");
    assert.equal(r.pageLive({ status: "PUBLISHED", publishedJson: "{}", publishAt: null }, now), true);
    assert.equal(r.pageLive({ status: "PUBLISHED", publishedJson: "{}", publishAt: new Date("2026-12-25T00:00:00Z") }, now), false);
    assert.equal(r.pageLive({ status: "ARCHIVED", publishedJson: "{}", publishAt: null }, now), false);
    assert.equal(r.pageLive({ status: "DRAFT", publishedJson: "", publishAt: null }, now), false);
    assert.equal(r.pageLive({ status: "DRAFT", publishedJson: "{}", publishAt: null }, now), true, "the earlier published version stays while a new draft is worked on");
  });
  test("text becomes blocks; markup stays text", () => {
    const b = r.toBlocks("## Heading\n\nA paragraph\nsecond line\n\n- one\n- two\n\n<script>alert(1)</script>");
    assert.deepEqual(b, [
      { kind: "h", text: "Heading" },
      { kind: "p", text: "A paragraph\nsecond line" },
      { kind: "ul", items: ["one", "two"] },
      { kind: "p", text: "<script>alert(1)</script>" },
    ]);
  });
});

describe("AD P6 media: PDF screening", () => {
  const pdf = (body: string) => Buffer.from(`%PDF-1.4\n${body}\n%%EOF\n`, "latin1");
  test("a plain PDF is accepted and is a document", () => {
    assert.equal(pdfProblem(pdf("1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj")), null);
    assert.equal(mediaKindOf("application/pdf"), "DOCUMENT");
    assert.equal(mediaKindOf("image/png"), "IMAGE");
  });
  test("active content is refused", () => {
    for (const bad of ["/JavaScript", "/JS (app.alert(1))", "/Launch", "/OpenAction 3 0 R", "/AA << >>", "/EmbeddedFiles", "/EmbeddedFile", "/XFA", "/RichMedia", "/SubmitForm", "/ImportData"])
      assert.equal(pdfProblem(pdf(`1 0 obj << ${bad} >> endobj`)), "active", bad);
  });
  test("hex-escaped names are decoded before the check", () => {
    assert.equal(pdfProblem(pdf("1 0 obj << /S /J#61vaScript >> endobj")), "active");
    assert.equal(pdfProblem(pdf("1 0 obj << /#4Aavascript >> endobj")), null, "names are case-sensitive: /Javascript is not an action");
    assert.equal(pdfProblem(pdf("1 0 obj << /#4A#53 (x) >> endobj")), "active");
  });
  test("compressed object streams are refused with their own reason", () => {
    assert.equal(pdfProblem(pdf("5 0 obj << /Type /ObjStm /N 3 >> stream x endstream endobj")), "packed");
  });
  test("not a PDF, or cut short", () => {
    assert.equal(pdfProblem(Buffer.from("hello")), "broken");
    assert.equal(pdfProblem(Buffer.from("%PDF-1.4\n1 0 obj << >> endobj")), "broken");
  });
});

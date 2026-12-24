// Addendum AD phase 7: the side-by-side language states mean the same thing for every kind of text.
import { describe, test } from "node:test";
import assert from "node:assert/strict";

const s = await import("../../src/lib/language-status.ts");

describe("AD P7 language status", () => {
  test("managed pages", () => {
    const texts = { en: { title: "About", body: "x" }, hi: { title: "परिचय", body: "y", approved: false }, pa: { title: "ਜਾਣ", body: "z", approved: true } };
    assert.equal(s.pageLangState(texts, {}, "en", false, false), "draft");
    assert.equal(s.pageLangState(texts, {}, "pa", false, false), "approved");
    assert.equal(s.pageLangState(texts, { en: texts.en }, "en", true, false), "live");
    assert.equal(s.pageLangState(texts, { en: texts.en }, "hi", true, false), "draft", "unapproved Hindi: English is shown");
    assert.equal(s.pageLangState(texts, { en: texts.en }, "en", false, false), "draft", "published but not yet due");
    assert.equal(s.pageLangState({}, {}, "hi", false, false), "missing");
    assert.equal(s.pageLangState(texts, { en: texts.en }, "en", true, true), "ended");
  });
  test("announcements", () => {
    const texts = { en: { heading: "Closed on Monday", body: "" }, hi: { heading: "सोमवार बंद", body: "", approved: false }, pa: { heading: "ਸੋਮਵਾਰ", body: "", approved: true } };
    assert.equal(s.announcementLangState(texts, "LIVE", "en"), "live");
    assert.equal(s.announcementLangState(texts, "LIVE", "hi"), "draft");
    assert.equal(s.announcementLangState(texts, "LIVE", "pa"), "live");
    assert.equal(s.announcementLangState(texts, "SCHEDULED", "pa"), "approved");
    assert.equal(s.announcementLangState(texts, "IN_REVIEW", "en"), "draft");
    assert.equal(s.announcementLangState(texts, "EXPIRED", "en"), "ended");
    assert.equal(s.announcementLangState(texts, "WITHDRAWN", "pa"), "ended");
    assert.equal(s.announcementLangState({}, "LIVE", "hi"), "missing");
  });
  test("templates and database content", () => {
    assert.equal(s.templateLangState(undefined), "missing");
    assert.equal(s.templateLangState({ status: "DRAFT" }), "draft");
    assert.equal(s.templateLangState({ status: "APPROVED" }), "approved");
    assert.equal(s.templateLangState({ status: "ARCHIVED" }), "ended");
    assert.equal(s.contentLangState(undefined, "h"), "missing");
    assert.equal(s.contentLangState({ published: null, draft: "{}", sourceHash: null }, "h"), "draft");
    assert.equal(s.contentLangState({ published: "{}", draft: null, sourceHash: "old" }, "h"), "outdated");
    assert.equal(s.contentLangState({ published: "{}", draft: "{}", sourceHash: "h" }, "h"), "live");
  });
  test("tally counts every state", () => {
    const t = s.tally(["live", "live", "draft", "outdated", "missing"]);
    assert.deepEqual({ total: t.total, live: t.live, draft: t.draft, outdated: t.outdated, missing: t.missing, approved: t.approved, ended: t.ended }, { total: 5, live: 2, draft: 1, outdated: 1, missing: 1, approved: 0, ended: 0 });
  });
  test("wording coverage per area", () => {
    const keys = ["emails.a", "emails.b", "emails.c", "other.x"];
    const file = { "emails.a": "क", "emails.b": "ख" };
    const rows = [{ key: "emails.a", value: null, draft: null, reviewedValue: "क" }, { key: "emails.c", value: "ग", draft: "घ", reviewedValue: null }];
    assert.deepEqual(s.namespaceCoverage("emails", "hi", keys, file, rows), { total: 3, translated: 3, reviewed: 1, drafts: 1 });
    assert.equal(s.namespaceCoverage("email", "hi", keys, file, rows).total, 0, "a prefix of another area's name does not count");
  });
});

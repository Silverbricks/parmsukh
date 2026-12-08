// Rules for admin translation edits and the coverage report.
import { describe, test } from "node:test";
import assert from "node:assert/strict";

const r = await import("../../src/i18n/review.ts");

describe("translation edits", () => {
  test("valid", () => assert.equal(r.translationProblem("hi", "nav.header.allOf", "{section} – सब देखें"), null));
  test("placeholders and tags must be kept", () => {
    assert.match(r.translationProblem("hi", "nav.header.allOf", "सब देखें")!, /\{section\}/);
    assert.match(r.translationProblem("pa", "nav.footer.emergency", "112 'ਤੇ ਕਾਲ ਕਰੋ")!, /<b>/);
  });
  test("unknown key, unknown language, empty text", () => {
    assert.ok(r.translationProblem("hi", "nope.nothing", "x"));
    assert.ok(r.translationProblem("fr", "nav.section.home", "Accueil"));
    assert.ok(r.translationProblem("hi", "nav.section.home", "   "));
  });
  test("safety wording is flagged for review first", () => {
    assert.ok(r.isSafetyKey("nav.footer.emergency"));
    assert.ok(!r.isSafetyKey("nav.section.shop"));
  });
  test("coverage counts reviewed text only while it still matches", async () => {
    const { FILE_MESSAGES } = await import("../../src/i18n/messages.ts");
    const k = "nav.section.home";
    const base = r.coverage("hi", []);
    assert.equal(base.reviewed, 0);
    assert.equal(base.translated, base.total);
    const ok = r.coverage("hi", [{ key: k, value: null, draft: null, reviewedValue: FILE_MESSAGES.hi[k] }]);
    assert.equal(ok.reviewed, 1);
    const stale = r.coverage("hi", [{ key: k, value: "मुखपृष्ठ", draft: null, reviewedValue: FILE_MESSAGES.hi[k] }]);
    assert.equal(stale.reviewed, 0);
  });
});

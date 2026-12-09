import { test } from "node:test";
import assert from "node:assert/strict";
// Rules for Hindi/Punjabi versions of database content (Global Multilingual SRS).
const { CONTENT_FIELDS, contentTranslationProblems, parseFields, sourceFields, sourceHash } = await import("../../src/lib/content-i18n.ts");
const { languageNames, regionName } = await import("../../src/i18n/format.ts");

const english = { name: "Poor sleep", summary: "Short spells are common.", seekHelp: "See a doctor if it lasts.", emergencySigns: "Call 112 now.", sources: "" };

test("a translation can be published only when every English field is translated", () => {
  const partial = { name: "खराब नींद", summary: "छोटे दौर आम हैं।" };
  assert.deepEqual(contentTranslationProblems("condition", english, partial, { complete: false }), []);
  const missing = contentTranslationProblems("condition", english, partial, { complete: true });
  assert.ok(missing.includes("missing:seekHelp") && missing.includes("missing:emergencySigns"));
});

test("the emergency number and web links must survive translation", () => {
  const tr = { name: "खराब नींद", summary: "x", seekHelp: "y", emergencySigns: "तुरंत आपातकालीन नंबर पर कॉल करें।" };
  assert.ok(contentTranslationProblems("condition", english, tr, { complete: true }).includes("emergency:emergencySigns"));
  const withLink = { ...english, evidenceNote: "See https://example.org/a" };
  assert.ok(contentTranslationProblems("condition", withLink, { evidenceNote: "देखें" }, { complete: false }).includes("url:evidenceNote"));
});

test("the fingerprint changes when the English changes, and ignores fields that are not translated", () => {
  const row = { id: "1", ...english, status: "PUBLISHED", slug: "poor-sleep" };
  assert.equal(sourceHash("condition", row), sourceHash("condition", { ...row, status: "PAUSED", slug: "other" }));
  assert.notEqual(sourceHash("condition", row), sourceHash("condition", { ...row, summary: "Changed." }));
  assert.deepEqual(Object.keys(sourceFields("category", { name: "Herbal" })), [...CONTENT_FIELDS.category]);
});

test("stored translations are read defensively", () => {
  assert.deepEqual(parseFields("not json"), {});
  assert.deepEqual(parseFields('["a"]'), {});
  assert.deepEqual(parseFields('{"name":"नाम","n":3}'), { name: "नाम" });
});

test("country and language names follow the reader's language", () => {
  assert.equal(regionName("IN", "hi-IN", "India"), "भारत");
  assert.match(languageNames("English, Hindi, Punjabi, Klingon", "pa-IN"), /ਪੰਜਾਬੀ.*Klingon$/);
  assert.equal(languageNames("English", "en-IN"), "English");
});

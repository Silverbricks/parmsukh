import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
// Ayurveda Knowledge Centre on the shared knowledge engine: addresses, sections, categories and safety wording.
const S = await import("../../src/lib/knowledge-systems.ts");
const P = await import("../../src/lib/public-pages.ts");
const { AYURVEDA_CATEGORIES, AYURVEDA_CATEGORIES_HI, AYURVEDA_CATEGORIES_PA } = await import("../../prisma/knowledge/ayurveda-categories.ts");
const loc = (l: string) => JSON.parse(readFileSync(new URL(`../../src/locales/${l}/ayurveda.json`, import.meta.url), "utf8"));

test("Ayurveda hub and sections under /treatments/ayurveda, pages under /knowledge", () => {
  assert.ok(S.isKnowledgeSystem("AYURVEDA"));
  assert.equal(S.knowledgeHref("AYURVEDA"), "/treatments/ayurveda");
  assert.equal(S.knowledgeHref("AYURVEDA", "ashwagandha", "herbs"), "/knowledge/ashwagandha");
  assert.equal(S.sectionHref("AYURVEDA", "doshas"), "/treatments/ayurveda/doshas");
  assert.equal(S.sectionKey("AYURVEDA", "doshas"), "ayurveda.section.doshas.title");
  assert.equal(S.knowledgeCategoryHref("AYURVEDA", "ay-herbs", "herbs"), "/treatments/ayurveda/herbs#cat-ay-herbs");
  for (const s of S.AYURVEDA_SECTIONS) {
    assert.ok(S.RESERVED_SLUGS.has(s), s);
    assert.ok(P.PUBLIC_FIXED_PATHS.includes(`/treatments/ayurveda/${s}`), s);
  }
  assert.equal(S.usesBodyParts("AYURVEDA"), false);
});

test("one Ayurveda category per section, each with Hindi and Punjabi drafts", () => {
  assert.equal(AYURVEDA_CATEGORIES.length, S.AYURVEDA_SECTIONS.length);
  for (const s of S.AYURVEDA_SECTIONS) assert.ok(AYURVEDA_CATEGORIES.some((c) => c.section === s), s);
  for (const c of AYURVEDA_CATEGORIES) {
    assert.ok(AYURVEDA_CATEGORIES_HI.categories[c.slug]?.name && AYURVEDA_CATEGORIES_HI.categories[c.slug]?.description, c.slug);
    assert.ok(AYURVEDA_CATEGORIES_PA.categories[c.slug]?.name && AYURVEDA_CATEGORIES_PA.categories[c.slug]?.description, c.slug);
    // Structure only: no dose or cure wording in category text.
    assert.doesNotMatch(`${c.name} ${c.description}`, /\b(cure|cures|\d+\s?(mg|g|ml)\b)/i, c.slug);
  }
});

test("every section has a title and intro in all three languages, and the three kinds of information are explained", () => {
  for (const l of ["en", "hi", "pa"]) {
    const j = loc(l);
    for (const s of S.AYURVEDA_SECTIONS) assert.ok(j.section[s]?.title && j.section[s]?.intro, `${l} ${s}`);
    for (const k of ["traditional", "scientific", "reviewed"]) assert.ok(j.kinds[k] && j.kinds[`${k}Text`], `${l} ${k}`);
    assert.match(j.safetyBanner, /\{number\}/, l);
    assert.ok(j.disclaimer.p1 && j.disclaimer.p2, l);
  }
});

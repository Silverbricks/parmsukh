import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
// Physiotherapy on the shared knowledge engine: sectioned addresses, body explorer areas, facts, and the seed content rules.
const K = await import("../../src/lib/knowledge.ts");
const M = await import("../../src/lib/knowledge-markup.ts");
const S = await import("../../src/lib/knowledge-systems.ts");
const { PHYSIO_CATEGORIES, PHYSIO_CATEGORIES_HI, PHYSIO_CATEGORIES_PA } = await import("../../prisma/knowledge/physio-categories.ts");
const { WELLNESS_CATEGORIES } = await import("../../prisma/knowledge/wellness-categories.ts");
const { CATEGORIES } = await import("../../prisma/knowledge/homoeopathy-en-part2.ts");

const optional = async (file: string, name: string) => (existsSync(new URL(`../../prisma/knowledge/${file}`, import.meta.url)) ? (await import(`../../prisma/knowledge/${file}`))[name] ?? [] : []);
const ARTICLES = [
  ...(await optional("physio-en-about.ts", "PHYSIO_ARTICLES_ABOUT")),
  ...(await optional("physio-en-conditions-a.ts", "PHYSIO_CONDITIONS_A")),
  ...(await optional("physio-en-conditions-b.ts", "PHYSIO_CONDITIONS_B")),
  ...(await optional("physio-en-exercises.ts", "PHYSIO_EXERCISES")),
  ...(await optional("physio-en-exercises.ts", "PHYSIO_POSTURE")),
  ...(await optional("physio-en-techniques.ts", "PHYSIO_TECHNIQUES")),
];
const FAQS = await optional("physio-en-techniques.ts", "PHYSIO_FAQS");
const catOf = new Map(PHYSIO_CATEGORIES.map((c) => [c.slug, c]));

test("physiotherapy addresses (URL SRS)", () => {
  assert.equal(S.knowledgeHref("PHYSIOTHERAPY"), "/treatments/physiotherapy");
  assert.equal(S.knowledgeHref("PHYSIOTHERAPY", "sciatica", "conditions"), "/knowledge/sciatica");
  assert.equal(S.knowledgeHref("PHYSIOTHERAPY", "heel-raises", "exercises"), "/knowledge/exercises/heel-raises");
  assert.equal(S.knowledgeHref("PHYSIOTHERAPY", "sciatica", "bogus"), "/knowledge/sciatica");
  assert.equal(S.sectionHref("PHYSIOTHERAPY", "conditions"), "/knowledge/physiotherapy-conditions");
  assert.equal(S.sectionHref("PHYSIOTHERAPY", "exercises"), "/knowledge/exercise-library");
  assert.equal(S.sectionHref("PHYSIOTHERAPY", "posture"), "/treatments/physiotherapy/posture");
  assert.equal(S.knowledgeCategoryHref("PHYSIOTHERAPY", "physio-knee", "conditions"), "/knowledge/physiotherapy-conditions#cat-physio-knee");
  for (const r of ["faq", "body-parts", "find-physiotherapist", ...S.PHYSIO_SECTIONS]) assert.ok(S.RESERVED_SLUGS.has(r), r);
  assert.deepEqual(S.systemSections("WELLNESS"), []);
});

test("body parts and facts are parsed strictly", () => {
  assert.deepEqual(S.splitBodyParts("knee, nonsense,lower-back"), ["knee", "lower-back"]);
  for (const p of [...S.BODY_PARTS.front, ...S.BODY_PARTS.back]) assert.ok(S.ALL_BODY_PARTS.includes(p));
  assert.deepEqual(S.parseFacts("Body part: Knee\nno colon here\nDifficulty:  Beginner "), [{ label: "Body part", value: "Knee" }, { label: "", value: "no colon here" }, { label: "Difficulty", value: "Beginner" }]);
});

test("21 categories, each in a real section, with valid body parts and Hindi and Punjabi names", () => {
  assert.equal(PHYSIO_CATEGORIES.length, 21);
  const others = new Set([...WELLNESS_CATEGORIES, ...CATEGORIES].map((c) => c.slug));
  for (const c of PHYSIO_CATEGORIES) {
    assert.ok(S.PHYSIO_SECTIONS.includes(c.section as never), `${c.slug} section`);
    assert.deepEqual(S.splitBodyParts(c.bodyParts ?? ""), (c.bodyParts ?? "").split(",").filter(Boolean), `${c.slug} body parts`);
    assert.ok(!others.has(c.slug), `${c.slug} clashes with another system`);
    assert.match(PHYSIO_CATEGORIES_HI.categories[c.slug].name, /[ऀ-ॿ]/);
    assert.match(PHYSIO_CATEGORIES_PA.categories[c.slug].name, /[਀-੿]/);
  }
  // Every body-explorer area leads somewhere.
  const covered = new Set(PHYSIO_CATEGORIES.flatMap((c) => S.splitBodyParts(c.bodyParts ?? "")));
  for (const p of S.ALL_BODY_PARTS) assert.ok(covered.has(p), `body part ${p} has no category`);
});

test("seed articles pass the publishing rules, carry safety boxes and never give doses", () => {
  const slugs = new Set(ARTICLES.map((a: { slug: string }) => a.slug));
  assert.equal(slugs.size, ARTICLES.length, "duplicate slugs");
  for (const a of ARTICLES) {
    assert.deepEqual(K.articleProblems(a, { forPublish: true }), [], a.slug);
    assert.ok(catOf.has(a.category), `${a.slug} category ${a.category}`);
    assert.ok(!S.RESERVED_SLUGS.has(a.slug), `${a.slug} reserved`);
    assert.ok(a.seoTitle.length <= 60, `${a.slug} seoTitle`);
    assert.ok(!K.FORBIDDEN_KNOWLEDGE_CLAIMS.test(`${a.title}\n${a.summary}\n${a.body}`), `${a.slug} wording`);
    const blocks = M.parseBody(a.body);
    assert.ok(blocks.some((b) => b.t === "box"), `${a.slug} has a safety or evidence box`);
    for (const r of K.referenceList(a.references)) assert.match(r.url ?? "", /^https:\/\//, `${a.slug} reference`);
    // SRS §7: repetitions and dosage are never universal.
    assert.ok(!/\b\d+\s*(reps|repetitions|sets)\b/i.test(`${a.facts ?? ""}`), `${a.slug} facts give a dose`);
    for (const f of S.parseFacts(a.facts ?? "")) assert.ok(f.label.length <= 40 && f.value.length <= 200, `${a.slug} fact ${f.label}`);
  }
  const exercises = ARTICLES.filter((a: { category: string }) => catOf.get(a.category)?.section === "exercises");
  for (const e of exercises) for (const l of ["Body part", "Difficulty"]) assert.ok(S.parseFacts(e.facts ?? "").some((f) => f.label === l), `${e.slug} fact ${l}`);
});

test("physiotherapy FAQs are short, safe and point at real articles", () => {
  const slugs = new Set(ARTICLES.map((a: { slug: string }) => a.slug));
  assert.equal(new Set(FAQS.map((f: { sort: number }) => f.sort)).size, FAQS.length);
  for (const f of FAQS) {
    assert.ok(f.question.length <= 300 && f.answer.length <= 4000, `faq ${f.sort}`);
    assert.ok(!K.FORBIDDEN_KNOWLEDGE_CLAIMS.test(`${f.question}\n${f.answer}`), `faq ${f.sort} wording`);
    if (f.article && slugs.size >= 50) assert.ok(slugs.has(f.article), `faq ${f.sort} article ${f.article}`);
  }
});

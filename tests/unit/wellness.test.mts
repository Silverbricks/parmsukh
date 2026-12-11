import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
// Natural Wellness on the shared knowledge engine: systems, evidence lines, and the seed content checks.
const K = await import("../../src/lib/knowledge.ts");
const M = await import("../../src/lib/knowledge-markup.ts");
const S = await import("../../src/lib/knowledge-systems.ts");
const { WELLNESS_CATEGORIES, WELLNESS_CATEGORIES_HI, WELLNESS_CATEGORIES_PA } = await import("../../prisma/knowledge/wellness-categories.ts");
const { ARTICLES_PART1 } = await import("../../prisma/knowledge/homoeopathy-en-part1.ts");
const { ARTICLES_PART2 } = await import("../../prisma/knowledge/homoeopathy-en-part2.ts");

const optional = async (file: string, name: string) => (existsSync(new URL(`../../prisma/knowledge/${file}`, import.meta.url)) ? (await import(`../../prisma/knowledge/${file}`))[name] ?? [] : []);
const ARTICLES = [
  ...(await optional("wellness-en-part1.ts", "WELLNESS_ARTICLES_PART1")),
  ...(await optional("wellness-en-part2.ts", "WELLNESS_ARTICLES_PART2")),
  ...(await optional("wellness-en-part3.ts", "WELLNESS_ARTICLES_PART3")),
];
const FAQS = await optional("wellness-en-faqs.ts", "WELLNESS_FAQS");

test("each system has its own hub; every article has one /knowledge address (URL SRS)", () => {
  assert.equal(S.knowledgeHref("HOMOEOPATHY"), "/knowledge/homoeopathy");
  assert.equal(S.knowledgeHref("WELLNESS"), "/treatments/natural-wellness");
  assert.equal(S.knowledgeHref("WELLNESS", "healthy-sleep-habits"), "/knowledge/healthy-sleep-habits");
  assert.equal(S.knowledgeCategoryHref("WELLNESS", "nutrition"), "/treatments/natural-wellness/category/nutrition");
  assert.equal(S.knowledgeCategoryHref("HOMOEOPATHY", "safety"), "/knowledge/homoeopathy#topic-safety");
  assert.equal(S.faqHref("HOMOEOPATHY"), "/knowledge/homoeopathy/faq");
  assert.equal(S.knowledgeHref("NOT-A-SYSTEM", "x"), "/knowledge/x");
  assert.ok(S.isKnowledgeSystem("WELLNESS"));
  assert.ok(!S.isKnowledgeSystem("wellness"));
  for (const r of ["faqs", "categories", "tools"]) assert.ok(S.RESERVED_SLUGS.has(r));
});

test("evidence lines are parsed per claim, and unknown levels stay plain text", () => {
  const b = M.parseBody("[evidence:strong] Regular activity lowers the risk of heart disease.\ncontinued here\n\n[evidence:bogus] Not a label.");
  assert.equal(b[0].t, "evidence");
  assert.equal((b[0] as { level: string }).level, "strong");
  assert.match(M.plainText("[evidence:limited] Early studies only."), /Early studies only/);
  assert.equal(b[1].t, "p");
  assert.equal(b.length, 2);
  // An evidence line ends a running list.
  const l = M.parseBody("- one\n[evidence:moderate] claim");
  assert.deepEqual(l.map((x) => x.t), ["ul", "evidence"]);
  assert.ok(M.WIDGETS.includes("tool:breathing" as never) && M.WIDGETS.includes("tool:checklist" as never));
});

test("twelve Natural Wellness categories, translated into Hindi and Punjabi", () => {
  assert.equal(WELLNESS_CATEGORIES.length, 12);
  assert.deepEqual(WELLNESS_CATEGORIES.map((c) => c.sort), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  for (const c of WELLNESS_CATEGORIES) {
    assert.ok(WELLNESS_CATEGORIES_HI.categories[c.slug]?.name, `hi ${c.slug}`);
    assert.ok(WELLNESS_CATEGORIES_PA.categories[c.slug]?.name, `pa ${c.slug}`);
    assert.match(WELLNESS_CATEGORIES_HI.categories[c.slug].name, /[ऀ-ॿ]/);
    assert.match(WELLNESS_CATEGORIES_PA.categories[c.slug].name, /[਀-੿]/);
  }
  const homoeo = new Set(["understanding", "medicines", "evidence", "safety", "life-stages", "getting-help"]);
  for (const c of WELLNESS_CATEGORIES) assert.ok(!homoeo.has(c.slug), `category slug ${c.slug} clashes with Homoeopathy`);
});

test("Natural Wellness seed articles pass the publishing rules and use the shared structure", () => {
  const catSlugs = new Set(WELLNESS_CATEGORIES.map((c) => c.slug));
  const slugs = new Set(ARTICLES.map((a: { slug: string }) => a.slug));
  const homoeoSlugs = new Set([...ARTICLES_PART1, ...ARTICLES_PART2].map((a) => a.slug));
  assert.equal(slugs.size, ARTICLES.length, "duplicate slugs");
  for (const a of ARTICLES) {
    assert.deepEqual(K.articleProblems(a, { forPublish: true }), [], a.slug);
    assert.ok(catSlugs.has(a.category), `${a.slug} category`);
    assert.ok(!homoeoSlugs.has(a.slug) && !S.RESERVED_SLUGS.has(a.slug), `${a.slug} clashes`);
    assert.ok(a.seoTitle.length <= 60, `${a.slug} seoTitle`);
    const blocks = M.parseBody(a.body);
    assert.ok(blocks.some((b) => b.t === "evidence"), `${a.slug} has evidence labels`);
    assert.ok(blocks.some((b) => b.t === "box" && (b.kind === "emergency" || b.kind === "warning")), `${a.slug} has a safety box`);
    for (const h of ["What it is", "Who should be careful", "What the evidence says"]) assert.ok(blocks.some((b) => b.t === "h2" && b.text === h), `${a.slug} section ${h}`);
    for (const r of a.related) assert.ok(slugs.size < 12 || slugs.has(r), `${a.slug} related ${r}`);
    for (const r of K.referenceList(a.references)) assert.match(r.url ?? "", /^https:\/\//, `${a.slug} reference`);
  }
});

test("Natural Wellness FAQs are short, safe and point at real articles", () => {
  const slugs = new Set(ARTICLES.map((a: { slug: string }) => a.slug));
  const sorts = new Set(FAQS.map((f: { sort: number }) => f.sort));
  assert.equal(sorts.size, FAQS.length);
  for (const f of FAQS) {
    assert.ok(f.question.length <= 300 && f.answer.length <= 4000, `faq ${f.sort}`);
    assert.ok(!K.FORBIDDEN_KNOWLEDGE_CLAIMS.test(`${f.question}\n${f.answer}`), `faq ${f.sort} wording`);
    if (f.article && slugs.size >= 12) assert.ok(slugs.has(f.article), `faq ${f.sort} article ${f.article}`);
  }
});

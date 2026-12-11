import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
// Lifestyle Guidance on the shared knowledge engine: sections, BMI rules, banners, enquiry topics and seed content rules.
const K = await import("../../src/lib/knowledge.ts");
const S = await import("../../src/lib/knowledge-systems.ts");
const L = await import("../../src/lib/lifestyle.ts");
const B = await import("../../src/lib/banners.ts");
const E = await import("../../src/lib/enquiries.ts");
const { LIFESTYLE_CATEGORIES, LIFESTYLE_CATEGORIES_HI, LIFESTYLE_CATEGORIES_PA } = await import("../../prisma/knowledge/lifestyle-categories.ts");

const optional = async (file: string, name: string) => (existsSync(new URL(`../../prisma/knowledge/${file}`, import.meta.url)) ? (await import(`../../prisma/knowledge/${file}`))[name] ?? [] : []);
const PARTS: [string, string][] = [
  ["lifestyle-en-health-habits.ts", "LIFESTYLE_HEALTH_HABITS"], ["lifestyle-en-nutrition.ts", "LIFESTYLE_NUTRITION"],
  ["lifestyle-en-vitamins-1.ts", "LIFESTYLE_VITAMINS_1"], ["lifestyle-en-vitamins-2.ts", "LIFESTYLE_VITAMINS_2"],
  ["lifestyle-en-minerals-foods.ts", "LIFESTYLE_MINERALS"], ["lifestyle-en-minerals-foods.ts", "LIFESTYLE_FOODS"],
  ["lifestyle-en-diet-meals.ts", "LIFESTYLE_DIET_MEALS"], ["lifestyle-en-weight-exercise.ts", "LIFESTYLE_WEIGHT"], ["lifestyle-en-weight-exercise.ts", "LIFESTYLE_EXERCISE"],
  ["lifestyle-en-sleep-mind-age.ts", "LIFESTYLE_SLEEP_MIND_AGE"], ["lifestyle-en-age.ts", "LIFESTYLE_AGE"], ["lifestyle-en-special-faqs.ts", "LIFESTYLE_SPECIAL"],
];
const ARTICLES = (await Promise.all(PARTS.map(([f, n]) => optional(f, n)))).flat();
const FAQS = await optional("lifestyle-en-special-faqs.ts", "LIFESTYLE_FAQS");
const catOf = new Map(LIFESTYLE_CATEGORIES.map((c) => [c.slug, c]));

test("lifestyle hub and sections under /wellness, pages under /knowledge (URL SRS)", () => {
  assert.equal(S.knowledgeHref("LIFESTYLE"), "/wellness");
  assert.equal(S.knowledgeHref("LIFESTYLE", "vitamin-d", "nutrition"), "/knowledge/vitamin-d");
  assert.equal(S.sectionHref("LIFESTYLE", "nutrition"), "/wellness/nutrition");
  assert.equal(S.faqHref("LIFESTYLE"), "/wellness/faq");
  for (const r of ["faq", "tools", "contact", ...S.LIFESTYLE_SECTIONS]) assert.ok(S.RESERVED_SLUGS.has(r), r);
  assert.ok(S.levelSection("LIFESTYLE", "exercise") && !S.levelSection("LIFESTYLE", "sleep"));
  assert.equal(S.usesBodyParts("LIFESTYLE"), false);
});

test("every lifestyle category sits in a real section and has Hindi and Punjabi drafts", () => {
  assert.equal(LIFESTYLE_CATEGORIES.length, 18);
  for (const c of LIFESTYLE_CATEGORIES) {
    assert.ok((S.LIFESTYLE_SECTIONS as readonly string[]).includes(c.section!), c.slug);
    assert.ok(LIFESTYLE_CATEGORIES_HI.categories[c.slug]?.name, c.slug);
    assert.ok(LIFESTYLE_CATEGORIES_PA.categories[c.slug]?.name, c.slug);
  }
  for (const s of S.LIFESTYLE_SECTIONS) assert.ok(LIFESTYLE_CATEGORIES.some((c) => c.section === s), s);
});

test("adult BMI only for adults with sensible entries", () => {
  assert.deepEqual(L.adultBmi(170, 65, 30), { kind: "ok", bmi: 22.5 });
  assert.deepEqual(L.adultBmi(170, 65, 15), { kind: "child" });
  assert.deepEqual(L.adultBmi(17, 65, 30), { kind: "invalid" });
  assert.deepEqual(L.adultBmi(170, 6500, 30), { kind: "invalid" });
  assert.deepEqual(L.adultBmi(170, 65, NaN), { kind: "invalid" });
  assert.equal(L.bmiBand(18.4), "under");
  assert.equal(L.bmiBand(18.5), "healthy");
  assert.equal(L.bmiBand(24.9), "healthy");
  assert.equal(L.bmiBand(25), "over");
  assert.equal(L.bmiBand(30), "obese");
});

test("banner links stay safe and banners show only in their window", () => {
  assert.equal(B.safeBannerHref("/lifestyle-guidance/sleep"), "/lifestyle-guidance/sleep");
  assert.equal(B.safeBannerHref(""), "");
  assert.ok(B.safeBannerHref("https://www.who.int/")?.startsWith("https://"));
  for (const bad of ["javascript:alert(1)", "//evil.example", "http://example.com", "data:text/html,x"]) assert.equal(B.safeBannerHref(bad), null, bad);
  const now = new Date("2026-12-11T00:00:00Z");
  const b = { active: true, locale: "", startsAt: new Date("2026-12-01"), endsAt: new Date("2026-12-31") };
  assert.ok(B.bannerLive(b, "hi", now));
  assert.ok(!B.bannerLive({ ...b, active: false }, "en", now));
  assert.ok(!B.bannerLive({ ...b, locale: "pa" }, "en", now));
  assert.ok(!B.bannerLive({ ...b, endsAt: new Date("2026-12-10") }, "en", now));
  assert.ok(!B.bannerLive({ ...b, startsAt: new Date("2026-12-12") }, "en", now));
});

test("the lifestyle contact form has its own 8 enquiry categories", () => {
  assert.equal(Object.keys(E.LIFESTYLE_TOPICS).length, 8);
  assert.deepEqual(Object.keys(E.topicsFor("lifestyle")), Object.keys(E.LIFESTYLE_TOPICS));
  assert.equal(E.topicLabelNs("lifestyle"), "labels.lifestyleTopic");
});

test("seed content follows the lifestyle rules", { skip: ARTICLES.length === 0 }, () => {
  const slugs = new Set<string>();
  for (const a of ARTICLES) {
    assert.ok(!slugs.has(a.slug), `duplicate ${a.slug}`); slugs.add(a.slug);
    assert.ok(catOf.has(a.category), `${a.slug}: category`);
    assert.deepEqual(K.articleProblems(a, { forPublish: true }), [], a.slug);
    for (const f of [a.title, a.summary, a.body, a.seoTitle, a.seoDescription]) assert.ok(!K.FORBIDDEN_KNOWLEDGE_CLAIMS.test(f), `${a.slug}: forbidden claim`);
    assert.ok(a.seoTitle.length <= 60 && a.seoDescription.length <= 160, `${a.slug}: SEO lengths`);
    assert.ok(/\[evidence:(strong|moderate|limited|traditional|none)\]/.test(a.body), `${a.slug}: evidence line`);
    const refs = a.references.split("\n").filter(Boolean);
    assert.ok(refs.length >= 2 && refs.every((r: string) => /https:\/\//.test(r)), `${a.slug}: references`);
  }
  for (const a of ARTICLES) for (const r of a.related) assert.ok(slugs.has(r), `${a.slug}: related ${r}`);
  // Mental-health pages always show the reader's crisis numbers.
  for (const a of ARTICLES.filter((x) => x.category === "ls-mental-wellness")) assert.ok(a.body.includes("[[find-help]]"), `${a.slug}: find-help`);
  for (const f of FAQS) { assert.ok(!K.FORBIDDEN_KNOWLEDGE_CLAIMS.test(f.answer), `FAQ ${f.sort}`); if (f.article) assert.ok(slugs.has(f.article), `FAQ ${f.sort}: ${f.article}`); }
});

import { test } from "node:test";
import assert from "node:assert/strict";
// Natural Health Knowledge Centre: content rules, markup parser, label tool helpers and seed content checks.
const K = await import("../../src/lib/knowledge.ts");
const M = await import("../../src/lib/knowledge-markup.ts");
const E = await import("../../src/lib/enquiries.ts");
const { contentTranslationProblems } = await import("../../src/lib/content-fields.ts");
const { ARTICLES_PART1 } = await import("../../prisma/knowledge/homoeopathy-en-part1.ts");
const { ARTICLES_PART2, FAQS, CATEGORIES } = await import("../../prisma/knowledge/homoeopathy-en-part2.ts");
const ARTICLES = [...ARTICLES_PART1, ...ARTICLES_PART2];

test("potencies are read from what labels print", () => {
  assert.deepEqual(K.parsePotency("30C"), { scale: "C", steps: 30, factorPerStep: 100 });
  assert.deepEqual(K.parsePotency("200 ch"), { scale: "C", steps: 200, factorPerStep: 100 });
  assert.deepEqual(K.parsePotency("6X"), { scale: "X", steps: 6, factorPerStep: 10 });
  assert.deepEqual(K.parsePotency("D12"), { scale: "X", steps: 12, factorPerStep: 10 });
  assert.equal(K.parsePotency("LM1")?.scale, "LM");
  assert.equal(K.parsePotency("Q")?.scale, "MT");
  assert.equal(K.parsePotency("Ø")?.scale, "MT");
  assert.equal(K.parsePotency("1M")?.steps, 1000);
  assert.equal(K.parsePotency("hello"), null);
});

test("dilution maths and the 'no molecules left' threshold (~12C)", () => {
  assert.equal(K.nominalDilutionExponent(K.parsePotency("12C")!), 24);
  assert.equal(K.nominalDilutionExponent(K.parsePotency("6X")!), 6);
  assert.equal(K.likelyNoMoleculesLeft(K.parsePotency("12C")!), true);
  assert.equal(K.likelyNoMoleculesLeft(K.parsePotency("6C")!), false);
  assert.equal(K.likelyNoMoleculesLeft(K.parsePotency("Q")!), false);
});

test("label expiry dates: month-only dates run to the end of the month", () => {
  const now = new Date("2026-12-10T00:00:00Z");
  assert.equal(K.expiryState("11/2026", now), "expired");
  assert.equal(K.expiryState("12/2026", now), "soon");
  assert.equal(K.expiryState("EXP 02/27", now), "soon");
  assert.equal(K.expiryState("MAR 2028", now), "ok");
  assert.equal(K.expiryState("2028-03", now), "ok");
  assert.equal(K.expiryState("sometime", now), "unreadable");
  assert.equal(K.expiryState("13/2027", now), "unreadable");
});

test("label ingredients and registration numbers", () => {
  assert.deepEqual(K.ingredientFlags("Lactose, sucrose, ethanol"), ["lactose", "sugar", "alcohol"]);
  assert.equal(K.registrationKind("AUST L 12345"), "aust");
  assert.equal(K.registrationKind("Mfg. Lic. No. 25-HM"), "india");
  assert.equal(K.registrationKind("FDA 123"), "other");
  assert.equal(K.registrationKind(""), null);
});

test("markup: headings, callouts, timeline, lists, widgets and safe links only", () => {
  const b = M.parseBody("## What it is\nText with **bold** and [a link](/knowledge-centre/faqs).\n\n!> Never stop prescribed medicine.\n\n~ 1796 | Hahnemann publishes\n~ 1810 | Organon\n\n- one\n- two\n\n[[tool:potency]]\n[[evil]]\n\n[bad](javascript:alert(1))");
  assert.deepEqual(b.map((x) => x.t), ["h2", "p", "box", "timeline", "ul", "widget", "p"]);
  assert.equal((b[2] as { kind: string }).kind, "warning");
  assert.equal((b[3] as { items: unknown[] }).items.length, 2);
  const last = (b[6] as { inl: { t: string }[] }).inl;
  assert.ok(last.every((i) => i.t === "text"), "javascript: links become plain text");
  assert.equal(M.safeHref("//evil.example"), null);
  assert.equal(M.safeHref("https://www.nhs.uk/conditions/homeopathy/"), "https://www.nhs.uk/conditions/homeopathy/");
  assert.deepEqual(M.outline(b), [{ id: "what-it-is", text: "What it is" }]);
});

test("publishing rules: medical articles need references and must not promise cures", () => {
  const ok = { title: "About", summary: "Short.", body: "x".repeat(400), references: "NHS – Homeopathy, 2023. https://www.nhs.uk/conditions/homeopathy/" };
  assert.deepEqual(K.articleProblems(ok, { forPublish: true }), []);
  assert.ok(K.articleProblems({ ...ok, references: "" }, { forPublish: true }).includes("referencesRequired"));
  assert.ok(K.articleProblems({ ...ok, seoTitle: "Guaranteed cure for every disease" }, { forPublish: true }).includes("forbiddenClaim"));
});

test("review workflow: authors cannot approve their own work; only reviewers approve", () => {
  const item = { status: "IN_REVIEW", authorId: "u1" };
  assert.equal(K.knowledgeActionProblem("APPROVE", item, { uid: "u1", canReview: true }), "ownWork");
  assert.equal(K.knowledgeActionProblem("APPROVE", item, { uid: "u2", canReview: false }), "reviewerOnly");
  assert.equal(K.knowledgeActionProblem("APPROVE", item, { uid: "u2", canReview: true }), null);
  assert.equal(K.knowledgeActionProblem("APPROVE", { status: "DRAFT", authorId: "u1" }, { uid: "u2", canReview: true }), "wrongStatus");
  // Seeded content has no author account, so any reviewer may approve it.
  assert.equal(K.knowledgeActionProblem("APPROVE", { status: "IN_REVIEW", authorId: null }, { uid: "u2", canReview: true }), null);
});

test("seed content: every article passes the publishing checks, links resolve and widgets are known", () => {
  const slugs = new Set(ARTICLES.map((a) => a.slug));
  assert.equal(slugs.size, 15);
  const cats = new Set(CATEGORIES.map((c) => c.slug));
  for (const a of ARTICLES) {
    assert.deepEqual(K.articleProblems(a, { forPublish: true }), [], a.slug);
    assert.ok(cats.has(a.category), `${a.slug} category`);
    for (const r of a.related) assert.ok(slugs.has(r), `${a.slug} related ${r}`);
    for (const m of a.body.matchAll(/\]\(\/knowledge-centre\/([a-z-]+)\)/g))
      assert.ok(slugs.has(m[1]) || ["faqs", "ask-parmsukh", "understand-your-medicine-label"].includes(m[1]), `${a.slug} links to ${m[1]}`);
    for (const m of a.body.matchAll(/\[\[([a-z:-]+)\]\]/g)) assert.ok((M.WIDGETS as readonly string[]).includes(m[1]), `${a.slug} widget ${m[1]}`);
    assert.ok(a.seoDescription.length <= 160 && a.summary.length <= 400, `${a.slug} lengths`);
  }
  assert.equal(FAQS.length, 25);
  assert.deepEqual(FAQS.map((f) => f.sort), Array.from({ length: 25 }, (_, i) => i + 1));
  for (const f of FAQS) if (f.article) assert.ok(slugs.has(f.article), `faq ${f.sort} article`);
});

test("seed translations keep tokens, links and emergency numbers", async () => {
  const { existsSync } = await import("node:fs");
  for (const [file, name] of [["hi-part1", "HI_PART1"], ["hi-part2", "HI_PART2"], ["pa-part1", "PA_PART1"], ["pa-part2", "PA_PART2"]]) {
    const p = new URL(`../../prisma/knowledge/homoeopathy-${file}.ts`, import.meta.url);
    if (!existsSync(p)) continue;
    const tr = (await import(p.href))[name];
    for (const [slug, f] of Object.entries(tr.articles ?? {}) as [string, Record<string, string>][]) {
      const en = ARTICLES.find((a) => a.slug === slug)!;
      assert.ok(en, `${file}: unknown article ${slug}`);
      assert.deepEqual(contentTranslationProblems("article", { ...en, imageAlt: "" } as unknown as Record<string, string>, { ...f, imageAlt: "" }, { complete: true }), [], `${file} ${slug}`);
    }
    for (const [sort, f] of Object.entries(tr.faqs ?? {}) as [string, Record<string, string>][]) {
      const en = FAQS.find((x) => x.sort === Number(sort))!;
      assert.deepEqual(contentTranslationProblems("faq", en as unknown as Record<string, string>, f, { complete: true }), [], `${file} faq ${sort}`);
    }
  }
});

test("Knowledge Centre enquiries: own categories, international phone numbers", () => {
  const base = { name: "Asha", email: "a@example.com", mobile: "", topic: "POTENCY", message: "What does 30C mean on my label?", consent: true, source: "knowledge" };
  assert.equal(E.enquiryProblem(base), null);
  assert.equal(E.enquiryProblem({ ...base, source: "ask" }), "Choose what your enquiry is about.");
  assert.equal(E.enquiryProblem({ ...base, country: "AU", mobile: "+61412345678" }), null);
  assert.ok(E.enquiryProblem({ ...base, country: "AU", mobile: "12" }));
  assert.ok(E.enquiryProblem({ ...base, country: "IN", mobile: "+61412345678" }));
});

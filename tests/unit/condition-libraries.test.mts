// Condition libraries (General, Digestive, Bones/Joints/Muscles): groups, the extra page sections and FAQ format,
// and that adding optional fields does not make existing translations look out of date.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const cond = await import("../../src/lib/conditions.ts");
const { sourceHash, CONTENT_FIELDS } = await import("../../src/lib/content-fields.ts");
const { translateProblem } = await import("../../src/lib/content-problems-i18n.ts");

const page = (o: Partial<Parameters<typeof cond.conditionProblems>[0]> = {}) => ({
  name: "Indigestion", category: "DIGESTIVE", summary: "Indigestion is discomfort in the upper tummy, often with burning or bloating after meals.",
  causes: "Large meals.", symptoms: "Burning after eating.", selfCare: "Smaller meals.", naturalApproaches: "", evidenceLabel: "TRADITIONAL",
  precautions: "", seekHelp: "If it lasts more than a few weeks.", emergencySigns: "Vomiting blood.", sources: "A source", practitionerSystems: "", seoDescription: "", ...o,
});

test("the three condition libraries have groups; codes are unique across categories", () => {
  for (const c of ["GENERAL", "DIGESTIVE", "JOINTS"]) assert.ok(cond.subgroupsOf(c).length >= 6, c);
  const all = Object.values(cond.CONDITION_SUBGROUPS).flat();
  assert.equal(new Set(all).size, all.length);
  assert.ok(cond.isSubgroup("DIGESTIVE", "stomach") && !cond.isSubgroup("JOINTS", "stomach") && !cond.isSubgroup("SKIN_HAIR", "stomach"));
});

test("a group must belong to the page's category", () => {
  assert.deepEqual(cond.conditionProblems(page({ subgroup: "stomach" })), []);
  assert.ok(cond.conditionProblems(page({ subgroup: "muscles" })).includes("Choose a group that belongs to the category."));
});

test("new sections follow the same rules: no doses, cure claims or personal diagnosis", () => {
  assert.ok(cond.conditionProblems(page({ conventionalCare: "Take 20 mg once a day." })).some((x) => /^Conventional care contains a dose/.test(x)));
  assert.ok(cond.conditionProblems(page({ prevention: "This guarantees you will never get it." })).some((x) => /^Prevention contains a claim/.test(x)));
  assert.ok(cond.conditionProblems(page({ diagnosis: "If it burns, you have an ulcer." })).some((x) => /^Diagnosis speaks as if diagnosing/.test(x)));
  assert.deepEqual(cond.conditionProblems(page({ riskFactors: "More common with age and smoking.", diagnosis: "A doctor asks about symptoms and may arrange tests.", conventionalCare: "Doctors may suggest medicines that reduce stomach acid." })), []);
});

test("FAQs are Q:/A: pairs; text without that shape is refused", () => {
  assert.deepEqual(cond.parseConditionFaqs("Q: Is it common?\nA: Yes, very.\nIt affects many adults.\r\nQ: Unanswered?\n"), [{ q: "Is it common?", a: "Yes, very. It affects many adults." }]);
  assert.ok(cond.conditionProblems(page({ faqs: "Just some text" })).some((x) => /FAQ/.test(x)));
  assert.deepEqual(cond.conditionProblems(page({ faqs: "Q: Is it common?\nA: Yes." })), []);
});

test("new optional fields do not change the source fingerprint while empty (existing translations stay current)", () => {
  const row = { name: "Indigestion", altNames: "", summary: "S", causes: "", symptoms: "", selfCare: "", naturalApproaches: "", evidenceNote: "", precautions: "", seekHelp: "H", emergencySigns: "E", seoTitle: "", seoDescription: "" };
  assert.equal(sourceHash("condition", row), sourceHash("condition", { ...row, riskFactors: "", diagnosis: "", conventionalCare: "", prevention: "", faqs: "" }));
  assert.notEqual(sourceHash("condition", row), sourceHash("condition", { ...row, faqs: "Q: a\nA: b" }));
  const lib = { title: "Ginger", altNames: "", summary: "S", traditional: "T", evidenceNote: "", safety: "X", forms: "" };
  assert.equal(sourceHash("library", lib), sourceHash("library", { ...lib, partsUsed: "", preparation: "", contraindications: "", interactions: "" }));
  for (const f of ["riskFactors", "diagnosis", "conventionalCare", "prevention", "faqs"]) assert.ok((CONTENT_FIELDS.condition as readonly string[]).includes(f), f);
});

test("new problems and field names are translated in all three languages", () => {
  for (const l of ["en", "hi", "pa"]) {
    const msgs = JSON.parse(readFileSync(new URL(`../../src/locales/${l}/adminContent.json`, import.meta.url), "utf8"));
    const t = Object.assign((k: string, v?: Record<string, string>) => {
      const val = k.split(".").slice(1).reduce((o: unknown, p) => (o as Record<string, unknown> | undefined)?.[p], msgs) as string | undefined;
      if (typeof val !== "string") throw new Error(`${l}: missing ${k}`);
      return v ? val.replace(/\{(\w+)\}/g, (_, n) => v[n] ?? "") : val;
    }, { label: (ns: string, k: string, fb: string) => ((ns.split(".").slice(1).reduce((o: unknown, p) => (o as Record<string, unknown> | undefined)?.[p], msgs) as Record<string, string> | undefined)?.[k]) ?? fb });
    for (const p of ["Choose a group that belongs to the category.", 'Write each FAQ as a "Q:" line followed by an "A:" line.', ...cond.conditionProblems(page({ conventionalCare: "Take 20 mg daily." }))]) {
      assert.notEqual(translateProblem(t as never, p), l === "en" ? undefined : p, `${l}: ${p}`);
    }
  }
});

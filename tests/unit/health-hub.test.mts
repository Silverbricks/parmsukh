// Health Hub (v1.3-compatible): condition page content rules, enquiry validation, and the demo content itself.
import { describe, test } from "node:test";
import assert from "node:assert/strict";

const cond = await import("../../src/lib/conditions.ts");
const enq = await import("../../src/lib/enquiries.ts");
const library = await import("../../src/lib/library.ts");
const demo = await import("../../prisma/seed-health-hub.ts");

const page = (o: Partial<Parameters<typeof cond.conditionProblems>[0]> = {}) => ({
  name: "Indigestion", category: "DIGESTIVE", summary: "Indigestion is discomfort in the upper tummy, often with burning or bloating after meals.",
  causes: "Large meals.", symptoms: "Burning after eating.", selfCare: "Smaller meals.", naturalApproaches: "", evidenceLabel: "TRADITIONAL",
  precautions: "", seekHelp: "If it lasts more than a few weeks.", emergencySigns: "Vomiting blood.", sources: "A source", practitionerSystems: "AYURVEDA", seoDescription: "", ...o,
});

describe("condition pages", () => {
  test("a complete page has no problems", () => assert.deepEqual(cond.conditionProblems(page()), []));
  test("required safety sections", () => {
    assert.ok(cond.conditionProblems(page({ seekHelp: "" })).some((x) => /see a doctor/.test(x)));
    assert.ok(cond.conditionProblems(page({ emergencySigns: "" })).some((x) => /emergency/.test(x)));
    assert.ok(cond.conditionProblems(page({ sources: "" })).some((x) => /source/.test(x)));
    assert.ok(cond.conditionProblems(page({ summary: "Short." })).some((x) => /overview/.test(x)));
  });
  test("doses, cure claims and personal diagnosis are refused", () => {
    assert.ok(cond.conditionProblems(page({ naturalApproaches: "Take 2 tablets twice a day." })).some((x) => /dose/.test(x)));
    assert.ok(cond.conditionProblems(page({ selfCare: "This herb cures acidity." })).some((x) => /claim/.test(x)));
    assert.ok(cond.conditionProblems(page({ symptoms: "If your chest burns, you have acid reflux." })).some((x) => /diagnosing/.test(x)));
    assert.ok(cond.conditionProblems(page({ causes: "This means you need surgery." })).some((x) => /diagnosing/.test(x)));
  });
  test("only real booking categories can be suggested; no General Medicine", () => {
    assert.ok(cond.conditionProblems(page({ practitionerSystems: "GENERAL" })).some((x) => /Unknown practitioner/.test(x)));
    assert.deepEqual(cond.conditionProblems(page({ practitionerSystems: "PHYSIOTHERAPY,AYURVEDA" })), []);
  });
  test("sexual health and fertility pages are marked restricted (Drugs and Magic Remedies Act)", () => {
    assert.ok(cond.RESTRICTED_CATEGORIES.includes("SEXUAL"));
    assert.ok(cond.RESTRICTED_CATEGORIES.includes("PREGNANCY"));
    assert.ok(!cond.RESTRICTED_CATEGORIES.includes("DIGESTIVE"));
  });
  test("search description length", () => assert.ok(cond.conditionProblems(page({ seoDescription: "x".repeat(161) })).some((x) => /160/.test(x))));
  test("slugs", () => assert.equal(cond.slugify("Indigestion & Acidity!"), "indigestion-acidity"));
});

describe("demo content passes the same rules it is reviewed against", () => {
  for (const c of demo.DEMO_CONDITIONS) test(c.name, () => assert.deepEqual(cond.conditionProblems({ ...c, sources: "x", seoDescription: "" }), []));
  for (const e of demo.DEMO_WELLNESS) test(e.title, () => assert.deepEqual(library.entryProblems({ ...e, traditional: "" }), []));
});

describe("Ask Parmsukh enquiries", () => {
  const ok = { name: "Asha", email: "asha@example.com", mobile: "", topic: "BOOKING", message: "I would like a Saturday appointment.", consent: true };
  test("valid enquiry", () => assert.equal(enq.enquiryProblem(ok), null));
  test("validation", () => {
    assert.ok(enq.enquiryProblem({ ...ok, email: null }));
    assert.ok(enq.enquiryProblem({ ...ok, topic: "DIAGNOSIS" }));
    assert.ok(enq.enquiryProblem({ ...ok, consent: false }));
    assert.ok(enq.enquiryProblem({ ...ok, mobile: "12345" }));
    assert.ok(enq.enquiryProblem({ ...ok, message: "hi" }));
    assert.ok(enq.enquiryProblem({ ...ok, message: "x".repeat(enq.ENQUIRY_MAX_LENGTH + 1) }));
  });
  test("no medical-advice topic exists", () => assert.ok(!Object.keys(enq.ENQUIRY_TOPICS).some((k) => /MEDICAL|DIAGNOS|TREAT|PRESCRI/.test(k))));
});

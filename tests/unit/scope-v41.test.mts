// SRS v1.2 / v4.1 scope: product approval and sale eligibility, equipment rules, knowledge library review,
// and health guidance safety (emergency screening, no doses, age rules). Uses a throwaway SQLite database.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createTestDb } from "../helpers/db.mjs";

const { url } = createTestDb("scope");
Object.assign(process.env, { DATABASE_URL: url, AUTH_SECRET: "test-secret-0123456789abcdef0123456789abcdef" });

const { db } = await import("../../src/lib/db.ts");
const catalog = await import("../../src/lib/catalog.ts");
const library = await import("../../src/lib/library.ts");
const guidance = await import("../../src/lib/guidance.ts");
const { listProducts } = await import("../../src/lib/store.ts");
const { priceCart } = await import("../../src/lib/pricing.ts");
const { ensureReferenceData } = await import("../../src/lib/reference-data.ts");
const { DEMO_EQUIPMENT, DEMO_LIBRARY } = await import("../../prisma/seed-v41.ts");

after(async () => { await db.$disconnect(); });

const TODAY = "2026-12-04";
const yearsAgo = (n: number) => `${2026 - n}-06-01`;
const baseInput = (o: Partial<Parameters<typeof guidance.assess>[0]> = {}) => ({
  forWhom: "SELF", dob: yearsAgo(40), country: "IN", concern: "JOINT_MUSCLE", duration: "WEEKS_1_4", severity: "MILD",
  preference: "UNSURE", pregnancy: "NA", emergency: [], description: "", hasConditions: false, hasAllergies: false,
  takesMedicines: false, guardianConfirmed: false, ...o,
}) as Parameters<typeof guidance.assess>[0];

const goodProduct = (o: Partial<Parameters<typeof catalog.productProblems>[0]> = {}) => ({
  kind: "NATURAL", requiresPrescription: false, name: "Tulsi Tea", manufacturer: "Vedic Grove", description: "Herbal infusion.",
  ingredients: "Tulsi", warnings: "Contains caffeine.", usage: "Steep in hot water.", permittedClaims: "", regulatoryInfo: "AYUSH licence 123",
  categorySlug: "herbal-products", categoryKind: "NATURAL", weightCapacityKg: null, intendedUse: "", ...o,
});

describe("product approval and sale eligibility", () => {
  const actor = (id: string, perms: string[]) => ({ id, perms: (p: string) => perms.includes(p) });
  const reviewer = actor("r1", ["products:approve"]), manager = actor("m1", ["products:manage"]);

  test("prescription-only products can never be submitted, approved or sold", () => {
    const problems = catalog.productProblems(goodProduct({ requiresPrescription: true }));
    assert.match(problems[0], /Prescription-only/);
    assert.ok(catalog.checkProductAction("SUBMIT", { status: "DRAFT", submittedById: null }, manager, problems));
    assert.ok(catalog.checkProductAction("PUBLISH", { status: "APPROVED", submittedById: "m1" }, reviewer, problems));
    assert.equal(catalog.isSellable({ active: true, status: "PUBLISHED", requiresPrescription: true }), false);
  });

  test("cure, guarantee and 'no side effects' claims are blocked", () => {
    for (const bad of ["Cures arthritis", "Guaranteed results", "No side effects", "100% safe and natural", "A miracle herb"])
      assert.ok(catalog.productProblems(goodProduct({ description: bad })).some((x) => /claim/.test(x)), bad);
    assert.deepEqual(catalog.productProblems(goodProduct()), []);
  });

  test("workflow order and the two-person rule", () => {
    assert.equal(catalog.checkProductAction("SUBMIT", { status: "DRAFT", submittedById: null }, manager, []), null);
    assert.match(catalog.checkProductAction("APPROVE", { status: "SUBMITTED", submittedById: "m1" }, reviewer, [])!, /cannot be moved/);
    assert.equal(catalog.checkProductAction("APPROVE", { status: "UNDER_REVIEW", submittedById: "m1" }, reviewer, []), null);
    const selfReview = actor("m1", ["products:approve", "products:manage"]);
    assert.match(catalog.checkProductAction("APPROVE", { status: "UNDER_REVIEW", submittedById: "m1" }, selfReview, [])!, /submitted/);
    assert.match(catalog.checkProductAction("PUBLISH", { status: "APPROVED", submittedById: "m1" }, manager, [])!, /permission/);
  });

  test("equipment must be in an allowed category; mobility aids need a weight limit", () => {
    const eq = (o = {}) => goodProduct({ kind: "EQUIPMENT", categoryKind: "EQUIPMENT", categorySlug: "walking-sticks", ingredients: "", intendedUse: "Balance", weightCapacityKg: 100, ...o });
    assert.deepEqual(catalog.productProblems(eq()), []);
    assert.ok(catalog.productProblems(eq({ weightCapacityKg: null })).some((x) => /weight/.test(x)));
    assert.ok(catalog.productProblems(eq({ categorySlug: "wheelchairs" })).some((x) => /allowed equipment/.test(x)));
    assert.ok(catalog.productProblems(eq({ categoryKind: "NATURAL" })).some((x) => /category/.test(x)));
    assert.equal(catalog.EQUIPMENT_CATEGORIES.length, 8);
    assert.ok(!catalog.EQUIPMENT_SLUGS.some((s) => /wheelchair|hospital|rollator/.test(s)));
  });

  test("every demo equipment item passes the approval rules", () => {
    for (const e of DEMO_EQUIPMENT) {
      const problems = catalog.productProblems({ ...goodProduct(), ...e, kind: "EQUIPMENT", categoryKind: "EQUIPMENT", categorySlug: e.cat, ingredients: "", permittedClaims: "", regulatoryInfo: "x", manufacturer: "x", weightCapacityKg: (e as { weightCapacityKg?: number }).weightCapacityKg ?? null });
      assert.deepEqual(problems, [], e.name);
    }
  });

  test("store listing and cart only include published, non-prescription products", async () => {
    await ensureReferenceData();
    const natural = await db.category.create({ data: { slug: "t-natural", name: "Natural", kind: "NATURAL" } });
    const sticks = await db.category.findUniqueOrThrow({ where: { slug: "walking-sticks" } });
    assert.equal(sticks.kind, "EQUIPMENT");
    const mk = async (sku: string, o: Record<string, unknown>) => {
      const p = await db.product.create({ data: { sku, slug: sku, name: sku, brand: "B", manufacturer: "M", categoryId: natural.id, system: "HERBAL", description: "d", packSize: "1", mrp: 100, price: 90, ...o } });
      await db.productBatch.create({ data: { productId: p.id, batchNo: "B1", mfgDate: "2026-01-01", expiryDate: "2030-01-01", quantity: 5 } });
      return p;
    };
    const live = await mk("live", {});
    const draft = await mk("draft", { status: "DRAFT" });
    const rx = await mk("rx", { requiresPrescription: true });
    const paused = await mk("paused", { status: "PAUSED" });
    const stick = await mk("stick", { kind: "EQUIPMENT", system: "OTHER", categoryId: sticks.id, heightMinCm: 150, heightMaxCm: 190, weightCapacityKg: 100, foldable: true, supportLevel: "LIGHT" });

    const listed = (await listProducts({ kind: "NATURAL" })).map((p) => p.sku);
    assert.deepEqual(listed, ["live"]);
    assert.deepEqual((await listProducts({ kind: "EQUIPMENT" })).map((p) => p.sku), ["stick"]);
    assert.equal((await listProducts({ kind: "EQUIPMENT", equipment: { heightCm: 170, weightKg: 90, foldable: true } })).length, 1);
    assert.equal((await listProducts({ kind: "EQUIPMENT", equipment: { heightCm: 200 } })).length, 0);
    assert.equal((await listProducts({ kind: "EQUIPMENT", equipment: { weightKg: 120 } })).length, 0);

    const q = await priceCart([live, draft, rx, paused, stick].map((p) => ({ productId: p.id, quantity: 1 })));
    assert.deepEqual(q.items.map((i) => i.product.sku).sort(), ["live", "stick"]);
    // SRS v1.3: a store switched off for the country cannot list or price anything.
    await db.country.update({ where: { code: "IN" }, data: { equipmentEnabled: false } });
    assert.deepEqual(await listProducts({ kind: "EQUIPMENT" }), []);
    assert.deepEqual((await priceCart([live, stick].map((p) => ({ productId: p.id, quantity: 1 })))).items.map((i) => i.product.sku), ["live"]);
    await db.country.update({ where: { code: "IN" }, data: { equipmentEnabled: true } });
  });

  test("reference data is create-only and keeps admin changes", async () => {
    await db.country.update({ where: { code: "AU" }, data: { enabled: true, emergencyNumber: "000" } });
    await ensureReferenceData();
    const au = await db.country.findUniqueOrThrow({ where: { code: "AU" } });
    assert.equal(au.enabled, true);
    const india = await db.country.findUniqueOrThrow({ where: { code: "IN" } });
    assert.equal(india.emergencyNumber, "112");
    assert.equal(await db.category.count({ where: { kind: "EQUIPMENT" } }), 8);
  });
});

describe("knowledge library", () => {
  const entry = (o: Partial<Parameters<typeof library.entryProblems>[0]> = {}) => ({
    system: "AYURVEDA", title: "Triphala", summary: "A classical blend of three fruits, traditionally used for digestion.",
    traditional: "", evidenceLabel: "TRADITIONAL", safety: "May cause loose stools.", sources: "AFI", concerns: "DIGESTION", ...o,
  });

  test("doses and dosing schedules are rejected", () => {
    for (const dose of ["Take 500 mg", "3 g with warm water", "two capsules", "5 drops", "twice a day", "2 times per day", "the usual dosage", "1 tsp"])
      assert.ok(library.entryProblems(entry({ summary: `A classical blend used for digestion. ${dose} at bedtime.` })).some((x) => /dose/.test(x)), dose);
    assert.deepEqual(library.entryProblems(entry()), []);
  });

  test("homoeopathy can never be labelled as established evidence", () => {
    assert.ok(library.entryProblems(entry({ system: "HOMOEOPATHY", evidenceLabel: "ESTABLISHED" })).some((x) => /Homoeopathy/.test(x)));
  });

  test("safety, sources and a concern are required; cure claims are blocked", () => {
    assert.ok(library.entryProblems(entry({ safety: "" })).length);
    assert.ok(library.entryProblems(entry({ sources: "" })).length);
    assert.ok(library.entryProblems(entry({ concerns: "" })).length);
    assert.ok(library.entryProblems(entry({ summary: "This herb cures acidity and digestive problems completely." })).some((x) => /claim/.test(x)));
  });

  test("an author cannot approve their own entry", () => {
    const rev = { id: "a1", perms: () => true };
    assert.match(library.checkEntryAction("APPROVE", { status: "IN_REVIEW", authorId: "a1" }, rev, [])!, /author/);
    assert.equal(library.checkEntryAction("APPROVE", { status: "IN_REVIEW", authorId: "a2" }, rev, []), null);
    assert.ok(library.checkEntryAction("APPROVE", { status: "DRAFT", authorId: "a2" }, rev, []));
  });

  test("every demo library entry passes the review rules", () => {
    for (const e of DEMO_LIBRARY) assert.deepEqual(library.entryProblems({ traditional: "", ...e }), [], e.title);
  });

  test("review date is 24 months after publication", () => {
    assert.equal(library.reviewDueFrom("2026-12-04"), "2028-12-04");
  });
});

describe("health guidance safety", () => {
  test("an emergency answer always wins and shows no natural options", () => {
    for (const q of guidance.EMERGENCY_QUESTIONS) {
      const a = guidance.assess(baseInput({ emergency: [q.id] }), TODAY);
      assert.equal(a.outcome, "EMERGENCY", q.id);
      assert.equal(a.showLibrary, false);
      assert.equal(a.equipment, false);
    }
  });

  test("red-flag words in the description are caught", () => {
    for (const t of ["I have chest pain", "my father collapsed and is unconscious", "she swallowed bleach", "bleeding won't stop", "I want to end my life"])
      assert.equal(guidance.assess(baseInput({ description: t }), TODAY).outcome, "EMERGENCY", t);
    assert.equal(guidance.assess(baseInput({ description: "blood in my stool" }), TODAY).outcome, "URGENT");
  });

  test("babies, severe concerns and prompt symptoms go to a doctor first", () => {
    assert.equal(guidance.assess(baseInput({ dob: "2026-03-01", guardianConfirmed: true }), TODAY).outcome, "SEE_DOCTOR");
    assert.equal(guidance.assess(baseInput({ severity: "SEVERE" }), TODAY).outcome, "SEE_DOCTOR");
    for (const o of ["SEE_DOCTOR", "URGENT", "EMERGENCY"]) assert.equal(guidance.assess(baseInput({ severity: "SEVERE" }), TODAY).showLibrary && o === "SEE_DOCTOR", false);
  });

  test("children, pregnancy and long-standing concerns are referred to a practitioner", () => {
    assert.equal(guidance.assess(baseInput({ dob: yearsAgo(8), guardianConfirmed: true }), TODAY).outcome, "SEE_PRACTITIONER");
    assert.equal(guidance.assess(baseInput({ pregnancy: "YES" }), TODAY).outcome, "SEE_PRACTITIONER");
    assert.equal(guidance.assess(baseInput({ duration: "GT_6M" }), TODAY).outcome, "SEE_PRACTITIONER");
    assert.equal(guidance.assess(baseInput(), TODAY).outcome, "INFORMATION");
  });

  test("under-18s need a parent or guardian; age bands are correct", () => {
    assert.match(guidance.validateInput(baseInput({ dob: yearsAgo(15) }), TODAY)!, /guardian/);
    assert.equal(guidance.validateInput(baseInput({ dob: yearsAgo(15), guardianConfirmed: true }), TODAY), null);
    assert.match(guidance.validateInput(baseInput({ dob: "2030-01-01" }), TODAY)!, /date of birth/);
    assert.deepEqual([1, 5, 15, 40, 70].map(guidance.ageBand), ["INFANT", "CHILD", "ADOLESCENT", "ADULT", "OLDER_ADULT"]);
    assert.equal(guidance.ageOn("2000-12-05", "2026-12-04"), 25);
    assert.equal(guidance.ageOn("2000-12-04", "2026-12-04"), 26);
  });

  test("medicine and pregnancy cautions are always given, and never tell anyone to stop medicines", () => {
    const a = guidance.assess(baseInput({ takesMedicines: true, pregnancy: "YES" }), TODAY);
    assert.ok(a.cautions.some((c) => /interact/.test(c) && /Do not stop/.test(c)));
    assert.ok(a.cautions.some((c) => /pregnancy/.test(c)));
  });

  test("entry selection respects status, concern, country, age and approach, best evidence first", () => {
    const e = (id: string, o: Record<string, unknown>) => ({ id, system: "HERBAL", evidenceLabel: "TRADITIONAL", concerns: "JOINT_MUSCLE", countries: "ALL", minAge: 18, status: "PUBLISHED", ...o });
    const list = [
      e("draft", { status: "DRAFT" }), e("other", { concerns: "DIGESTION" }), e("au", { countries: "AU" }), e("adult", { minAge: 18 }),
      e("strong", { system: "WELLNESS", evidenceLabel: "ESTABLISHED" }), e("homoeo", { system: "HOMOEOPATHY", evidenceLabel: "INSUFFICIENT", minAge: 12 }),
    ];
    assert.deepEqual(guidance.selectEntries(list, { concern: "JOINT_MUSCLE", country: "IN", preference: "UNSURE" }, 40).map((x) => x.id), ["strong", "adult", "homoeo"]);
    assert.deepEqual(guidance.selectEntries(list, { concern: "JOINT_MUSCLE", country: "IN", preference: "UNSURE" }, 14).map((x) => x.id), ["homoeo"]);
    assert.deepEqual(guidance.selectEntries(list, { concern: "JOINT_MUSCLE", country: "AU", preference: "HERBAL" }, 40).map((x) => x.id), ["au", "adult"]);
  });

  test("guidance text itself contains no doses or cure claims", () => {
    const texts = [...Object.values(guidance.OUTCOME_TEXT).flatMap((t) => [t.title, t.text]), guidance.DISCLAIMER,
      ...guidance.assess(baseInput({ takesMedicines: true, hasAllergies: true, hasConditions: true, pregnancy: "YES", dob: yearsAgo(70) }), TODAY).cautions];
    for (const t of texts) {
      assert.ok(!library.DOSING_PATTERN.test(t), t);
      assert.ok(!catalog.FORBIDDEN_CLAIMS.test(t), t);
    }
  });
});

describe("herbal library (Herbal Library SRS)", async () => {
  const library = await import("../../src/lib/library.ts");
  const herb = (o: Record<string, string> = {}) => ({
    system: "HERBAL", title: "Test herb", summary: "A plant used in cooking and studied in small trials for digestive comfort.",
    traditional: "", evidenceLabel: "LIMITED", safety: "May cause heartburn.", sources: "NCCIH", concerns: "DIGESTION",
    contraindications: "Pregnancy: ask a practitioner first.", interactions: "Blood thinners.", ...o,
  });
  test("herbal entries need contraindications and interactions; other libraries do not", () => {
    assert.deepEqual(library.entryProblems(herb()), []);
    assert.ok(library.entryProblems(herb({ contraindications: "" })).some((x) => /Contraindications/.test(x)));
    assert.ok(library.entryProblems(herb({ interactions: " " })).some((x) => /Interactions/.test(x)));
    assert.deepEqual(library.entryProblems(herb({ system: "AYURVEDA", contraindications: "", interactions: "" })), []);
  });
  test("doses and cure claims are refused in the new herb fields too", () => {
    assert.ok(library.entryProblems(herb({ preparation: "Boil the root and take 500 mg twice a day." })).some((x) => /Preparation contains a dose/.test(x)));
    assert.ok(library.entryProblems(herb({ interactions: "No side effects with any medicine." })).some((x) => /claim/.test(x)));
  });
});

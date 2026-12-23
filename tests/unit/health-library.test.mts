// Natural Health & Treatment Library (owner request 22 Dec 2026, decisions 23 Dec 2026): catalogue, drafts, premium
// access, formulas, addresses and permissions.
import { test } from "node:test";
import assert from "node:assert/strict";
const { LIBRARY_LISTINGS, listingCount } = await import("../../prisma/knowledge/library-catalogue.ts");
const { loadLibraryContent, libraryContentProblems } = await import("../../prisma/knowledge/library-content.ts");
const { SH_PAGES } = await import("../../prisma/knowledge/sexual-catalogue.ts");
const { shPageHref } = await import("../../prisma/knowledge/sexual-content.ts");
const HL = await import("../../src/lib/health-library.ts");
const { conditionProblems, LIBRARY_CATEGORIES, categoriesOf } = await import("../../src/lib/conditions.ts");
const { legacyTarget, CONDITION_CATEGORY_SLUGS, conditionCategoryHref, entryHref, isCategorySlug } = await import("../../src/lib/url-map.ts");
const { can, permissionsOf, ALL_PERMISSIONS, LOCKED_PERMISSIONS } = await import("../../src/lib/rbac.ts");
const { PERMISSION_GROUPS } = await import("../../src/app/admin/roles/permission-list.tsx");
const { DOSING_PATTERN } = await import("../../src/lib/catalog.ts");

const day = 86_400_000;
const now = new Date("2026-12-23T10:00:00Z");
const grant = (x: Partial<{ scope: string; conditionId: string | null; startsAt: Date; expiresAt: Date | null; revokedAt: Date | null }> = {}) =>
  ({ scope: "ALL", conditionId: null, startsAt: new Date(now.getTime() - day), expiresAt: null, revokedAt: null, ...x });

test("the catalogue is the owner's 84 listings in 9 categories (82 entries; 2 listed in two categories)", () => {
  const want = { MENS: 12, WOMENS: 12, DIGESTIVE: 10, KIDNEY_URINARY: 8, HEART_METABOLIC: 10, SKIN_HAIR: 10, STRESS_SLEEP: 8, JOINTS: 8, RESPIRATORY: 6 } as const;
  for (const [c, n] of Object.entries(want)) assert.equal(listingCount(c as keyof typeof want), n, c);
  assert.equal(LIBRARY_LISTINGS.length, 82);
  assert.equal(new Set(LIBRARY_LISTINGS.map((l) => l.slug)).size, 82, "slugs are unique");
  assert.deepEqual([...LIBRARY_CATEGORIES].sort(), Object.keys(want).sort());
});

test("conditions with a Sexual Health page link to it instead of being duplicated", () => {
  const hrefs = new Set(SH_PAGES.map(shPageHref));
  const linked = LIBRARY_LISTINGS.filter((l) => l.linkTo);
  assert.equal(linked.length, 15);
  for (const l of linked) assert.ok(hrefs.has(l.linkTo!), `${l.slug} → ${l.linkTo} is a Sexual Health page`);
});

test("every other condition has a sourced draft that passes the condition rules", async () => {
  const items = await loadLibraryContent();
  assert.deepEqual(libraryContentProblems(items), {});
  const drafted = new Set(items.map((i) => i.draft.slug));
  assert.deepEqual(LIBRARY_LISTINGS.filter((l) => !l.linkTo && !drafted.has(l.slug)).map((l) => l.slug), []);
  assert.equal(items.length, 67);
  for (const { draft } of items) {
    assert.ok(draft.sources.length >= 3, draft.slug);
    assert.ok(draft.homoeopathyInfo.trim() === "" || draft.evidenceLabel !== "ESTABLISHED", `${draft.slug}: homoeopathy is never "established"`);
    assert.ok(!/\b\d+\s?(c|ch|x|m)\b/i.test(draft.homoeopathyInfo), `${draft.slug}: no potencies on condition pages`);
  }
});

test("no entry takes a category's address (categories and entries share /health-library/{slug})", () => {
  for (const l of LIBRARY_LISTINGS) assert.equal(isCategorySlug(l.slug), false, l.slug);
  for (const c of LIBRARY_CATEGORIES) assert.ok(CONDITION_CATEGORY_SLUGS[c], `${c} has an address`);
});

test("premium sections: free entries, staff review, the setting, and active grants decide; nothing else unlocks", () => {
  const u = (x: Partial<Parameters<typeof HL.premiumUnlock>[0]>) => HL.premiumUnlock({ access: "PREMIUM", mode: "ENTITLED", staff: false, grants: [], conditionId: "c1", now, ...x });
  assert.equal(u({ access: "FREE" }), "FREE");
  assert.equal(u({}), "LOCKED");
  assert.equal(u({ staff: true }), "UNLOCKED");
  assert.equal(u({ mode: "OPEN" }), "OPEN");
  assert.equal(u({ mode: "OFF" }), "HIDDEN");
  assert.equal(u({ mode: "OFF", staff: true }), "UNLOCKED");
  assert.equal(u({ grants: [grant()] }), "UNLOCKED");
  assert.equal(u({ grants: [grant({ scope: "CONDITION", conditionId: "c1" })] }), "UNLOCKED");
  assert.equal(u({ grants: [grant({ scope: "CONDITION", conditionId: "other" })] }), "LOCKED");
  assert.equal(u({ grants: [grant({ expiresAt: new Date(now.getTime() - 1) })] }), "LOCKED", "expired");
  assert.equal(u({ grants: [grant({ revokedAt: now })] }), "LOCKED", "revoked");
  assert.equal(u({ grants: [grant({ startsAt: new Date(now.getTime() + day) })] }), "LOCKED", "not started");
  for (const x of ["FREE", "OPEN", "UNLOCKED"] as const) assert.equal(HL.showsPremium(x), true);
  for (const x of ["LOCKED", "HIDDEN"] as const) assert.equal(HL.showsPremium(x), false);
});

test("grant history states, lengths and renewals", () => {
  assert.equal(HL.grantState(grant(), now), "ACTIVE");
  assert.equal(HL.grantState(grant({ startsAt: new Date(now.getTime() + day) }), now), "SCHEDULED");
  assert.equal(HL.grantState(grant({ expiresAt: now }), now), "EXPIRED");
  assert.equal(HL.grantState(grant({ revokedAt: now, expiresAt: now }), now), "REVOKED");
  assert.equal(HL.expiryFrom(now, "30")?.getTime(), now.getTime() + 30 * day);
  assert.equal(HL.expiryFrom(now, ""), null);
  assert.equal(HL.expiryFrom(now, "-5"), null);
  const later = new Date(now.getTime() + 10 * day);
  assert.equal(HL.renewalStart({ expiresAt: later }, now), later, "a renewal starts when the current grant ends");
  assert.equal(HL.renewalStart({ expiresAt: new Date(now.getTime() - day) }, now), now);
});

const formula = (x: Partial<Parameters<typeof HL.formulaProblems>[0]> = {}) => ({
  name: "Reference list", system: "AYURVEDA", conditionId: "c1", ingredients: "Ashwagandha\nKesar (saffron)", preparation: "", potency: "",
  traditionalUse: "Traditionally used in classical texts.", evidenceLabel: "LIMITED", evidenceNote: "Small trials only; quality is low.",
  contraindications: "Pregnancy; thyroid disease.", interactions: "Sedatives; thyroid medicines.", pregnancySafety: "AVOID", pregnancyNote: "",
  safetyChecks: "", sources: "NCCIH – Ashwagandha – https://www.nccih.nih.gov/health/ashwagandha", ...x,
});

test("formulas: complete safety fields, no doses, no cure claims, no 'established' homoeopathy", () => {
  assert.deepEqual(HL.formulaProblems(formula()), []);
  assert.ok(HL.formulaProblems(formula({ contraindications: "" })).some((p) => p.includes("contraindications")));
  assert.ok(HL.formulaProblems(formula({ interactions: "" })).some((p) => p.includes("interactions")));
  assert.ok(HL.formulaProblems(formula({ preparation: "Take 2 tablets twice a day" })).some((p) => p.includes("dose")));
  assert.ok(HL.formulaProblems(formula({ traditionalUse: "A miracle cure" })).some((p) => p.includes("claim")));
  assert.ok(HL.formulaProblems(formula({ system: "HOMOEOPATHY", evidenceLabel: "ESTABLISHED" })).some((p) => p.includes("Established")));
  // Homoeopathic potencies are recorded as potency, which is not a dose.
  assert.deepEqual(HL.formulaProblems(formula({ system: "HOMOEOPATHY", potency: "30", evidenceLabel: "INSUFFICIENT" })), []);
});

test("bhasmas, shilajit and other mineral preparations need documented purity and contamination checks", () => {
  for (const ing of ["Shilajit", "Abhrak Bhasma", "Chandi Bhasma", "Swarna bhasma", "Ras sindoor", "Rasa Sindoor"]) {
    assert.ok(HL.needsSafetyChecks(ing), ing);
    assert.ok(HL.formulaProblems(formula({ ingredients: ing })).some((p) => p.includes("purity")), ing);
    assert.deepEqual(HL.formulaProblems(formula({ ingredients: ing, safetyChecks: "Supplier batch certificate checked for lead, mercury and arsenic by an accredited laboratory." })), []);
  }
  for (const ing of ["Ashwagandha", "Kesar (saffron)", "Patharchatta (Bryophyllum pinnatum)", "Nagkesar"]) assert.equal(HL.needsSafetyChecks(ing), false, ing);
});

test("approval: a practitioner other than the author, with the pregnancy review done", () => {
  const f = { ...formula({ pregnancySafety: "NOT_REVIEWED" }), status: "IN_REVIEW", authorId: "writer" };
  const perms = (list: string[]) => (p: string) => list.includes(p);
  assert.match(HL.checkFormulaAction("APPROVE", f, { id: "doc", perms: perms(["content:edit"]) })!, /permission/);
  assert.match(HL.checkFormulaAction("APPROVE", f, { id: "writer", perms: perms(["formulas:approve"]) })!, /author/);
  assert.match(HL.checkFormulaAction("APPROVE", f, { id: "doc", perms: perms(["formulas:approve"]) })!, /Pregnancy/);
  assert.equal(HL.checkFormulaAction("APPROVE", { ...f, pregnancySafety: "AVOID" }, { id: "doc", perms: perms(["formulas:approve"]) }), null);
  assert.match(HL.checkFormulaAction("APPROVE", { ...f, status: "DRAFT", pregnancySafety: "AVOID" }, { id: "doc", perms: perms(["formulas:approve"]) })!, /not possible/);
  assert.equal(HL.checkFormulaAction("SUBMIT", { ...f, status: "DRAFT" }, { id: "writer", perms: perms(["content:edit"]) }), null);
  assert.match(HL.checkFormulaAction("SUBMIT", { ...f, status: "DRAFT", contraindications: "" }, { id: "writer", perms: perms(["content:edit"]) })!, /contraindications/);
  assert.equal(HL.formulaPublic({ status: "APPROVED", enabled: true }), true);
  assert.equal(HL.formulaPublic({ status: "APPROVED", enabled: false }), false);
  assert.equal(HL.formulaPublic({ status: "IN_REVIEW", enabled: true }), false);
  assert.equal(HL.formulaCode(7), "PF-0007");
});

test("the owner's seeded formula ingredient lists carry no dose", async () => {
  const src = (await import("node:fs")).readFileSync(new URL("../../prisma/library-seed.ts", import.meta.url), "utf8");
  for (const m of src.matchAll(/ingredients: "([^"]+)"/g)) assert.equal(DOSING_PATTERN.test(m[1]), false, m[1]);
  assert.match(src, /status: "DRAFT"/);
  assert.doesNotMatch(src, /status: "(APPROVED|PUBLISHED)"/);
});

test("linked entries are checked as library cards only", () => {
  const base = { name: "Erectile dysfunction (ED)", category: "MENS", summary: "Difficulty getting or keeping an erection firm enough for sex.", causes: "", symptoms: "", selfCare: "", naturalApproaches: "", evidenceLabel: "TRADITIONAL", precautions: "", seekHelp: "", emergencySigns: "", sources: "", practitionerSystems: "", seoDescription: "" };
  assert.deepEqual(conditionProblems({ ...base, linkTo: "/sexual-health/mens-health/erectile-dysfunction" }), []);
  assert.ok(conditionProblems({ ...base, linkTo: "https://example.com" }).some((p) => p.includes("Sexual Health page")));
  assert.ok(conditionProblems({ ...base, linkTo: "/sexual-health/mens-health/erectile-dysfunction", summary: "Short." }).some((p) => p.includes("40")));
  assert.ok(conditionProblems(base).length > 0, "without a link the full page rules apply");
  assert.deepEqual(categoriesOf({ category: "MENS", extraCategories: "WOMENS,MENS,NOPE" }), ["MENS", "WOMENS"]);
});

test("/conditions addresses answer with one 301 to the library; Sexual Health moves stay", () => {
  assert.equal(legacyTarget("/conditions"), "/health-library");
  assert.equal(legacyTarget("/conditions", "?q=back"), "/health-library?q=back");
  assert.equal(legacyTarget("/conditions", "?category=DIGESTIVE&q=gas"), "/health-library/digestive-health?q=gas");
  assert.equal(legacyTarget("/conditions/category/skin-hair"), "/health-library/skin-hair");
  assert.equal(legacyTarget("/conditions/category/nonsense"), "/health-library");
  assert.equal(legacyTarget("/conditions/kidney-stones"), "/health-library/kidney-stones");
  assert.equal(legacyTarget("/conditions/category/mens-health"), "/sexual-health/mens-health");
  const sh = new Map([["erectile-dysfunction", "/sexual-health/mens-health/erectile-dysfunction"]]);
  assert.equal(legacyTarget("/conditions/erectile-dysfunction", "", { sexualHealth: sh }), "/sexual-health/mens-health/erectile-dysfunction");
  assert.equal(legacyTarget("/health/womens-health"), "/health-library/womens-health");
  for (const p of ["/health-library", "/health-library/kidney-urinary-health", "/health-library/kidney-stones"]) assert.equal(legacyTarget(p), null, p);
  assert.equal(conditionCategoryHref("MENS"), "/health-library/mens-health");
  assert.equal(entryHref({ slug: "ed", linkTo: "/sexual-health/mens-health/erectile-dysfunction" }), "/sexual-health/mens-health/erectile-dysfunction");
  assert.equal(entryHref({ slug: "acne", linkTo: "" }), "/health-library/acne");
});

test("formula approval and premium access are Super Admin permissions that the roles editor can give", () => {
  for (const p of ["formulas:approve", "library:premium"] as const) {
    assert.ok(can("SUPER_ADMIN", p), p);
    assert.ok(ALL_PERMISSIONS.includes(p), p);
    assert.equal(LOCKED_PERMISSIONS.includes(p), false, p);
    assert.equal(PERMISSION_GROUPS.filter((g) => g.perms.includes(p)).length, 1, p);
    for (const r of ["PLATFORM_ADMIN", "CONTENT_ADMIN", "DOCTOR_ADMIN", "CONTENT_REVIEWER", "CONTENT_WRITER", "PATIENT", "DOCTOR"] as const) assert.equal(permissionsOf(r).includes(p), false, `${r} ${p}`);
  }
});

test("standard precautions are the owner's eight", () => {
  assert.equal(HL.STANDARD_PRECAUTIONS.length, 8);
});

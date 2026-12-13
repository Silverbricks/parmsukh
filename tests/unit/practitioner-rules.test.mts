// Manage Practitioners SRS (2026-12-12): categories, permissions gate, verification, account state, usernames, IDs, fees.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
const r = await import("../../src/lib/practitioner-rules.ts");

const base = { category: "HOMOEOPATHIC", practiceType: "NATURAL", systems: "HOMOEOPATHY", clinicalPermissions: null as string | null, status: "APPROVED", verified: true, active: true };

describe("clinical permissions need verification and approval", () => {
  test("approved, verified, active practitioner gets the category defaults, which never include prescribing", () => {
    const p = r.effectivePermissions(base, "2026-12-13");
    assert.ok(p.includes("VIEW_PATIENTS") && p.includes("CASE_HISTORY") && p.includes("TREATMENT_PLAN") && p.includes("DIET_PLAN"));
    for (const c of Object.keys(r.PRACTITIONER_CATEGORIES)) assert.ok(!r.defaultPermissions(c).includes("REMEDY_PRESCRIPTION"), c);
  });
  test("account created or invitation accepted, but not approved: no clinical permissions", () => {
    for (const d of [{ ...base, status: "DRAFT", verified: false }, { ...base, status: "PENDING_REVIEW", verified: false }, { ...base, verified: false }, { ...base, active: false }, { ...base, status: "SUSPENDED" }]) {
      const p = r.effectivePermissions({ ...d, clinicalPermissions: "REMEDY_PRESCRIPTION,DIET_PLAN,AVAILABILITY" });
      for (const c of r.CLINICAL_PERMISSIONS) assert.ok(!p.includes(c), `${d.status} ${c}`);
      assert.deepEqual(p, ["AVAILABILITY"], "non-clinical permissions remain");
    }
  });
  test("prescribing: granted per practitioner, only where the category allows, and it stops when the registration lapses", () => {
    const granted = { ...base, clinicalPermissions: "REMEDY_PRESCRIPTION,VIEW_PATIENTS", registrationExpiry: "2027-06-30" };
    assert.deepEqual(r.effectivePermissions(granted, "2026-12-13"), ["REMEDY_PRESCRIPTION", "VIEW_PATIENTS"]);
    assert.deepEqual(r.effectivePermissions(granted, "2027-07-01"), ["VIEW_PATIENTS"]);
    for (const category of ["PHYSIOTHERAPIST", "NUTRITIONIST", "YOGA"]) {
      assert.deepEqual(r.effectivePermissions({ ...granted, category }, "2026-12-13"), ["VIEW_PATIENTS"], category);
      assert.ok(!r.categoryAllows(category).includes("REMEDY_PRESCRIPTION"));
    }
    assert.ok(r.categoryAllows("OTHER").includes("REMEDY_PRESCRIPTION"), "Other: only if specifically authorised");
    assert.deepEqual(r.cleanPermissions("YOGA", ["REMEDY_PRESCRIPTION", "YOGA_PROGRAMME", "EARNINGS", "BOGUS"]), ["YOGA_PROGRAMME", "EARNINGS"]);
  });
  test("the approved category matrix (SRS v1.0, 2026-12-13)", () => {
    const row = (c: string) => r.CLINICAL_FUNCTIONS.map((f) => r.functionCell(c, f)).join("");
    // order: prescription, treatment plan, diet, supplements, exercise, yoga, lifestyle
    assert.equal(row("HOMOEOPATHIC"), "GDDG-GD");
    assert.equal(row("AYURVEDIC"), "GDDGGDD");
    assert.equal(row("HERBAL"), "GDDG--D");
    assert.equal(row("NATUROPATH"), "GDDDGDD");
    assert.equal(row("PHYSIOTHERAPIST"), "-D--DGD");
    assert.equal(row("NUTRITIONIST"), "-DDD--D");
    assert.equal(row("YOGA"), "-D---DD");
    assert.equal(row("OTHER"), "GGGGGGD");
    assert.ok(r.defaultPermissions("NUTRITIONIST").includes("SUPPLEMENT_SUGGESTION"));
    assert.ok(r.defaultPermissions("YOGA").includes("YOGA_PROGRAMME") && !r.defaultPermissions("YOGA").includes("DIET_PLAN"));
    assert.ok(!r.defaultPermissions("OTHER").includes("TREATMENT_PLAN"));
  });
  test("explicit configuration narrows the defaults; empty means none", () => {
    assert.deepEqual(r.effectivePermissions({ ...base, clinicalPermissions: "APPOINTMENTS" }), ["APPOINTMENTS"]);
    assert.deepEqual(r.effectivePermissions({ ...base, clinicalPermissions: "" }), []);
  });
  test("legacy records without a category are read from practice type and approaches", () => {
    assert.equal(r.categoryOf({ category: "", practiceType: "PHYSIOTHERAPY", systems: "PHYSIOTHERAPY" }), "PHYSIOTHERAPIST");
    assert.equal(r.categoryOf({ category: "", practiceType: "NATURAL", systems: "WELLNESS,AYURVEDA" }), "AYURVEDIC");
    assert.equal(r.categoryOf({ category: "", practiceType: "NATURAL", systems: "WELLNESS" }), "OTHER");
  });
});

describe("specialisations by category", () => {
  test("physio sees sports rehab, not skin and hair; all see general", () => {
    assert.ok(r.specialtiesFor("PHYSIOTHERAPIST").includes("SPORTS_REHAB"));
    assert.ok(!r.specialtiesFor("PHYSIOTHERAPIST").includes("SKIN_HAIR"));
    for (const c of Object.keys(r.PRACTITIONER_CATEGORIES)) assert.ok(r.specialtiesFor(c).includes("GENERAL"));
    assert.deepEqual(r.cleanSpecialties("YOGA", ["SPORTS_REHAB", "STRESS", "BOGUS"]), ["STRESS"]);
  });
});

describe("document verification", () => {
  const today = "2026-12-12";
  test("statuses", () => {
    assert.equal(r.verificationStatus([], null, today), "NOT_SUBMITTED");
    assert.equal(r.verificationStatus([{ kind: "QUALIFICATION", status: "PENDING" }], null, today), "PENDING");
    assert.equal(r.verificationStatus([{ kind: "QUALIFICATION", status: "VERIFIED" }, { kind: "REGISTRATION", status: "PENDING" }], null, today), "UNDER_REVIEW");
    assert.equal(r.verificationStatus([{ kind: "QUALIFICATION", status: "VERIFIED" }, { kind: "REGISTRATION", status: "VERIFIED" }], null, today), "VERIFIED");
    assert.equal(r.verificationStatus([{ kind: "QUALIFICATION", status: "VERIFIED" }, { kind: "REGISTRATION", status: "REJECTED" }], null, today), "REJECTED");
  });
  test("an expired registration or required document overrides verified", () => {
    const ok = [{ kind: "QUALIFICATION", status: "VERIFIED" }, { kind: "REGISTRATION", status: "VERIFIED" }];
    assert.equal(r.verificationStatus(ok, "2026-12-11", today), "EXPIRED");
    assert.equal(r.verificationStatus([ok[0], { ...ok[1], expiresAt: "2026-01-01" }], null, today), "EXPIRED");
    assert.equal(r.daysToExpiry("2026-12-22", today), 10);
    assert.equal(r.daysToExpiry(null, today), null);
  });
});

describe("accounts and identity", () => {
  const now = new Date("2026-12-12T00:00:00Z");
  const later = new Date("2026-12-19T00:00:00Z"), earlier = new Date("2026-12-01T00:00:00Z");
  test("account state", () => {
    const u = { active: true, passwordHash: null };
    assert.equal(r.accountState(u, { status: "DRAFT" }, [], now), "NOT_INVITED");
    assert.equal(r.accountState(u, { status: "DRAFT" }, [{ kind: "INVITE", expiresAt: later, revokedAt: null, acceptedAt: null }], now), "INVITATION_PENDING");
    assert.equal(r.accountState(u, { status: "DRAFT" }, [{ kind: "INVITE", expiresAt: earlier, revokedAt: null, acceptedAt: null }], now), "INVITATION_EXPIRED");
    assert.equal(r.accountState(u, { status: "DRAFT" }, [{ kind: "INVITE", expiresAt: later, revokedAt: now, acceptedAt: null }], now), "NOT_INVITED");
    assert.equal(r.accountState({ active: true, passwordHash: "x" }, { status: "APPROVED" }, [], now), "ACTIVE");
    assert.equal(r.accountState({ active: true, passwordHash: "x" }, { status: "SUSPENDED" }, [], now), "SUSPENDED");
    assert.equal(r.accountState({ active: false, passwordHash: "x" }, { status: "APPROVED" }, [], now), "DEACTIVATED");
  });
  test("usernames: dr.first.last, accents removed, numbered when taken", () => {
    assert.equal(r.makeUsername("DR", "Asha", "Sharma", () => false), "dr.asha.sharma");
    assert.equal(r.makeUsername("MS", "Zoë", "O'Neil", () => false), "zoe.oneil");
    const taken = new Set(["dr.asha.sharma", "dr.asha.sharma2"]);
    assert.equal(r.makeUsername("DR", "Asha", "Sharma", (u) => taken.has(u)), "dr.asha.sharma3");
  });
  test("IDs, display names and registration-number comparison", () => {
    assert.equal(r.practitionerNo(1), "PAR-PR-00001");
    assert.equal(r.practitionerNo(12345), "PAR-PR-12345");
    assert.equal(r.displayNameFor({ title: "DR", firstName: "Asha", lastName: "Sharma", displayName: "" }), "Dr Asha Sharma");
    assert.equal(r.displayNameFor({ title: "DR", firstName: "Asha", lastName: "Sharma", displayName: " Vaidya Asha " }), "Vaidya Asha");
    assert.equal(r.normaliseRegNo("pb / 12-34"), r.normaliseRegNo("PB1234"));
  });
});

describe("profile completion and fees", () => {
  test("completion lists what is missing", () => {
    const d = { firstName: "A", lastName: "B", category: "YOGA", qualifications: "Diploma", professionalStatus: "BOTH", specialtyCodes: "STRESS", specialtyCustom: "",
      registrationNo: "R1", registrationBody: "Council", languages: "English", bio: "x".repeat(50), fee: 500, onlineAvailable: true, inPersonAvailable: false, phoneAvailable: false, mobile: "+919800000000" };
    const c = r.profileCompletion(d, [], 1, 0);
    assert.deepEqual(c.missing, ["qualificationDoc", "registrationDoc", "identityDoc", "photo"]);
    const docs = ["QUALIFICATION", "REGISTRATION", "IDENTITY", "PHOTO"].map((kind) => ({ kind, status: "PENDING" }));
    assert.equal(r.profileCompletion(d, docs, 1, 0).percent, 100);
    assert.ok(r.profileCompletion({ ...d, inPersonAvailable: true }, docs, 1, 0).missing.includes("location"));
  });
  test("online fee for video and phone; follow-up fee for follow-ups", () => {
    const d = { fee: 800, onlineFee: 600, followUpFee: 400 };
    assert.equal(r.feeFor(d, "IN_PERSON", "CONSULTATION"), 800);
    assert.equal(r.feeFor(d, "ONLINE", "CONSULTATION"), 600);
    assert.equal(r.feeFor(d, "PHONE", "CONSULTATION"), 600);
    assert.equal(r.feeFor(d, "ONLINE", "FOLLOW_UP"), 400);
    assert.equal(r.feeFor({ ...d, onlineFee: 0 }, "ONLINE", "CONSULTATION"), 800);
  });
});

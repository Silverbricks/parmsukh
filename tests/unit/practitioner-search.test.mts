// Find a Practitioner SRS (2026-12-13): symptom matching, services, place matching, next available slot, expiry hiding.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
const s = await import("../../src/lib/practitioner-search.ts");
const p = await import("../../src/lib/practitioners.ts");

describe("symptom words narrow by area of interest, never diagnose", () => {
  test("common words map to specialisations", () => {
    assert.deepEqual(s.specialtiesForSymptoms("bloating and acidity"), ["DIGESTIVE"]);
    assert.deepEqual(s.specialtiesForSymptoms("lower back pain").sort(), ["BACK_NECK", "JOINT_MUSCLE"]);
    assert.ok(s.specialtiesForSymptoms("cannot sleep, stress at work").includes("STRESS"));
    assert.deepEqual(s.specialtiesForSymptoms("feeling tired"), []);
  });
  test("a practitioner fits a listed specialisation or general wellbeing; nothing recognised keeps everyone", () => {
    assert.ok(s.fitsSpecialties({ specialtyCodes: "DIGESTIVE,SKIN_HAIR" }, ["DIGESTIVE"]));
    assert.ok(s.fitsSpecialties({ specialtyCodes: "GENERAL" }, ["BACK_NECK"]));
    assert.ok(!s.fitsSpecialties({ specialtyCodes: "WOMENS" }, ["BACK_NECK"]));
    assert.ok(s.fitsSpecialties({ specialtyCodes: "" }, []));
  });
});

describe("services come from permissions in force", () => {
  const base = { category: "NUTRITIONIST", practiceType: "NATURAL", systems: "WELLNESS", clinicalPermissions: null as string | null, status: "APPROVED", verified: true, active: true, registrationExpiry: null as string | null };
  test("a nutritionist offers diet plans and supplements, never prescriptions", () => {
    const v = s.servicesOf(base, "2026-12-13");
    assert.ok(v.includes("DIET_PLAN") && v.includes("SUPPLEMENT_SUGGESTION"));
    assert.ok(!v.includes("REMEDY_PRESCRIPTION"));
  });
  test("an unapproved practitioner offers no clinical services", () => {
    assert.deepEqual(s.servicesOf({ ...base, verified: false }, "2026-12-13"), []);
  });
});

describe("place matching", () => {
  const locs = [{ city: "Bathinda", address: "12 Bhatti Road, Model Town", pinCode: "151001" }];
  test("city, suburb in the address and postcode prefix all match", () => {
    assert.ok(s.matchesPlace(locs, "bathinda"));
    assert.ok(s.matchesPlace(locs, "Model Town"));
    assert.ok(s.matchesPlace(locs, "1510"));
    assert.ok(!s.matchesPlace(locs, "1520"));
    assert.ok(!s.matchesPlace(locs, "Ludhiana"));
    assert.ok(s.matchesPlace(locs, ""));
    assert.ok(!s.matchesPlace([], "Bathinda"));
  });
});

describe("next available appointment", () => {
  // 2026-12-14 is a Monday (weekday 1).
  const d = { slotMinutes: 30, availability: [{ weekday: 1, startTime: "10:00", endTime: "11:00" }] };
  test("first free slot on the next working day", () => {
    assert.deepEqual(s.nextAvailable(d, new Set(), new Set(), { date: "2026-12-13", time: "09:00" }), { date: "2026-12-14", time: "10:00" });
  });
  test("booked slots, leave days and the 30-minute lead time are skipped", () => {
    assert.deepEqual(s.nextAvailable(d, new Set(), new Set(["2026-12-14 10:00"]), { date: "2026-12-13", time: "09:00" }), { date: "2026-12-14", time: "10:30" });
    assert.deepEqual(s.nextAvailable(d, new Set(), new Set(), { date: "2026-12-14", time: "09:45" }), { date: "2026-12-14", time: "10:30" });
    assert.deepEqual(s.nextAvailable(d, new Set(["2026-12-14"]), new Set(), { date: "2026-12-13", time: "09:00" }), { date: "2026-12-21", time: "10:00" });
  });
  test("no hours means no slot; within-days filter", () => {
    assert.equal(s.nextAvailable({ slotMinutes: 30, availability: [] }, new Set(), new Set(), { date: "2026-12-13", time: "09:00" }), null);
    assert.ok(s.withinDays({ date: "2026-12-14" }, "2026-12-13", 6));
    assert.ok(!s.withinDays({ date: "2026-12-14" }, "2026-12-13", 0));
    assert.ok(!s.withinDays(null, "2026-12-13", 6));
  });
});

describe("expired registration hides the practitioner", () => {
  const ok = { active: true, verified: true, status: "APPROVED" };
  test("current, missing and expired registration dates", () => {
    assert.ok(p.isBookable({ ...ok, registrationExpiry: null }, "2026-12-13"));
    assert.ok(p.isBookable({ ...ok, registrationExpiry: "2026-12-13" }, "2026-12-13"));
    assert.ok(!p.isBookable({ ...ok, registrationExpiry: "2026-12-12" }, "2026-12-13"));
    assert.ok(!p.isBookable({ ...ok, status: "SUSPENDED", registrationExpiry: null }, "2026-12-13"));
  });
});

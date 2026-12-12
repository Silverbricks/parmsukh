// Patient Registry SRS (2026-12-12): form choices, concern parsing, account status, display name, change diff, duplicates.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
const r = await import("../../src/lib/registry-rules.ts");

describe("registration choices", () => {
  test("14 health concerns including Other; titles and genders as in the SRS", () => {
    assert.equal(r.REG_CONCERNS.length, 14);
    assert.ok(r.REG_CONCERNS.includes("OTHER"));
    assert.deepEqual([...r.TITLES], ["MR", "MRS", "MS", "MISS", "DR", "MASTER", "OTHER"]);
    assert.ok(r.isGender("PREFER_NOT") && !r.isGender("X"));
    assert.ok(r.isTitle("DR") && !r.isTitle("SIR"));
  });
  test("concerns: unknown codes dropped, order fixed, other text only when Other is ticked, lengths capped", () => {
    assert.deepEqual(r.readConcerns(["WEIGHT", "BOGUS", "DIGESTIVE"], "ignored", " hi "), { concerns: ["DIGESTIVE", "WEIGHT"], other: "", comments: "hi" });
    const c = r.readConcerns(["OTHER"], "x".repeat(500), "y".repeat(5000));
    assert.equal(c.other.length, 200);
    assert.equal(c.comments.length, 1000);
    assert.equal(r.readConcerns(["OTHER"], "a\u0000b", "").other, "ab");
  });
  test("policy versions are dates", () => {
    assert.match(r.POLICY_VERSIONS.terms, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(r.POLICY_VERSIONS.privacy, /^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("registry display", () => {
  test("account status", () => {
    assert.equal(r.accountStatus(null), "GUEST");
    assert.equal(r.accountStatus({ active: false, emailVerifiedAt: new Date() }), "DISABLED");
    assert.equal(r.accountStatus({ active: true, emailVerifiedAt: null }), "PENDING");
    assert.equal(r.accountStatus({ active: true, emailVerifiedAt: new Date() }), "ACTIVE");
  });
  test("display name uses the title, never 'Other'", () => {
    assert.equal(r.displayName({ title: "MR", firstName: "John", middleName: "David", lastName: "Smith" }), "Mr John David Smith");
    assert.equal(r.displayName({ title: "OTHER", firstName: "Sam", lastName: "Lee" }), "Sam Lee");
    assert.equal(r.displayName({ title: "DR", firstName: "A", lastName: "B" }, (c) => `[${c}]`), "[DR] A B");
  });
});

describe("admin edits", () => {
  test("diff lists only changed editable fields", () => {
    const d = r.diffFields({ firstName: "John", middleName: "David", mobile: "9800000000" }, { firstName: "John", middleName: "Daniel", mobile: "9800000000", city: "Bathinda" });
    assert.deepEqual(d, [{ field: "middleName", from: "David", to: "Daniel" }, { field: "city", from: "", to: "Bathinda" }]);
  });
  test("duplicates by mobile or email (case-insensitive)", () => {
    const existing = [{ mobile: "9800000001", email: "A@Example.com" }];
    assert.equal(r.duplicateReason({ mobile: "9800000001" }, existing), "mobile");
    assert.equal(r.duplicateReason({ mobile: "9800000002", email: "a@example.com" }, existing), "email");
    assert.equal(r.duplicateReason({ mobile: "9800000002", email: null }, existing), null);
  });
});

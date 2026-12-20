// Password rules (owner "Easy Login" decision, 20 Dec 2026): patients 6+ characters, staff 8+, 12+ encouraged; a built-in
// list of common and leaked passwords; no repeated characters, simple sequences or the email's own name.
import { test } from "node:test";
import assert from "node:assert/strict";
const { passwordIssue } = await import("../../src/lib/password-rules.ts");
const { MIN_PASSWORD, PATIENT_MIN_PASSWORD, RECOMMENDED_PASSWORD } = await import("../../src/lib/constants.ts");

test("minimums: patients 6, staff 8, 12 recommended", () => {
  assert.equal(PATIENT_MIN_PASSWORD, 6);
  assert.equal(MIN_PASSWORD, 8);
  assert.equal(RECOMMENDED_PASSWORD, 12);
  assert.equal(passwordIssue("gk7#qm", { min: 6 }), null, "6 characters is enough for a patient");
  assert.equal(passwordIssue("gk7#q", { min: 6 }), "pwMin");
  assert.equal(passwordIssue("gk7#qm", { min: 8 }), "pwMin", "staff still need 8");
  assert.equal(passwordIssue("x".repeat(129), { min: 6 }), "pwMax");
});

test("common and leaked passwords are refused (built-in list, case-insensitive)", () => {
  for (const pw of ["password", "PASSWORD1", "qwerty123", "iloveyou", "monkey", "dragon", "sunshine", "letmein", "football", "parmsukh123", "India@123"])
    assert.equal(passwordIssue(pw, { min: 6 }), "pwCommon", pw);
  for (const pw of ["aaaaaaaa", "111111", "123456", "abcdef", "qwerty", "987654"]) assert.equal(passwordIssue(pw, { min: 6 }), "pwCommon", pw);
  assert.equal(passwordIssue("river tea lamp", { min: 6 }), null, "a phrase is fine");
});

test("the email's own name may not be the password", () => {
  assert.equal(passwordIssue("asha.k2026!", { min: 6, email: "asha.k@example.com" }), "pwEmail");
  assert.equal(passwordIssue("Mango-river-9", { min: 6, email: "ab@example.com" }), null, "short local parts are not checked");
});

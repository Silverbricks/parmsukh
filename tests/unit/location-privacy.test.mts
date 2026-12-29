import { test } from "node:test";
import assert from "node:assert/strict";
// SRS-PAR-BOOK-001 phase L: private addresses and the Contact Us form rules.
const L = await import("../../src/lib/location-privacy.ts");
const E = await import("../../src/lib/enquiries.ts");

const loc = { name: "PARMSUKH Head Office", city: "Bathinda", address: "12 Example Road", pinCode: "151001" };

test("the address shows only for an approved in-person appointment", () => {
  assert.equal(L.addressVisible({ mode: "IN_PERSON", status: "CONFIRMED" }), true);
  assert.equal(L.addressVisible({ mode: "IN_PERSON", status: "COMPLETED" }), true);
  for (const status of ["REQUESTED", "CANCELLED", "DECLINED", "NO_SHOW", "", null, undefined])
    assert.equal(L.addressVisible({ mode: "IN_PERSON", status }), false, String(status));
  assert.equal(L.addressVisible({ mode: "ONLINE", status: "CONFIRMED" }), false);
});

test("in-person bookings always wait for the practitioner", () => {
  assert.equal(L.needsApproval("IN_PERSON", "INSTANT"), true);
  assert.equal(L.needsApproval("IN_PERSON", "REQUEST"), true);
  assert.equal(L.needsApproval("ONLINE", "INSTANT"), false);
  assert.equal(L.needsApproval("ONLINE", "REQUEST"), true);
});

test("the public form of a place never carries the street or PIN", () => {
  assert.equal(L.publicPlace(loc), "PARMSUKH Head Office, Bathinda");
  assert.ok(!L.publicPlace(loc).includes("Example Road"));
  assert.ok(!L.publicPlace(loc).includes("151001"));
  assert.equal(L.fullPlace(loc), "PARMSUKH Head Office, 12 Example Road, Bathinda, 151001");
  assert.equal(L.fullPlace({ name: "Clinic", city: "Delhi", address: null }), "Clinic, Delhi");
});

test("Contact Us: eight categories, subject required, phone needed for a call back", () => {
  assert.equal(Object.keys(E.CONTACT_TOPICS).length, 8);
  const base = { name: "Asha", email: "a@example.com", mobile: "", topic: "CONTACT_OTHER", subject: "Opening hours", message: "When are you open on Saturday?", consent: true, source: "contact" };
  assert.equal(E.enquiryProblem(base), null);
  assert.equal(E.enquiryProblem({ ...base, subject: "  " }), "Please add a subject.");
  assert.equal(E.enquiryProblem({ ...base, callBack: true }), "Add a phone number so we can call you.");
  assert.equal(E.enquiryProblem({ ...base, callBack: true, mobile: "9876543210" }), null);
  assert.equal(E.enquiryProblem({ ...base, mobile: "+447700900123" }), null, "international number without a country");
  assert.ok(E.enquiryProblem({ ...base, mobile: "12345" }));
  assert.equal(E.enquiryProblem({ ...base, topic: "POTENCY" }), "Choose what your enquiry is about.");
  assert.equal(E.enquiryProblem({ ...base, consent: false }), "Please agree that we may use your details to reply.");
  // Contact categories stay on the Contact form only.
  assert.equal(E.enquiryProblem({ ...base, source: "ask" }), "Choose what your enquiry is about.");
});

test("Contact Us: a form sent faster than a person could type is dropped", () => {
  const now = 1_000_000;
  assert.equal(E.tooFast(now - 500, now), true);
  assert.equal(E.tooFast(now - E.CONTACT_MIN_FILL_MS - 1, now), false);
  assert.equal(E.tooFast(Number("not a time"), now), true);
  assert.equal(E.tooFast(0, now), true);
});

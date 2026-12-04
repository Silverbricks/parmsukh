// SRS v1.3: practitioner categories and verification workflow, booking rules (accept/decline, patient changes,
// reminders), family profiles, the scope of bookable categories, library pause/archive and the product dose rule.
// Pure functions only: no database.
import { describe, test } from "node:test";
import assert from "node:assert/strict";

const pr = await import("../../src/lib/practitioners.ts");
const constants = await import("../../src/lib/constants.ts");
const catalog = await import("../../src/lib/catalog.ts");
const library = await import("../../src/lib/library.ts");

const complete = (o: Partial<Parameters<typeof pr.practitionerProblems>[0]> = {}) => ({
  practiceType: "PHYSIOTHERAPY", qualifications: "BPT", registrationNo: "PHY-1", registrationBody: "State council", systems: "PHYSIOTHERAPY",
  fee: 600, slotMinutes: 30, inPersonAvailable: true, onlineAvailable: false, phoneAvailable: false, ...o,
});
const docs = [{ kind: "QUALIFICATION" }, { kind: "REGISTRATION" }];

describe("scope: what can be booked", () => {
  test("no General Medicine or modern-medicine category is bookable", () => {
    assert.ok(!("GENERAL" in constants.SYSTEMS));
    assert.deepEqual(Object.keys(constants.SYSTEMS).sort(), ["AYURVEDA", "HERBAL", "HOMOEOPATHY", "PHYSIOTHERAPY", "WELLNESS"]);
    assert.ok(!("REPORT_REVIEW" in constants.SERVICES));
  });
  test("physiotherapists offer physiotherapy only; natural practitioners never offer it", () => {
    assert.deepEqual(pr.cleanSystems("PHYSIOTHERAPY", ["PHYSIOTHERAPY", "AYURVEDA", "GENERAL"]), ["PHYSIOTHERAPY"]);
    assert.deepEqual(pr.cleanSystems("NATURAL", ["HOMOEOPATHY", "PHYSIOTHERAPY", "GENERAL", "HOMOEOPATHY"]), ["HOMOEOPATHY"]);
    assert.ok(pr.practitionerProblems(complete({ practiceType: "NATURAL" }), docs, 1, 1).some((x) => /physiotherapy/.test(x)));
  });
});

describe("practitioner verification", () => {
  test("a complete registration has no problems; each missing item is reported", () => {
    assert.deepEqual(pr.practitionerProblems(complete(), docs, 1, 1), []);
    assert.ok(pr.practitionerProblems(complete(), [{ kind: "QUALIFICATION" }], 1, 1).some((x) => /registration certificate/.test(x)));
    assert.ok(pr.practitionerProblems(complete(), docs, 0, 1).some((x) => /availability/.test(x)));
    assert.ok(pr.practitionerProblems(complete(), docs, 1, 0).some((x) => /location/.test(x)));
    assert.ok(pr.practitionerProblems(complete({ registrationNo: "" }), docs, 1, 1).some((x) => /registration number/.test(x)));
    assert.ok(pr.practitionerProblems(complete({ fee: 0 }), docs, 1, 1).some((x) => /fee/.test(x)));
  });
  test("only APPROVED, verified and active practitioners are bookable; legacy unverified ones wait", () => {
    assert.equal(pr.isBookable({ active: true, verified: true, status: "APPROVED" }), true);
    assert.equal(pr.isBookable({ active: true, verified: false, status: "APPROVED" }), false);
    assert.equal(pr.isBookable({ active: false, verified: true, status: "APPROVED" }), false);
    assert.equal(pr.isBookable({ active: true, verified: true, status: "SUSPENDED" }), false);
    assert.equal(pr.effectiveStatus({ status: "APPROVED", verified: false }), "SUBMITTED");
  });
  test("workflow: practitioner submits, admin approves/rejects/suspends with reasons", () => {
    const draft = { status: "DRAFT", verified: false };
    assert.equal(pr.checkPractitionerAction("SUBMIT", draft, "PRACTITIONER", [], ""), null);
    assert.match(pr.checkPractitionerAction("SUBMIT", draft, "PRACTITIONER", ["Upload a qualification certificate."], "")!, /qualification/);
    assert.ok(pr.checkPractitionerAction("APPROVE", draft, "ADMIN", [], ""));
    assert.ok(pr.checkPractitionerAction("APPROVE", { status: "SUBMITTED", verified: false }, "PRACTITIONER", [], ""), "a practitioner cannot approve themselves");
    assert.equal(pr.checkPractitionerAction("APPROVE", { status: "SUBMITTED", verified: false }, "ADMIN", [], ""), null);
    assert.match(pr.checkPractitionerAction("REJECT", { status: "SUBMITTED", verified: false }, "ADMIN", [], "")!, /reason/);
    assert.equal(pr.checkPractitionerAction("SUSPEND", { status: "APPROVED", verified: true }, "ADMIN", [], "Complaint under review"), null);
    assert.equal(pr.checkPractitionerAction("REINSTATE", { status: "SUSPENDED", verified: true }, "ADMIN", [], ""), null);
    assert.equal(pr.checkPractitionerAction("SUBMIT", { status: "REJECTED", verified: false }, "PRACTITIONER", [], ""), null);
  });
});

describe("appointments", () => {
  const now = { date: "2026-12-04", time: "10:00" };
  const future = { status: "REQUESTED", date: "2026-12-05", time: "11:00" };
  test("accept and decline only before the start; decline needs a reason", () => {
    assert.equal(pr.checkAppointmentAction("ACCEPT", future, now, ""), null);
    assert.match(pr.checkAppointmentAction("DECLINE", future, now, "")!, /reason/);
    assert.equal(pr.checkAppointmentAction("DECLINE", future, now, "Fully booked"), null);
    assert.ok(pr.checkAppointmentAction("ACCEPT", { ...future, date: "2026-12-03" }, now, ""));
  });
  test("attendance can only be recorded after the start", () => {
    const confirmed = { status: "CONFIRMED", date: "2026-12-04", time: "09:00" };
    assert.equal(pr.checkAppointmentAction("COMPLETE", confirmed, now, ""), null);
    assert.ok(pr.checkAppointmentAction("COMPLETE", { ...confirmed, date: "2026-12-05" }, now, ""));
    assert.ok(pr.checkAppointmentAction("CANCEL", confirmed, now, "Practitioner unwell"));
  });
  test("patients change bookings up to 4 hours ahead and reschedule at most 3 times", () => {
    const a = { status: "CONFIRMED", date: "2026-12-04", time: "15:00", rescheduleCount: 0 };
    assert.equal(pr.patientChangeProblem(a, now, "CANCEL"), null);
    assert.ok(pr.patientChangeProblem({ ...a, time: "13:30" }, now, "CANCEL"));
    assert.ok(pr.patientChangeProblem({ ...a, rescheduleCount: 3 }, now, "RESCHEDULE"));
    assert.equal(pr.patientChangeProblem({ ...a, rescheduleCount: 3 }, now, "CANCEL"), null);
    assert.ok(pr.patientChangeProblem({ ...a, status: "CANCELLED" }, now, "CANCEL"));
  });
  test("reminders go once, to confirmed bookings in the next 24 hours", () => {
    const a = { status: "CONFIRMED", date: "2026-12-05", time: "09:00", reminderSentAt: null };
    assert.equal(pr.needsReminder(a, now), true);
    assert.equal(pr.needsReminder({ ...a, reminderSentAt: new Date() }, now), false);
    assert.equal(pr.needsReminder({ ...a, date: "2026-12-06" }, now), false);
    assert.equal(pr.needsReminder({ ...a, status: "REQUESTED" }, now), false);
    assert.equal(pr.needsReminder({ ...a, date: "2026-12-04", time: "09:00" }, now), false);
  });
});

describe("family profiles", () => {
  test("validation and age", () => {
    assert.equal(pr.familyMemberProblem({ firstName: "Kiran", dob: "2015-06-01", relationship: "CHILD" }, "2026-12-04"), null);
    assert.ok(pr.familyMemberProblem({ firstName: "", dob: "2015-06-01", relationship: "CHILD" }, "2026-12-04"));
    assert.ok(pr.familyMemberProblem({ firstName: "Kiran", dob: "2030-01-01", relationship: "CHILD" }, "2026-12-04"));
    assert.ok(pr.familyMemberProblem({ firstName: "Kiran", dob: "2015-06-01", relationship: "NEIGHBOUR" }, "2026-12-04"));
    assert.equal(pr.ageOnDate("2008-12-05", "2026-12-04"), 17);
    assert.equal(pr.ageOnDate("2008-12-04", "2026-12-04"), 18);
  });
});

describe("products: no dosage recommendations", () => {
  const p = (o: Partial<Parameters<typeof catalog.productProblems>[0]> = {}) => ({
    kind: "NATURAL", requiresPrescription: false, name: "Tulsi Tea", manufacturer: "Vedic Grove", description: "Herbal infusion.",
    ingredients: "Tulsi", warnings: "Contains caffeine.", usage: "Follow the directions on the pack.", permittedClaims: "", regulatoryInfo: "AYUSH licence 123",
    categorySlug: "herbal-products", categoryKind: "NATURAL", weightCapacityKg: null, intendedUse: "", ...o,
  });
  test("doses in usage or description are refused; pack directions are fine", () => {
    assert.deepEqual(catalog.productProblems(p()), []);
    for (const bad of ["Take 2 capsules twice daily", "500 mg after meals", "1 tablet three times a day"])
      assert.ok(catalog.productProblems(p({ usage: bad })).some((x) => /dose/.test(x)), bad);
    assert.ok(catalog.productProblems(p({ description: "Take 2 tablets daily." })).some((x) => /dose/.test(x)));
  });
  test("prescription products are always refused", () => {
    assert.ok(catalog.productProblems(p({ requiresPrescription: true })).some((x) => /Prescription/.test(x)));
    assert.equal(catalog.isSellable({ active: true, status: "PUBLISHED", requiresPrescription: true }), false);
  });
});

describe("library: categories, pause and archive", () => {
  const actor = (id: string) => ({ id, perms: () => true });
  test("General Wellness Education is a library category", () => {
    assert.equal(library.LIBRARY_SYSTEMS.EDUCATION, "General Wellness Education");
  });
  test("published entries can be paused, resumed and archived; paused entries can be archived", () => {
    const e = { status: "PUBLISHED", authorId: "a" };
    assert.equal(library.checkEntryAction("PAUSE", e, actor("r"), []), null);
    assert.equal(library.checkEntryAction("WITHDRAW", e, actor("r"), []), null);
    assert.equal(library.checkEntryAction("RESUME", { status: "PAUSED", authorId: "a" }, actor("r"), []), null);
    assert.equal(library.checkEntryAction("WITHDRAW", { status: "PAUSED", authorId: "a" }, actor("r"), []), null);
    assert.ok(library.checkEntryAction("RESUME", { status: "PAUSED", authorId: "a" }, actor("r"), ["Summary contains a dose"]), "cannot resume content that now fails the rules");
    assert.ok(library.checkEntryAction("PAUSE", { status: "DRAFT", authorId: "a" }, actor("r"), []));
    assert.equal(library.ENTRY_ACTIONS.WITHDRAW.label, "Archive");
    assert.ok(library.ENTRY_NOTE_REQUIRED.includes("PAUSE"));
  });
  test("two-person approval still applies", () => {
    assert.ok(library.checkEntryAction("APPROVE", { status: "IN_REVIEW", authorId: "a" }, actor("a"), []));
  });
});

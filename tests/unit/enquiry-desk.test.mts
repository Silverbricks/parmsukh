import { test } from "node:test";
import assert from "node:assert/strict";
// SRS-PAR-BOOK-001 L2: enquiry statuses, priorities, templates, replies and the report's middle value.
const E = await import("../../src/lib/enquiries.ts");
const { can } = await import("../../src/lib/rbac.ts");

test("four statuses, the stored key IN_PROGRESS is shown as Open; Replied still counts as open work", () => {
  assert.deepEqual(Object.keys(E.ENQUIRY_STATUSES), ["NEW", "IN_PROGRESS", "REPLIED", "CLOSED"]);
  assert.equal(E.ENQUIRY_STATUSES.IN_PROGRESS, "Open");
  assert.deepEqual([...E.OPEN_ENQUIRY_STATUSES], ["NEW", "IN_PROGRESS", "REPLIED"]);
  assert.deepEqual(Object.keys(E.ENQUIRY_PRIORITIES), ["NORMAL", "HIGH", "URGENT"]);
});

test("status after each step", () => {
  assert.equal(E.statusAfter("REPLY_SENT", "NEW"), "REPLIED");
  assert.equal(E.statusAfter("REPLY_SENT", "IN_PROGRESS"), "REPLIED");
  assert.equal(E.statusAfter("INBOUND", "REPLIED"), "IN_PROGRESS");
  assert.equal(E.statusAfter("ASSIGNED", "NEW"), "IN_PROGRESS");
  assert.equal(E.statusAfter("ASSIGNED", "REPLIED"), "REPLIED");
  assert.equal(E.statusAfter("ASSIGNED", "CLOSED"), "CLOSED");
});

test("templates fill the first name and reference, nothing else", () => {
  assert.equal(E.fillTemplate("Dear {name}, about {ref}: {name}.", { name: "  Asha Rani Kaur ", ref: "ENQ-ABC123" }), "Dear Asha, about ENQ-ABC123: Asha.");
  assert.equal(E.fillTemplate("Hello {email} {Name}", { name: "Ravi", ref: "ENQ-1" }), "Hello {email} {Name}");
});

test("reply checks", () => {
  assert.equal(E.replyProblem(" "), "Write the reply first.");
  assert.equal(E.replyProblem("Thank you"), null);
  assert.ok(E.replyProblem("x".repeat(E.REPLY_MAX + 1)));
  assert.equal(E.replyProblem("x".repeat(E.REPLY_MAX)), null);
});

test("median time to first reply", () => {
  assert.equal(E.median([]), null);
  assert.equal(E.median([5]), 5);
  assert.equal(E.median([9, 1, 5]), 5);
  assert.equal(E.median([1, 2, 3, 10]), 3);
});

test("who may handle enquiries and who may manage templates (built-in roles)", () => {
  for (const r of ["SUPER_ADMIN", "DOCTOR_ADMIN", "RECEPTIONIST"]) assert.equal(can(r as never, "appointments:manage"), true, r);
  for (const r of ["STORE_MANAGER", "CONTENT_WRITER", "SEO_MANAGER", "MARKETING_MANAGER", "PATIENT", "DOCTOR"]) assert.equal(can(r as never, "appointments:manage"), false, r);
  assert.equal(can("SUPER_ADMIN" as never, "clinic:manage"), true);
  assert.equal(can("RECEPTIONIST" as never, "clinic:manage"), false);
});

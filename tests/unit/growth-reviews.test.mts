// Growth Centre phase 3: review dates on published health content.
import { describe, test } from "node:test";
import assert from "node:assert/strict";

const r = await import("../../src/lib/review-due-rules.ts");

describe("review dates", () => {
  test("overdue, due soon, or not yet", () => {
    assert.equal(r.reviewState("2026-12-25", "2026-12-26"), "overdue");
    assert.equal(r.reviewState("2026-12-26", "2026-12-26"), "soon");
    assert.equal(r.reviewState("2027-02-24", "2026-12-26"), "soon");
    assert.equal(r.reviewState("2027-02-25", "2026-12-26"), null);
    assert.equal(r.reviewState(null, "2026-12-26"), null);
    assert.equal(r.reviewState("26/12/2026", "2026-12-26"), null);
  });
  test("days until, across a month and a year end", () => {
    assert.equal(r.daysUntil("2027-01-05", "2026-12-26"), 10);
    assert.equal(r.daysUntil("2026-12-20", "2026-12-26"), -6);
  });
  test("overdue first (oldest first), then soonest", () => {
    const row = (name: string, due: string, state: "overdue" | "soon") => ({ kind: "article" as const, id: name, name, due, state, editHref: "/" });
    const out = r.sortReviews([row("c", "2027-01-10", "soon"), row("a", "2026-12-01", "overdue"), row("b", "2026-11-01", "overdue"), row("d", "2027-01-02", "soon")]);
    assert.deepEqual(out.map((x) => x.name), ["b", "a", "d", "c"]);
  });
});

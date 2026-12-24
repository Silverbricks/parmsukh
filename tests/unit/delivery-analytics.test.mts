// Addendum AD phase 8: delivery analytics from delivery outcomes only, and no open or click tracking anywhere.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const a = await import("../../src/lib/delivery-analytics.ts");
const W = await import("../../src/lib/resend-webhook.ts");

describe("AD P8 delivery analytics", () => {
  test("periods: 7, 30 or 90 days; anything else is 30", () => {
    assert.equal(a.parsePeriod("7"), 7);
    assert.equal(a.parsePeriod("90"), 90);
    assert.equal(a.parsePeriod("365"), 30);
    assert.equal(a.parsePeriod(undefined), 30);
  });
  test("percentages: one decimal, and none when there is nothing to divide by", () => {
    assert.equal(a.pct(1, 3), 33.3);
    assert.equal(a.pct(0, 0), null);
  });
  test("email summary", () => {
    const e = a.emailSummary([{ status: "DELIVERED", count: 90 }, { status: "SENT", count: 4 }, { status: "DELAYED", count: 1 }, { status: "BOUNCED", count: 4 }, { status: "COMPLAINED", count: 1 }, { status: "FAILED", count: 10 }]);
    assert.equal(e.attempted, 110);
    assert.equal(e.accepted, 100);
    assert.equal(e.deliveryRate, 90);
    assert.equal(e.bounceRate, 4);
    assert.equal(e.complaintRate, 1);
    assert.equal(e.failureRate, 9.1);
    assert.equal(e.awaiting, 4);
    assert.equal(a.emailSummary([]).deliveryRate, null);
  });
  test("SMS and site notification summaries", () => {
    const s = a.smsSummary([{ status: "SENT", count: 8 }, { status: "DELIVERED", count: 2 }, { status: "FAILED", count: 2 }]);
    assert.deepEqual([s.attempted, s.accepted, s.failureRate], [12, 10, 16.7]);
    const rows = [{ channel: "PUSH", status: "SENT", count: 9 }, { channel: "PUSH", status: "FAILED", count: 1 }, { channel: "IN_APP", status: "SENT", count: 5 }, { channel: "IN_APP", status: "QUEUED", count: 1 }];
    assert.equal(a.channelSummary(rows, "PUSH").failureRate, 10);
    assert.deepEqual(a.channelSummary(rows, "IN_APP"), { total: 6, sent: 5, failed: 0, waiting: 1, failureRate: 0 });
  });
  test("by type, largest first, with problems", () => {
    const r = a.byLabel([{ label: "security", status: "DELIVERED", count: 3 }, { label: "welcome", status: "DELIVERED", count: 5 }, { label: "security", status: "BOUNCED", count: 2 }], ["BOUNCED"]);
    assert.deepEqual(r, [{ label: "security", total: 5, problems: 2 }, { label: "welcome", total: 5, problems: 0 }]);
  });
  test("by day in India time, including empty days", () => {
    const now = new Date("2026-12-24T12:00:00Z");
    const d = a.daily([{ createdAt: new Date("2026-12-23T20:00:00Z"), status: "FAILED" }, { createdAt: new Date("2026-12-24T01:00:00Z"), status: "SENT" }, { createdAt: new Date("2026-12-01T00:00:00Z"), status: "SENT" }], 3, ["FAILED"], now);
    assert.deepEqual(d.map((x) => x.day), ["2026-12-22", "2026-12-23", "2026-12-24"]);
    assert.deepEqual(d[2], { day: "2026-12-24", total: 2, problems: 1 }, "20:00 UTC on the 23rd is already the 24th in India");
    assert.equal(d[1].total, 0);
  });
  test("no open or click tracking: those events change nothing and nothing stores them", () => {
    for (const st of ["SENT", "DELIVERED", "DELAYED", "BOUNCED"]) {
      assert.equal(W.nextStatus(st, "email.opened"), null);
      assert.equal(W.nextStatus(st, "email.clicked"), null);
    }
    const schema = fs.readFileSync("prisma/schema.prisma", "utf8");
    const model = schema.slice(schema.indexOf("model EmailDelivery {"), schema.indexOf("}", schema.indexOf("model EmailDelivery {")));
    assert.doesNotMatch(model.replace(/\/\/.*$/gm, ""), /open|click/i);
    const email = fs.readFileSync("src/lib/email.ts", "utf8");
    assert.doesNotMatch(email, /tracking|pixel|width="1"|height="1"/i);
  });
});

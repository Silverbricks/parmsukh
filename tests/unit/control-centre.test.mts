// Addendum AD (Communication & Content Management Centre, 23 Dec 2026). P1: notification rules per category, locked
// categories, retry schedule and the safe failure reason. Pure functions only; the browser tests cover the pages.
import { describe, test } from "node:test";
import assert from "node:assert/strict";

const r = await import("../../src/lib/notification-rules.ts");

describe("P1 notification rules", () => {
  test("defaults: on, every channel; NORMAL, but HIGH for locked categories", () => {
    assert.deepEqual(r.defaultRule("GENERAL"), { category: "GENERAL", enabled: true, channels: ["IN_APP", "EMAIL", "SMS", "PUSH"], priority: "NORMAL" });
    assert.equal(r.defaultRule("SECURITY").priority, "HIGH");
    assert.deepEqual(["ACCOUNT", "SECURITY", "RECEIPTS"].filter(r.isLocked), ["ACCOUNT", "SECURITY", "RECEIPTS"]);
    assert.equal(r.isLocked("GENERAL"), false);
  });

  test("a stored row is read back; locks always win over what is stored", () => {
    assert.deepEqual(r.ruleFromRow("GENERAL", { enabled: false, channels: "IN_APP,BOGUS", priority: "LOW" }), { category: "GENERAL", enabled: false, channels: ["IN_APP"], priority: "LOW" });
    assert.equal(r.ruleFromRow("GENERAL", { enabled: true, channels: "", priority: "WHATEVER" }).priority, "NORMAL");
    // A tampered row for a locked category cannot switch it off, drop email/in-app or lower it.
    assert.deepEqual(r.ruleFromRow("SECURITY", { enabled: false, channels: "SMS", priority: "LOW" }), { category: "SECURITY", enabled: true, channels: ["IN_APP", "EMAIL", "SMS"], priority: "HIGH" });
    assert.equal(r.ruleFromRow("ACCOUNT", { enabled: true, channels: "IN_APP,EMAIL", priority: "CRITICAL" }).priority, "CRITICAL");
  });

  test("checkRule refuses (does not silently fix) a request that weakens a locked category", () => {
    const ok = { category: "SECURITY", enabled: true, channels: ["IN_APP", "EMAIL"], priority: "HIGH" };
    assert.equal(r.checkRule(ok), null);
    assert.equal(r.checkRule({ ...ok, enabled: false }), "lockedOff");
    assert.equal(r.checkRule({ ...ok, channels: ["IN_APP"] }), "lockedChannel");
    assert.equal(r.checkRule({ ...ok, priority: "NORMAL" }), "lockedPriority");
    assert.equal(r.checkRule({ ...ok, priority: "URGENT" }), "badPriority");
    assert.equal(r.checkRule({ ...ok, category: "NOPE" }), "unknownCategory");
    assert.equal(r.checkRule({ category: "GENERAL", enabled: false, channels: [], priority: "LOW" }), null);
  });

  test("ruleAllows: rule channels and on/off for optional categories; essential and locked channels always go", () => {
    const off = r.ruleFromRow("GENERAL", { enabled: false, channels: "IN_APP,EMAIL", priority: "NORMAL" });
    assert.equal(r.ruleAllows("GENERAL", "IN_APP", off), false);
    const emailOnly = r.ruleFromRow("ORDERS", { enabled: true, channels: "EMAIL", priority: "NORMAL" });
    assert.equal(r.ruleAllows("ORDERS", "EMAIL", emailOnly), true);
    assert.equal(r.ruleAllows("ORDERS", "IN_APP", emailOnly), false);
    assert.equal(r.ruleAllows(undefined, "IN_APP", off), true);
    assert.equal(r.ruleAllows("SECURITY", "EMAIL", { category: "SECURITY", enabled: false, channels: [], priority: "LOW" }), true);
  });

  test("retry schedule: 3 automatic retries, sooner for urgent messages, then none", () => {
    const t0 = Date.UTC(2026, 11, 23, 12);
    const mins = (d: Date | null) => (d ? (d.getTime() - t0) / 60_000 : null);
    assert.deepEqual([1, 2, 3, 4].map((n) => mins(r.nextRetryAt("HIGH", n, t0))), [1, 5, 15, null]);
    assert.deepEqual([1, 2, 3, 4].map((n) => mins(r.nextRetryAt("NORMAL", n, t0))), [5, 30, 120, null]);
    assert.equal(mins(r.nextRetryAt("CRITICAL", 1, t0)), 1);
    assert.equal(r.MAX_AUTO_RETRIES, 3);
  });

  test("failure reasons never keep an address or a long number, and stay short", () => {
    const s = r.safeFailureReason("550 mailbox someone.patient@example.com rejected, ref 1234567890 " + "x".repeat(400));
    assert.ok(!s.includes("@") && !s.includes("1234567890"), s);
    assert.ok(s.includes("[address]") && s.includes("[number]"));
    assert.ok(s.length <= 200);
    assert.equal(r.safeFailureReason(undefined), "Unknown error");
  });
});

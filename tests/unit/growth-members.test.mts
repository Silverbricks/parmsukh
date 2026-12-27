// Growth Centre phase 4: members (premium library access) and the expiry reminder.
import { describe, test } from "node:test";
import assert from "node:assert/strict";

const m = await import("../../src/lib/member-rules.ts");
const now = new Date("2026-12-26T10:00:00Z");
const day = 864e5;
const g = (o: Partial<{ startsAt: Date; expiresAt: Date | null; revokedAt: Date | null; reminderSentAt: Date | null }>) =>
  ({ startsAt: new Date(now.getTime() - 100 * day), expiresAt: null, revokedAt: null, reminderSentAt: null, ...o });

describe("members", () => {
  test("states", () => {
    assert.equal(m.accessState(g({}), now), "active");
    assert.equal(m.accessState(g({ expiresAt: new Date(now.getTime() + 40 * day) }), now), "active");
    assert.equal(m.accessState(g({ expiresAt: new Date(now.getTime() + 10 * day) }), now), "expiring");
    assert.equal(m.accessState(g({ expiresAt: new Date(now.getTime() - 1) }), now), "expired");
    assert.equal(m.accessState(g({ revokedAt: now, expiresAt: new Date(now.getTime() + 10 * day) }), now), "revoked");
    assert.equal(m.accessState(g({ startsAt: new Date(now.getTime() + day) }), now), "scheduled");
  });
  test("one reminder, only within 14 days of the end, never for revoked, ended or open-ended access", () => {
    assert.equal(m.reminderDue(g({ expiresAt: new Date(now.getTime() + 13 * day) }), now), true);
    assert.equal(m.reminderDue(g({ expiresAt: new Date(now.getTime() + 15 * day) }), now), false);
    assert.equal(m.reminderDue(g({ expiresAt: new Date(now.getTime() + 13 * day), reminderSentAt: now }), now), false);
    assert.equal(m.reminderDue(g({ expiresAt: new Date(now.getTime() + 13 * day), revokedAt: now }), now), false);
    assert.equal(m.reminderDue(g({ expiresAt: new Date(now.getTime() - day) }), now), false);
    assert.equal(m.reminderDue(g({}), now), false);
  });
  test("days left and filters", () => {
    assert.equal(m.daysLeft(new Date(now.getTime() + 1.2 * day), now), 2);
    assert.equal(m.daysLeft(new Date(now.getTime() - day), now), 0);
    assert.equal(m.daysLeft(null, now), null);
    assert.equal(m.matchesFilter("expiring", "active"), true);
    assert.equal(m.matchesFilter("expired", "active"), false);
    assert.equal(m.matchesFilter("revoked", "all"), true);
    assert.equal(m.matchesFilter("expiring", "expiring"), true);
  });
});

test("private topics: sexual and men's health only (no share links, newsletter box or visit counting there)", async () => {
  const ks = await import("../../src/lib/knowledge-systems.ts");
  assert.equal(ks.isPrivateSystem("SEXUAL_HEALTH"), true);
  assert.equal(ks.isPrivateSystem("MENS_HEALTH"), true);
  for (const s of ["BLOG", "LIFESTYLE", "HOMOEOPATHY", "NATURAL_WELLNESS", ""]) assert.equal(ks.isPrivateSystem(s), false);
});

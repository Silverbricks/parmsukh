// Addendum AD phase 4 (announcements, owner decision AD04, 23 Dec 2026): states shown by date, allowed actions, the
// approver's permission for health announcements, audience matching and translations that show only once approved.
import { describe, test } from "node:test";
import assert from "node:assert/strict";

const r = await import("../../src/lib/announcement-rules.ts");
const { can } = await import("../../src/lib/rbac.ts");
const NOW = new Date("2026-12-23T10:00:00Z");
const h = (n: number) => new Date(NOW.getTime() + n * 3600_000);
const base = { texts: { en: { heading: "TEST heading", body: "TEST body" } }, audience: { level: "MEMBERS" }, device: "BOTH", frequency: "ALWAYS", startsAt: null, endsAt: null, href: "", inApp: false };

describe("AD P4 announcements", () => {
  test("an approved announcement is Scheduled, Live or Expired by its dates", () => {
    assert.equal(r.shownStatus({ status: "APPROVED", startsAt: h(1), endsAt: h(5) }, NOW), "SCHEDULED");
    assert.equal(r.shownStatus({ status: "APPROVED", startsAt: h(-1), endsAt: h(5) }, NOW), "LIVE");
    assert.equal(r.shownStatus({ status: "APPROVED", startsAt: null, endsAt: null }, NOW), "LIVE");
    assert.equal(r.shownStatus({ status: "APPROVED", startsAt: h(-5), endsAt: h(-1) }, NOW), "EXPIRED");
    assert.equal(r.shownStatus({ status: "WITHDRAWN", startsAt: null, endsAt: null }, NOW), "WITHDRAWN");
    assert.equal(r.shownStatus({ status: "IN_REVIEW", startsAt: h(-1), endsAt: null }, NOW), "IN_REVIEW");
  });

  test("actions by state; health needs the clinical sign-off", () => {
    assert.ok(r.canDo("submit", "DRAFT") && !r.canDo("submit", "IN_REVIEW"));
    assert.ok(r.canDo("approve", "IN_REVIEW") && !r.canDo("approve", "DRAFT") && !r.canDo("approve", "APPROVED"));
    assert.ok(r.canDo("withdraw", "APPROVED") && !r.canDo("withdraw", "WITHDRAWN") && !r.canDo("edit", "WITHDRAWN"));
    assert.equal(r.approvePermission(true), "content:review");
    assert.equal(r.approvePermission(false), "announcements:manage");
  });

  test("who may write and approve announcements (AD roles table: Content Administrators gain announcements)", () => {
    for (const role of ["SUPER_ADMIN", "PLATFORM_ADMIN", "CONTENT_ADMIN"] as const) assert.ok(can(role, "announcements:manage"), role);
    for (const role of ["CONTENT_WRITER", "MARKETING_MANAGER", "CUSTOMER_SUPPORT", "DOCTOR_ADMIN", "DOCTOR", "PATIENT"] as const) assert.ok(!can(role, "announcements:manage"), role);
    // Content Administrators gain announcements only, not the notification rules.
    assert.ok(!can("CONTENT_ADMIN", "notifications:manage"));
    // Health announcements: only the clinical sign-off, which Platform and Content Administrators do not hold.
    assert.ok(can("CONTENT_REVIEWER", "content:review") && !can("PLATFORM_ADMIN", "content:review") && !can("CONTENT_ADMIN", "content:review"));
  });

  test("checks before saving", () => {
    assert.deepEqual(r.announcementProblems(base), []);
    assert.deepEqual(r.announcementProblems({ ...base, texts: {} }), ["heading"]);
    assert.deepEqual(r.announcementProblems({ ...base, audience: { level: "GROUP" } }), ["groupEmpty"]);
    assert.deepEqual(r.announcementProblems({ ...base, audience: { level: "EVERYONE" }, inApp: true }), ["inAppEveryone"]);
    assert.deepEqual(r.announcementProblems({ ...base, startsAt: h(2), endsAt: h(1) }), ["dates"]);
    assert.deepEqual(r.announcementProblems({ ...base, href: null }), ["href"]);
    assert.deepEqual(r.announcementProblems({ ...base, audience: { level: "GROUP", country: "india", role: "STAFF" } }), ["country", "role"]);
  });

  test("audience: members are patients; a group matches every rule it sets", () => {
    const asha = { role: "PATIENT", locale: "hi", country: "IN", premium: true };
    const ben = { role: "PATIENT", locale: "en", country: "AU", premium: false };
    const doc = { role: "DOCTOR", locale: "en", country: "IN", premium: false };
    assert.ok(r.inAudience({ level: "MEMBERS" }, asha) && !r.inAudience({ level: "MEMBERS" }, doc));
    assert.ok(r.inAudience({ level: "GROUP", language: "hi", premium: true }, asha));
    assert.ok(!r.inAudience({ level: "GROUP", language: "hi" }, ben));
    assert.ok(!r.inAudience({ level: "GROUP", premium: true }, ben));
    assert.ok(r.inAudience({ level: "GROUP", country: "AU" }, ben) && !r.inAudience({ level: "GROUP", country: "AU" }, asha));
    assert.ok(r.inAudience({ level: "GROUP", role: "DOCTOR" }, doc) && !r.inAudience({ level: "GROUP", country: "IN" }, doc));
    assert.ok(!r.inAudience({ level: "SOMETHING" }, asha));
  });

  test("translations show only once approved; English otherwise", () => {
    const texts = { en: { heading: "Hello", body: "B" }, hi: { heading: "नमस्ते", body: "ब", approved: false }, pa: { heading: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ", body: "ਬ", approved: true } };
    assert.deepEqual(r.textFor(texts, "hi"), { heading: "Hello", body: "B", lang: "en" });
    assert.deepEqual(r.textFor(texts, "pa"), { heading: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ", body: "ਬ", lang: "pa" });
    assert.equal(r.textFor({}, "en"), null);
    assert.deepEqual(r.parseTexts("not json"), {});
    assert.deepEqual(r.parseTexts(JSON.stringify({ hi: { heading: "x", approved: "yes" } })), { hi: { heading: "x", body: "", approved: false } });
  });
});

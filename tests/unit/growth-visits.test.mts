// Growth Centre phase 6: first-party visit counts. Which addresses are counted, privacy signals, and the daily series.
import { test } from "node:test";
import assert from "node:assert/strict";

const v = await import("../../src/lib/visit-rules.ts");

test("public pages are counted without query, fragment, trailing slash or case differences", () => {
  assert.equal(v.countablePath("/"), "/");
  assert.equal(v.countablePath("/blogs/sleep-better?utm_source=x#top"), "/blogs/sleep-better");
  assert.equal(v.countablePath("/Wellness/Sleep/"), "/wellness/sleep");
  assert.equal(v.countablePath("/practitioners"), "/practitioners");
  assert.equal(v.countablePath("/health-library/digestive-health"), "/health-library/digestive-health");
});

test("private pages are never counted: sexual and men's health, private help, member, sign-in, checkout and staff areas", () => {
  for (const p of ["/sexual-health", "/sexual-health/private-help", "/sexual-health/mens-health/x", "/mens-health/ed", "/health-library/mens-health",
    "/health-library/sexual-reproductive-health", "/account", "/account/records", "/admin/members", "/superadmin", "/practitioner/patients",
    "/login", "/register", "/staff-login", "/verify-email", "/checkout", "/cart", "/orders/1", "/appointments", "/ask-parmsukh", "/search", "/api/visit"]) {
    assert.equal(v.countablePath(p), null, p);
  }
  // A prefix only matches whole path segments.
  assert.equal(v.countablePath("/accounting-tips"), "/accounting-tips");
});

test("made-up or unsafe addresses are refused", () => {
  for (const p of ["", "blogs", "https://evil.example/", "//evil.example", "/a/../admin", "/a/./b", "/<script>", "/a b", `/${"a".repeat(200)}`, "/%2e%2e/admin"]) {
    assert.equal(v.countablePath(p), null, p);
  }
});

test("Do Not Track and Global Privacy Control turn counting off", () => {
  assert.equal(v.optedOut({ dnt: "1" }), true);
  assert.equal(v.optedOut({ gpc: "1" }), true);
  assert.equal(v.optedOut({ gpc: true }), true);
  assert.equal(v.optedOut({ dnt: "0", gpc: null }), false);
  assert.equal(v.optedOut({}), false);
});

test("daily series: every day of the range, zero-filled, oldest first", () => {
  const now = new Date("2026-12-26T10:00:00Z");
  const s = v.dailySeries([{ day: "2026-12-26", count: 4 }, { day: "2026-12-24", count: 2 }, { day: "2026-12-24", count: 1 }, { day: "2026-12-01", count: 9 }], 3, now);
  assert.deepEqual(s, [{ day: "2026-12-24", count: 3 }, { day: "2026-12-25", count: 0 }, { day: "2026-12-26", count: 4 }]);
  assert.equal(v.rangeStart(7, now), "2026-12-20");
  assert.equal(v.visitDay(now), "2026-12-26");
});

// Master CMS V2 phase 2: the module registry and the Feature Control Centre rules (lib/modules.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_STATE, MODULES, effectiveStatus, gate, moduleByKey, moduleForPath, parseState, switchable, type FeatureState } from "../../src/lib/modules.ts";
import { PUBLIC_FIXED_PATHS } from "../../src/lib/public-pages.ts";
import { can, LOCKED_PERMISSIONS, permissionsOf } from "../../src/lib/rbac.ts";

const st = (x: Partial<FeatureState>): FeatureState => ({ ...DEFAULT_STATE, ...x });
const mod = (k: string) => moduleByKey(k)!;

test("every fixed public page belongs to a registered module, so nothing is missed by the inventory", () => {
  assert.deepEqual(PUBLIC_FIXED_PATHS.filter((p) => !moduleForPath(p)), []);
});

test("module keys are unique", () => {
  assert.equal(new Set(MODULES.map((m) => m.key)).size, MODULES.length);
});

test("an address belongs to the module with the longest matching prefix, on whole path segments", () => {
  assert.equal(moduleForPath("/")?.key, "home");
  assert.equal(moduleForPath("/knowledge/homoeopathy/faq")?.key, "homoeopathy");
  assert.equal(moduleForPath("/knowledge/articles")?.key, "knowledge");
  assert.equal(moduleForPath("/appointments/physiotherapy")?.key, "physiotherapy");
  assert.equal(moduleForPath("/appointments/book")?.key, "booking");
  assert.equal(moduleForPath("/practitioners/dr-test")?.key, "find-care");
  assert.equal(moduleForPath("/practitioner/patients")?.key, "practitioner-portal");
  assert.equal(moduleForPath("/sexual-health/mens-health/balanitis")?.key, "sexual-health");
  assert.equal(moduleForPath("/shopping"), null);
  assert.equal(moduleForPath("/admin/cms"), null);
});

test("core, credential-only and not-yet-built modules cannot be switched, and are always Active", () => {
  for (const k of ["home", "accounts", "legal", "about", "search", "practitioner-portal", "online-payments", "sms", "ai-assistant"]) {
    assert.equal(switchable(mod(k)), false, k);
    assert.equal(gate(mod(k), st({ status: "INACTIVE" }), "GUEST"), null, k);
  }
  assert.equal(switchable(mod("anatomy")), true);
  // Reinstated as managed pages (owner answer 22 Dec 2026, Addendum AD phase 6): now real addresses that can be switched.
  for (const k of ["spiritual-protection", "emergency-services"]) assert.equal(switchable(mod(k)), true, k);
  assert.equal(moduleForPath("/emergency-information")?.key, "emergency-services");
  assert.equal(moduleForPath("/emergency-services"), null, "the removed directory stays removed");
});

test("statuses: only Active modules open for visitors; staff always see the page", () => {
  const a = mod("anatomy");
  assert.equal(gate(a, st({}), "GUEST"), null);
  for (const s of ["INACTIVE", "COMING_SOON", "MAINTENANCE", "UNAVAILABLE", "ARCHIVED"] as const) {
    assert.deepEqual(gate(a, st({ status: s }), "GUEST"), { status: s });
    assert.deepEqual(gate(a, st({ status: s }), "MEMBER"), { status: s });
    assert.equal(gate(a, st({ status: s }), "STAFF"), null);
  }
});

test("audience: members-only asks guests to sign in; staff-only hides the module from everyone else", () => {
  const a = mod("blog");
  assert.deepEqual(gate(a, st({ audience: "MEMBERS" }), "GUEST"), { status: "MEMBERS_ONLY" });
  assert.equal(gate(a, st({ audience: "MEMBERS" }), "MEMBER"), null);
  assert.deepEqual(gate(a, st({ audience: "STAFF" }), "MEMBER"), { status: "STAFF_ONLY" });
  assert.equal(gate(a, st({ audience: "STAFF" }), "STAFF"), null);
});

test("Coming soon becomes Active by itself at its launch time", () => {
  const a = mod("anatomy"), at = "2027-01-10T04:30:00.000Z", t = Date.parse(at);
  assert.equal(effectiveStatus(a, st({ status: "COMING_SOON", launchAt: at }), t - 1), "COMING_SOON");
  assert.equal(effectiveStatus(a, st({ status: "COMING_SOON", launchAt: at }), t), "ACTIVE");
  assert.equal(effectiveStatus(a, st({ status: "COMING_SOON", launchAt: null }), t + 1e9), "COMING_SOON");
  assert.equal(effectiveStatus(a, st({ status: "MAINTENANCE", launchAt: at }), t + 1), "MAINTENANCE");
});

test("saved states are read defensively: unknown values fall back to the safe default", () => {
  assert.deepEqual(parseState(null), DEFAULT_STATE);
  assert.deepEqual(parseState("not json"), DEFAULT_STATE);
  const p = parseState(JSON.stringify({ status: "HACKED", audience: "ROOT", launchAt: "never", announcement: 5, feedback: "yes" }));
  assert.equal(p.status, "ACTIVE");
  assert.equal(p.audience, "PUBLIC");
  assert.equal(p.launchAt, null);
  assert.equal(p.announcement, "");
  assert.equal(p.feedback, false);
  assert.equal(parseState(JSON.stringify({ announcement: "x".repeat(900) })).announcement.length, 500);
});

test("only the Super Admin may switch features, and no role can be given that permission in the roles editor", () => {
  assert.ok(LOCKED_PERMISSIONS.includes("features:manage"));
  assert.ok(can("SUPER_ADMIN", "features:manage"));
  for (const r of ["PLATFORM_ADMIN", "CONTENT_ADMIN", "DOCTOR_ADMIN", "SEO_MANAGER", "CONTENT_REVIEWER"] as const) assert.equal(permissionsOf(r).includes("features:manage"), false, r);
});

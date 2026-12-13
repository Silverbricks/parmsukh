// Central administration roles (master command phase 9): least privilege, enforced by the same permission table the
// server checks. Platform Admin runs the platform without patient or clinical access; the Verification Team only
// verifies practitioners.
import { test } from "node:test";
import assert from "node:assert/strict";
const { ROLE_PERMISSIONS, ROLE_LABELS, can, canManageRole } = await import("../../src/lib/rbac.ts");
const { ADMIN_PORTAL_ROLES, SESSION_HOURS } = await import("../../src/lib/session.ts");

const SENSITIVE = ["patients:read", "patients:create", "patients:manage", "private:manage", "private:identity", "audit:view", "doctors:manage", "content:review", "orders:manage", "appointments:manage"] as const;

test("Platform Admin manages platform settings but never patients, clinical records, private enquiries or audit logs", () => {
  for (const p of ["countries:manage", "languages:manage", "urls:manage", "notifications:manage", "translations:edit", "products:manage", "staff:manage"] as const) assert.ok(can("PLATFORM_ADMIN", p), p);
  for (const p of SENSITIVE) assert.equal(can("PLATFORM_ADMIN", p), false, p);
});

test("Verification Team only verifies practitioners", () => {
  assert.deepEqual([...ROLE_PERMISSIONS.VERIFICATION_TEAM].sort(), ["admin:access", "practitioners:verify"]);
  assert.ok(can("SUPER_ADMIN", "practitioners:verify") && can("DOCTOR_ADMIN", "practitioners:verify"));
  for (const r of ["RECEPTIONIST", "CONTENT_REVIEWER", "PLATFORM_ADMIN", "DOCTOR", "PATIENT"] as const) assert.equal(can(r, "practitioners:verify"), false, r);
});

test("new roles are staff roles with labels and session limits; who may create them", () => {
  for (const r of ["PLATFORM_ADMIN", "VERIFICATION_TEAM"] as const) {
    assert.ok(ADMIN_PORTAL_ROLES.includes(r) && ROLE_LABELS[r] && SESSION_HOURS[r] > 0 && SESSION_HOURS[r] <= 10, r);
    assert.ok(canManageRole("SUPER_ADMIN", r), r);
  }
  assert.ok(canManageRole("DOCTOR_ADMIN", "VERIFICATION_TEAM"), "a Clinic Admin already verifies practitioners");
  assert.equal(canManageRole("DOCTOR_ADMIN", "PLATFORM_ADMIN"), false, "Clinic Admin lacks language, URL and announcement rights");
  assert.equal(canManageRole("PLATFORM_ADMIN", "VERIFICATION_TEAM"), false, "no practitioner access to hand out");
  assert.equal(canManageRole("PLATFORM_ADMIN", "RECEPTIONIST"), false, "no patient access to hand out");
  assert.equal(canManageRole("PLATFORM_ADMIN", "STORE_MANAGER"), true);
  assert.equal(canManageRole("PLATFORM_ADMIN", "SUPER_ADMIN"), false);
});

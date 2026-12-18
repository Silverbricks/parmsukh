// Roles editor (owner decision 18 Dec 2026: "some permissions fixed, some editable per role, able to add more or fewer
// roles"). The rules that turn saved roles into effective permissions, tested without a database.
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
const rbac = await import("../../src/lib/rbac.ts");
const { ALL_PERMISSIONS, EDITABLE_PERMISSIONS, LOCKED_PERMISSIONS, LOCKED_ROLES, ROLE_PERMISSIONS, ROLE_LABELS, buildRoleState, setRoleRows, can, canManageRole, assignableRoles, isAssignableRole, isBuiltInRole, permissionsOf, roleLabel } = rbac;
const { isAdminPortalRole, isCustomRole, sessionHours } = await import("../../src/lib/session.ts");
const { GROUPED } = await import("../../src/app/admin/roles/permission-list.tsx");

const row = (key: string, permissions: string[], extra: Partial<{ label: string; builtIn: boolean; retired: boolean }> = {}) =>
  ({ key, label: extra.label ?? "", builtIn: extra.builtIn ?? false, retired: extra.retired ?? false, permissions: JSON.stringify(permissions) });

afterEach(() => setRoleRows([]));

test("patient data, privacy, clinical approval, audit and staff control are locked", () => {
  for (const p of ["patients:read", "patients:create", "patients:manage", "private:manage", "private:identity", "privacy:cases", "privacy:incidents", "stories:source", "stories:privacy", "stories:clinical", "content:review", "audit:view", "audit:export", "staff:manage", "roles:manage", "countries:manage", "clinic:manage", "doctor:panel", "patient:portal"] as const)
    assert.ok(LOCKED_PERMISSIONS.includes(p), p);
  assert.deepEqual([...LOCKED_ROLES].sort(), ["DOCTOR", "PATIENT", "SUPER_ADMIN"]);
  // Nothing is both locked and editable, and together they are every permission.
  assert.equal(EDITABLE_PERMISSIONS.filter((p) => LOCKED_PERMISSIONS.includes(p)).length, 0);
  assert.deepEqual([...EDITABLE_PERMISSIONS, ...LOCKED_PERMISSIONS].sort(), [...ALL_PERMISSIONS].sort());
});

test("every permission is shown in exactly one group of the editor", () => {
  assert.deepEqual([...GROUPED].sort(), [...ALL_PERMISSIONS].sort());
  assert.equal(new Set(GROUPED).size, GROUPED.length);
  // Every permission any built-in role holds is a known permission.
  for (const p of Object.values(ROLE_PERMISSIONS).flat()) assert.ok(ALL_PERMISSIONS.includes(p), p);
});

test("with nothing saved, every role has exactly its built-in permissions", () => {
  for (const [r, perms] of Object.entries(ROLE_PERMISSIONS)) assert.deepEqual(permissionsOf(r), perms, r);
});

test("a custom role gets only editable permissions plus admin access, never a locked one", () => {
  setRoleRows([row("CUSTOM_EVENTS", ["site:manage", "patients:read", "content:review", "roles:manage", "nonsense:perm", 42 as never])]);
  assert.deepEqual([...permissionsOf("CUSTOM_EVENTS")].sort(), ["admin:access", "site:manage"]);
  assert.equal(can("CUSTOM_EVENTS", "patients:read"), false);
  assert.equal(can("CUSTOM_EVENTS", "content:review"), false);
  assert.ok(isAdminPortalRole("CUSTOM_EVENTS") && sessionHours("CUSTOM_EVENTS") === 8);
});

test("editing a built-in role changes its editable permissions but keeps its locked ones", () => {
  // Privacy Officer holds locked privacy permissions; saving a list without them cannot remove them.
  const lockedHeld = ROLE_PERMISSIONS.PRIVACY_OFFICER.filter((p) => LOCKED_PERMISSIONS.includes(p));
  assert.ok(lockedHeld.length > 0);
  setRoleRows([row("PRIVACY_OFFICER", ["reports:view"], { builtIn: true })]);
  const now = permissionsOf("PRIVACY_OFFICER");
  for (const p of lockedHeld) assert.ok(now.includes(p), p);
  assert.ok(now.includes("reports:view"));
  // A removed editable permission is gone: Store Manager without products:manage.
  setRoleRows([row("STORE_MANAGER", [], { builtIn: true })]);
  assert.equal(can("STORE_MANAGER", "products:manage"), false);
  assert.ok(can("STORE_MANAGER", "admin:access"));
});

test("the Super Admin, Practitioner and Patient roles ignore saved rows", () => {
  setRoleRows([row("SUPER_ADMIN", [], { builtIn: true }), row("DOCTOR", ["marketing:manage"], { builtIn: true }), row("PATIENT", ["admin:access", "site:manage"], { builtIn: true })]);
  assert.deepEqual(permissionsOf("SUPER_ADMIN"), ROLE_PERMISSIONS.SUPER_ADMIN);
  assert.deepEqual(permissionsOf("DOCTOR"), ROLE_PERMISSIONS.DOCTOR);
  assert.deepEqual(permissionsOf("PATIENT"), ROLE_PERMISSIONS.PATIENT);
});

test("keys that are neither built-in nor CUSTOM_ are ignored, including inherited object names", () => {
  setRoleRows([row("HACKER", ["site:manage"]), row("constructor", ["site:manage"]), row("CUSTOM_x", ["site:manage"]), row("__proto__", ["site:manage"])]);
  for (const k of ["HACKER", "constructor", "CUSTOM_x", "__proto__", "toString"]) {
    assert.deepEqual(permissionsOf(k), [], k);
    assert.equal(isBuiltInRole(k), false, k);
    assert.equal(isAssignableRole(k), false, k);
  }
  assert.ok(isCustomRole("CUSTOM_EVENTS_2") && !isCustomRole("CUSTOM_x") && !isCustomRole("CUSTOM_"));
});

test("a broken permissions value gives the role only admin access", () => {
  setRoleRows([{ key: "CUSTOM_BROKEN", label: "Broken", builtIn: false, retired: false, permissions: "{not json" }]);
  assert.deepEqual(permissionsOf("CUSTOM_BROKEN"), ["admin:access"]);
});

test("retired roles are not offered for accounts; custom roles are, after the built-in ones", () => {
  setRoleRows([row("CUSTOM_EVENTS", ["site:manage"], { label: "Events team" }), row("CUSTOM_OLD", ["site:manage"], { retired: true }), row("RECEPTIONIST", ROLE_PERMISSIONS.RECEPTIONIST, { builtIn: true, retired: true })]);
  const list = assignableRoles();
  assert.ok(list.includes("CUSTOM_EVENTS") && !list.includes("CUSTOM_OLD") && !list.includes("RECEPTIONIST"));
  assert.ok(list.indexOf("CUSTOM_EVENTS") > list.indexOf("SUPER_ADMIN"));
  assert.ok(!list.includes("DOCTOR") && !list.includes("PATIENT"));
  assert.equal(roleLabel("CUSTOM_EVENTS"), "Events team");
});

test("a built-in role saved with its own name keeps the translated name; a new name replaces it", () => {
  setRoleRows([row("SEO_MANAGER", ROLE_PERMISSIONS.SEO_MANAGER, { builtIn: true, label: ROLE_LABELS.SEO_MANAGER })]);
  assert.equal(rbac.roleState().labels.has("SEO_MANAGER"), false);
  const t = { label: (_ns: string, key: string, fb: string) => (key === "SEO_MANAGER" ? "एसईओ प्रबंधक" : fb) };
  assert.equal(rbac.roleName(t, "SEO_MANAGER"), "एसईओ प्रबंधक");
  setRoleRows([row("SEO_MANAGER", ROLE_PERMISSIONS.SEO_MANAGER, { builtIn: true, label: "Search team" })]);
  assert.equal(rbac.roleName(t, "SEO_MANAGER"), "Search team");
});

test("managing accounts in a role needs every permission the role has", () => {
  setRoleRows([row("CUSTOM_EVENTS", ["site:manage", "marketing:manage"])]);
  assert.ok(canManageRole("SUPER_ADMIN", "CUSTOM_EVENTS"));
  // Platform Admin has no marketing permission, so it cannot give someone a role that has one.
  assert.equal(can("PLATFORM_ADMIN", "marketing:manage"), false);
  assert.equal(canManageRole("PLATFORM_ADMIN", "CUSTOM_EVENTS"), false);
  assert.equal(canManageRole("CUSTOM_EVENTS", "SUPER_ADMIN"), false);
  assert.equal(canManageRole("CUSTOM_EVENTS", "PATIENT"), false);
});

test("only the Super Admin manages roles", () => {
  for (const r of Object.keys(ROLE_PERMISSIONS)) assert.equal(can(r as never, "roles:manage"), r === "SUPER_ADMIN", r);
});

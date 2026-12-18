import "server-only";
import { db } from "./db";
import { setRoleRows } from "./rbac";

/**
 * Roles editor (owner decision 18 Dec 2026): the saved roles are read into the process-wide permission table at start-up,
 * after every change, and again when the copy is older than ROLE_REFRESH_MS (default 15 s), so every part of the app
 * enforces the same rules. Removing a permission takes effect on the person's next page or action.
 */
const G = globalThis as unknown as { __parmsukhRolesLoadedAt?: number };
const maxAge = () => { const n = Number(process.env.ROLE_REFRESH_MS ?? "15000"); return Number.isFinite(n) && n >= 0 ? n : 15000; };

export async function loadRoles() {
  const rows = await db.roleDefinition.findMany({ select: { key: true, label: true, builtIn: true, retired: true, permissions: true } });
  setRoleRows(rows);
  G.__parmsukhRolesLoadedAt = Date.now();
  return rows.length;
}

export async function freshRoles() {
  if (Date.now() - (G.__parmsukhRolesLoadedAt ?? 0) > maxAge()) await loadRoles();
}

"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { str } from "@/lib/format";
import { EDITABLE_PERMISSIONS, LOCKED_ROLES, ROLE_LABELS, ROLE_PERMISSIONS, isBuiltInRole, isLockedPermission, permissionsOf, roleLabel, roleState, type Permission } from "@/lib/rbac";
import { isCustomRole, type BuiltInRole } from "@/lib/session";
import { loadRoles } from "@/lib/roles";
import type { FormState } from "./auth";
import { stepUpRefusal } from "@/lib/step-up";
import { getT } from "@/i18n/server";

/**
 * Roles editor (owner decision 18 Dec 2026): "both — some permissions fixed, some editable, able to add more or fewer
 * roles". Super Admin only (roles:manage is locked to that role). Locked permissions can never be submitted here, even by
 * a changed form; the Super Admin, Practitioner and Patient roles are never edited. Every change is audited with what was
 * added and removed, kept in the role's history, and reported by a security alert. Enforcement is live: the next page or
 * action of everyone holding the role uses the new rules.
 */
const m = async (key: string, vars?: Record<string, string | number>) => (await getT())(`roles.msg.${key}`, vars);
const isBuiltIn = isBuiltInRole;
/** Names in use by other roles (any language form of a built-in name is the English one here). */
const labelTaken = (label: string, except?: string) =>
  [...Object.entries(ROLE_LABELS), ...roleState().labels.entries()].some(([k, v]) => k !== except && v.toLowerCase() === label.toLowerCase());

/** The ticked permissions, refused if any is locked or unknown (a changed form). */
function readPermissions(fd: FormData): { perms: Permission[] } | { error: "locked" | "unknown" } {
  const ticked = fd.getAll("perm").map(String);
  if (ticked.some(isLockedPermission)) return { error: "locked" };
  if (ticked.some((p) => !(EDITABLE_PERMISSIONS as string[]).includes(p))) return { error: "unknown" };
  return { perms: [...new Set(ticked as Permission[])] };
}

async function record(s: { uid: string; role: string; name: string }, key: string, action: string, before: Permission[] | null, after: Permission[] | null, extra: Record<string, unknown> = {}) {
  const added = after && before ? after.filter((p) => !before.includes(p)) : [];
  const removed = after && before ? before.filter((p) => !after.includes(p)) : [];
  await db.roleChange.create({ data: { roleKey: key, action, before: before ? JSON.stringify(before) : "", after: after ? JSON.stringify(after) : "", byId: s.uid } });
  await audit(s as never, `ROLE_${action}`, "RoleDefinition", key, { added, removed, ...extra });
  const what = [added.length ? `added ${added.join(", ")}` : "", removed.length ? `removed ${removed.join(", ")}` : ""].filter(Boolean).join("; ");
  await (await import("@/lib/security-alerts")).securityAlert(`role ${action.toLowerCase()}`, `${s.name} ${action.toLowerCase()} the role ${roleLabel(key)} (${key})${what ? `: ${what}` : ""}.`);
  await loadRoles();
  revalidatePath("/admin/roles");
  revalidatePath(`/admin/roles/${key}`);
}

function readText(fd: FormData) {
  return { label: str(fd, "label").replace(/\s+/g, " ").slice(0, 60), description: str(fd, "description").slice(0, 300) };
}

export async function createRole(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("roles:manage");
  { const r = await stepUpRefusal(s); if (r) return r; } // roles and permissions: fresh email code in email sign-in mode
  const { label, description } = readText(fd);
  if (label.length < 3) return { error: await m("label") };
  const p = readPermissions(fd);
  if ("error" in p) return { error: await m(p.error) };
  if (!p.perms.some((x) => x !== "admin:access")) return { error: await m("nonePicked") };
  if (labelTaken(label)) return { error: await m("labelTaken") };
  const base = `CUSTOM_${label.toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 30) || "ROLE"}`;
  let key = base;
  for (let i = 2; await db.roleDefinition.findUnique({ where: { key } }); i++) key = `${base}_${i}`;
  if (!isCustomRole(key)) return { error: await m("label") };
  await db.roleDefinition.create({ data: { key, label, description, builtIn: false, permissions: JSON.stringify(p.perms), updatedById: s.uid } });
  await loadRoles();
  await record(s, key, "CREATED", [], permissionsOf(key));
  redirect(`/admin/roles/${key}`);
}

export async function updateRole(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("roles:manage");
  { const r = await stepUpRefusal(s); if (r) return r; } // roles and permissions: fresh email code in email sign-in mode
  const key = str(fd, "key");
  if (LOCKED_ROLES.includes(key)) return { error: await m("lockedRole") };
  if (!isBuiltIn(key) && !isCustomRole(key)) return { error: await m("notFound") };
  const row = await db.roleDefinition.findUnique({ where: { key } });
  if (!row && !isBuiltIn(key)) return { error: await m("notFound") };
  const { label, description } = readText(fd);
  if (label.length < 3) return { error: await m("label") };
  if (labelTaken(label, key)) return { error: await m("labelTaken") };
  const p = readPermissions(fd);
  if ("error" in p) return { error: await m(p.error) };
  const before = permissionsOf(key);
  const data = { label, description, permissions: JSON.stringify(p.perms), updatedById: s.uid };
  await db.roleDefinition.upsert({ where: { key }, create: { key, builtIn: isBuiltIn(key), ...data }, update: data });
  await loadRoles();
  const after = permissionsOf(key);
  if (before.join() === after.join() && row?.label === label && row?.description === description) return { message: await m("noChanges") };
  await record(s, key, "UPDATED", before, after, { label });
  return { message: await m("saved") };
}

/** Retire (no longer offered for accounts) or restore a role. Retiring needs nobody active in it. */
export async function retireRole(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("roles:manage");
  { const r = await stepUpRefusal(s); if (r) return r; } // roles and permissions: fresh email code in email sign-in mode
  const key = str(fd, "key");
  const restore = str(fd, "op") === "restore";
  if (LOCKED_ROLES.includes(key)) return { error: await m("lockedRole") };
  if (!isBuiltIn(key) && !isCustomRole(key)) return { error: await m("notFound") };
  if (!restore && (await db.user.count({ where: { role: key, active: true } }))) return { error: await m("hasMembers") };
  const row = await db.roleDefinition.findUnique({ where: { key } });
  if (!row && !isBuiltIn(key)) return { error: await m("notFound") };
  const builtInPerms = isBuiltIn(key) ? ROLE_PERMISSIONS[key as BuiltInRole].filter((p) => !isLockedPermission(p)) : [];
  await db.roleDefinition.upsert({
    where: { key },
    create: { key, builtIn: true, label: roleLabel(key), permissions: JSON.stringify(builtInPerms), retired: !restore, updatedById: s.uid },
    update: { retired: !restore, updatedById: s.uid },
  });
  // Open invitations to a retired role are withdrawn: nobody can join it.
  if (!restore) await db.accountInvite.updateMany({ where: { kind: "STAFF", role: key, acceptedAt: null, revokedAt: null }, data: { revokedAt: new Date(), revokedById: s.uid } });
  const perms = permissionsOf(key);
  await record(s, key, restore ? "RESTORED" : "RETIRED", perms, perms);
  return { message: await m(restore ? "restored" : "retired") };
}

/** Deletes a custom role that nobody holds (active or not) and nobody is invited to. Built-in roles are retired instead. */
export async function deleteRole(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("roles:manage");
  { const r = await stepUpRefusal(s); if (r) return r; } // roles and permissions: fresh email code in email sign-in mode
  const key = str(fd, "key");
  if (!isCustomRole(key)) return { error: await m("builtInDelete") };
  if (fd.get("confirm") !== "on") return { error: await m("confirm") };
  if (await db.user.count({ where: { role: key } })) return { error: await m("hasAccounts") };
  if (await db.accountInvite.count({ where: { kind: "STAFF", role: key, acceptedAt: null, revokedAt: null } })) return { error: await m("hasInvites") };
  const before = permissionsOf(key);
  const r = await db.roleDefinition.deleteMany({ where: { key, builtIn: false } });
  if (r.count !== 1) return { error: await m("notFound") };
  await record(s, key, "DELETED", before, null);
  redirect("/admin/roles");
}

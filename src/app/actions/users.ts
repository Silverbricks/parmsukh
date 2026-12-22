"use server";
import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canManageRole, isAssignableRole } from "@/lib/rbac";
import { str } from "@/lib/format";
import { normaliseEmail } from "@/lib/otp";
import { INVITED_PASSWORD, parseInviteLines } from "@/lib/comm-rules";
import type { Role } from "@/lib/session";
import type { FormState } from "./auth";
import { stepUpRefusal } from "@/lib/step-up";
import { getT } from "@/i18n/server";

/**
 * User management (P2, 18 Dec 2026): invitations for staff-registered patients to activate their online account, staff
 * invitations (single and bulk), resend, revoke, and editing a staff member's name or role. Every step is audited; no
 * password or invitation link is ever shown to staff.
 */
const m = async (key: string, vars?: Record<string, string | number>) => (await getT())(`users.msg.${key}`, vars);

// Staff roles come from the roles editor: see assignableRoles in rbac.
const MAX_BULK = 100;

/** Why this patient cannot be invited now, or null. */
async function patientInviteProblem(p: { userId: string | null; email: string | null; mobile: string; identityCheckedAt: Date | null }) {
  if (p.userId) return "hasAccount";
  if (!p.email) return "noEmail";
  if (!p.identityCheckedAt) return "identityFirst";
  if (await db.user.findUnique({ where: { email: p.email }, select: { id: true } })) return "emailUsed";
  if (await db.user.findUnique({ where: { mobile: p.mobile }, select: { id: true } })) return "mobileUsed";
  return null;
}

type Actor = { uid: string; role: Role; name: string };
async function invitePatientRecord(patientId: string, s: Actor, batchId?: string) {
  const p = await db.patient.findUnique({ where: { id: patientId } });
  if (!p) return { problem: "notFound" };
  const problem = await patientInviteProblem(p);
  if (problem) return { problem };
  const { issueInvite } = await import("@/lib/invitations");
  const r = await issueInvite({ kind: "PATIENT", patientId: p.id, email: p.email!, name: p.firstName, locale: p.language, createdById: s.uid, batchId });
  await audit(s, "PATIENT_INVITED", "Patient", p.id, { inviteId: r.inviteId, sent: r.ok, batch: !!batchId });
  return { ok: r.ok, error: r.error };
}

export async function invitePatient(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("patients:create");
  const r = await invitePatientRecord(str(fd, "id"), s);
  revalidatePath(`/admin/patients/${str(fd, "id")}/account`);
  if (r.problem) return { error: await m(`invite.${r.problem}`) };
  return r.ok ? { message: await m("invite.sent") } : { error: await m("invite.notSent", { error: r.error ?? "" }) };
}

export async function bulkInvitePatients(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("patients:create");
  const ids = [...new Set(fd.getAll("ids").map(String))];
  if (!ids.length) return { error: await m("bulk.none") };
  if (ids.length > MAX_BULK) return { error: await m("bulk.tooMany", { max: MAX_BULK }) };
  const batchId = randomUUID();
  let sent = 0, failed = 0, skipped = 0;
  for (const id of ids) {
    const r = await invitePatientRecord(id, s, batchId);
    if (r.problem) skipped++; else if (r.ok) sent++; else failed++;
  }
  await audit(s, "PATIENT_BULK_INVITE", "AccountInvite", batchId, { sent, failed, skipped });
  revalidatePath("/admin/patients");
  return { message: await m("bulk.done", { sent, failed, skipped }) };
}

/** Resend: a fresh link (the old one stops working). Revoke: the open link stops working. */
export async function inviteAction(_: FormState, fd: FormData): Promise<FormState> {
  const op = str(fd, "op");
  const inv = await db.accountInvite.findUnique({ where: { id: str(fd, "inviteId") } });
  if (!inv) return { error: await m("notFound") };
  const s = await requirePermission(inv.kind === "PATIENT" ? "patients:create" : "staff:manage");
  if (inv.kind === "STAFF" && !canManageRole(s.role, inv.role as Role)) return { error: await m("notAllowed") };
  const { issueInvite, revokeInvite } = await import("@/lib/invitations");
  const back = inv.kind === "PATIENT" ? `/admin/patients/${inv.patientId}/account` : "/admin/staff";
  if (op === "revoke") {
    if (!(await revokeInvite(inv.id, s.uid))) return { error: await m("notOpen") };
    // A staff account that never accepted stays switched off (it can be invited again or left).
    await audit(s, "INVITE_REVOKED", "AccountInvite", inv.id, { kind: inv.kind });
    revalidatePath(back);
    return { message: await m("revoked") };
  }
  if (op === "resend") {
    if (inv.acceptedAt) return { error: await m("accepted") };
    if (inv.kind === "PATIENT") {
      const r = await invitePatientRecord(inv.patientId!, s);
      revalidatePath(back);
      if (r.problem) return { error: await m(`invite.${r.problem}`) };
      return r.ok ? { message: await m("invite.sent") } : { error: await m("invite.notSent", { error: r.error ?? "" }) };
    }
    const u = inv.userId ? await db.user.findUnique({ where: { id: inv.userId } }) : null;
    if (!u || u.passwordHash !== INVITED_PASSWORD || u.active) return { error: await m("accepted") };
    const r = await issueInvite({ kind: "STAFF", userId: u.id, email: u.email!, role: u.role, name: u.name, locale: u.locale, createdById: s.uid });
    await audit(s, "STAFF_INVITE_RESENT", "User", u.id, { sent: r.ok });
    revalidatePath(back);
    return r.ok ? { message: await m("invite.sent") } : { error: await m("invite.notSent", { error: r.error ?? "" }) };
  }
  return { error: await m("notAllowed") };
}

async function inviteStaffPerson(s: Actor, name: string, email: string, role: Role, batchId?: string) {
  if (await db.user.findUnique({ where: { email }, select: { id: true } })) return { problem: "emailInUse" };
  const u = await db.user.create({ data: { role, name, email, passwordHash: INVITED_PASSWORD, active: false } });
  const { issueInvite } = await import("@/lib/invitations");
  const r = await issueInvite({ kind: "STAFF", userId: u.id, email, role, name, createdById: s.uid, batchId });
  await audit(s, "STAFF_INVITED", "User", u.id, { role, sent: r.ok, batch: !!batchId });
  return { ok: r.ok, error: r.error };
}

function readRole(s: { role: Role }, v: string) {
  const role = v as Role;
  if (!isAssignableRole(role)) return { problem: "chooseRole" };
  if (!canManageRole(s.role, role)) return { problem: role === "SUPER_ADMIN" ? "superOnly" : "notAllowed" };
  return { role };
}

export async function inviteStaff(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("staff:manage");
  const r = readRole(s, str(fd, "role"));
  if (r.problem) return { error: await m(r.problem) };
  if (r.role === "SUPER_ADMIN") { const x = await stepUpRefusal(s); if (x) return x; }
  const name = str(fd, "name").slice(0, 80), email = normaliseEmail(str(fd, "email"));
  if (!name) return { error: await m("name") };
  if (!email) return { error: await m("email") };
  const out = await inviteStaffPerson(s, name, email, r.role!);
  if (out.problem) return { error: await m(out.problem) };
  await (await import("@/lib/security-alerts")).securityAlert("staff invited", `${s.name} invited ${name} to join as ${r.role}.`);
  revalidatePath("/admin/staff");
  return out.ok ? { message: await m("staffInvited", { name }) } : { error: await m("invite.notSent", { error: out.error ?? "" }) };
}

export async function bulkInviteStaff(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("staff:manage");
  const r = readRole(s, str(fd, "role"));
  if (r.problem) return { error: await m(r.problem) };
  if (r.role === "SUPER_ADMIN") { const x = await stepUpRefusal(s); if (x) return x; }
  const parsed = parseInviteLines(String(fd.get("people") ?? "").slice(0, 20_000), 50);
  if (parsed.tooMany) return { error: await m("bulk.tooMany", { max: 50 }) };
  if (parsed.bad.length) return { error: await m("bulk.badLines", { lines: parsed.bad.join(", ") }) };
  if (!parsed.people.length) return { error: await m("bulk.none") };
  const batchId = randomUUID();
  let sent = 0, failed = 0, skipped = 0;
  for (const p of parsed.people) {
    const email = normaliseEmail(p.email);
    if (!email) { skipped++; continue; }
    const out = await inviteStaffPerson(s, p.name, email, r.role!, batchId);
    if (out.problem) skipped++; else if (out.ok) sent++; else failed++;
  }
  await audit(s, "STAFF_BULK_INVITE", "AccountInvite", batchId, { role: r.role, sent, failed, skipped });
  await (await import("@/lib/security-alerts")).securityAlert("staff invited", `${s.name} invited ${sent + failed} people to join as ${r.role}.`);
  revalidatePath("/admin/staff");
  return { message: await m("bulk.done", { sent, failed, skipped }) };
}

/** Edit a staff member's name or role. A role change signs them out everywhere so the new permissions apply at once. */
export async function updateStaff(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("staff:manage");
  const u = await db.user.findUnique({ where: { id: str(fd, "id") } });
  if (!u || u.role === "PATIENT" || u.role === "DOCTOR") return { error: await m("notFound") };
  if (u.id === s.uid) return { error: await m("notOwn") };
  if (!canManageRole(s.role, u.role as Role)) return { error: await m("notAllowed") };
  const r = readRole(s, str(fd, "role"));
  if (r.problem) return { error: await m(r.problem) };
  const name = str(fd, "name").slice(0, 80);
  if (!name) return { error: await m("name") };
  const roleChanged = r.role !== u.role;
  if (!roleChanged && name === u.name) return { message: await m("noChanges") };
  // Granting or removing Super Admin needs a fresh email code (email sign-in mode).
  if (roleChanged && (u.role === "SUPER_ADMIN" || r.role === "SUPER_ADMIN")) { const x = await stepUpRefusal(s); if (x) return x; }
  await db.user.update({ where: { id: u.id }, data: { name, role: r.role, ...(roleChanged ? { sessionVersion: { increment: 1 } } : {}) } });
  // An invitation still open offers the old role: it is revoked, and the person is invited again with the new one.
  if (roleChanged) await db.accountInvite.updateMany({ where: { userId: u.id, acceptedAt: null, revokedAt: null }, data: { revokedAt: new Date(), revokedById: s.uid } });
  await audit(s, roleChanged ? "STAFF_ROLE_CHANGED" : "STAFF_UPDATED", "User", u.id, roleChanged ? { from: u.role, to: r.role } : undefined);
  if (roleChanged) await (await import("@/lib/security-alerts")).securityAlert("staff role changed", `${s.name} changed the role of ${u.name} from ${u.role} to ${r.role}.`);
  revalidatePath(`/admin/staff/${u.id}`);
  return { message: await m("saved") };
}

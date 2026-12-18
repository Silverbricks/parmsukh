import "server-only";
import { createHash, randomBytes } from "crypto";
import { db } from "./db";
import { appUrl, emailConfigured, emailLang, sendAccountInvite } from "./email";
import { logSent } from "./comms";
import { INVITE_HOURS } from "./comm-rules";

/**
 * Account invitations (P2, 18 Dec 2026), on the same pattern as practitioner invitations: the raw token exists only in the
 * emailed link; the database keeps its SHA-256 hash. Single use (consumed atomically), expiring, and a new invitation
 * revokes the person's older open ones. Opening the page never uses the link (mail scanners open links too).
 */
const hash = (t: string) => createHash("sha256").update(t).digest("hex");
export const looksLikeToken = (t: string) => /^[A-Za-z0-9_-]{43}$/.test(t);
export const invitePath = (kind: "PATIENT" | "STAFF", token: string) => `${kind === "PATIENT" ? "/activate" : "/staff-invite"}/${token}`;

type Issue = { kind: "PATIENT" | "STAFF"; email: string; name: string; locale?: string | null; createdById: string; patientId?: string; userId?: string; role?: string; batchId?: string };

export async function issueInvite(o: Issue) {
  const token = randomBytes(32).toString("base64url");
  const now = new Date();
  const hours = INVITE_HOURS[o.kind];
  const who = o.kind === "PATIENT" ? { patientId: o.patientId! } : { userId: o.userId! };
  const [, row] = await db.$transaction([
    db.accountInvite.updateMany({ where: { kind: o.kind, ...who, revokedAt: null, acceptedAt: null }, data: { revokedAt: now, revokedById: o.createdById } }),
    db.accountInvite.create({ data: { kind: o.kind, ...who, email: o.email, role: o.role ?? null, tokenHash: hash(token), expiresAt: new Date(now.getTime() + hours * 3_600_000), createdById: o.createdById, batchId: o.batchId ?? null } }),
  ]);
  let ok = false, error = "Resend not configured", id: string | null = null;
  if (emailConfigured()) {
    const tr = (await emailLang(o.locale)).t;
    const validFor = hours >= 48 ? tr("practMgmt.validDays", { days: Math.round(hours / 24) }) : tr("practMgmt.validHours", { hours });
    const r = await sendAccountInvite(o.email, o.kind, `${appUrl()}${invitePath(o.kind, token)}`, validFor, o.name, `inv-${row.id}`, o.locale);
    ok = r.ok;
    if (r.ok) id = r.id; else error = r.error;
  }
  await db.accountInvite.update({ where: { id: row.id }, data: { sentAt: ok ? new Date() : null, sendStatus: emailConfigured() ? (ok ? "SENT" : "FAILED") : "NOT_SENT", sendError: ok ? "" : error.slice(0, 200) } });
  await logSent({
    kind: "INVITATION", category: "INVITATION", channel: "EMAIL", subject: o.kind === "PATIENT" ? "PATIENT_INVITATION" : "STAFF_INVITATION", templateKey: o.kind === "PATIENT" ? "patient_invite" : "staff_invite",
    createdById: o.createdById, userId: o.userId ?? null, patientId: o.patientId ?? null, to: o.email, ok, providerMessageId: id, error: ok ? "" : error,
  });
  return { ok, inviteId: row.id, error: ok ? undefined : error };
}

/** The open invitation for a raw token, or why it cannot be used. */
export async function findInvite(token: string, kind: "PATIENT" | "STAFF") {
  if (!looksLikeToken(token)) return { error: "invalid" as const };
  const inv = await db.accountInvite.findUnique({ where: { tokenHash: hash(token) } });
  if (!inv || inv.kind !== kind) return { error: "invalid" as const };
  if (inv.acceptedAt) return { error: "used" as const };
  if (inv.revokedAt) return { error: "revoked" as const };
  if (inv.expiresAt <= new Date()) return { error: "expired" as const };
  return { inv };
}

/** Marks an invitation used, atomically: it works exactly once. */
export async function consumeInvite(id: string) {
  const r = await db.accountInvite.updateMany({ where: { id, acceptedAt: null, revokedAt: null, expiresAt: { gt: new Date() } }, data: { acceptedAt: new Date() } });
  return r.count === 1;
}

export async function revokeInvite(id: string, uid: string) {
  const r = await db.accountInvite.updateMany({ where: { id, acceptedAt: null, revokedAt: null }, data: { revokedAt: new Date(), revokedById: uid } });
  return r.count === 1;
}

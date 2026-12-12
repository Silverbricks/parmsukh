import "server-only";
import { createHash, randomBytes } from "crypto";
import { db } from "./db";
import { appUrl, emailConfigured, sendPractitionerLink } from "./email";
import { getTFor } from "@/i18n/server";
import { daysToExpiry, displayNameFor, EXPIRY_ALERT_DAYS, practitionerNo, RESET_EXPIRY_HOURS } from "./practitioner-rules";
import { notify } from "./notify";

/**
 * Practitioner invitations and reset links (Manage Practitioners SRS §2–3). The raw token exists only in the emailed link
 * (and once on the admin's screen to copy); the database keeps a SHA-256 hash. A new link revokes older open ones.
 */
const hash = (t: string) => createHash("sha256").update(t).digest("hex");
export const looksLikeToken = (t: string) => /^[A-Za-z0-9_-]{43}$/.test(t);
export const inviteUrl = (token: string) => `${appUrl()}/practitioner-invite/${token}`;

export async function issuePractitionerLink(doctorId: string, kind: "INVITE" | "RESET", createdById: string, expiresInHours: number) {
  const d = await db.doctor.findUniqueOrThrow({ where: { id: doctorId }, include: { user: true } });
  if (!d.user.email) throw new Error("practitioner has no login email");
  const token = randomBytes(32).toString("base64url");
  const now = new Date();
  const [, row] = await db.$transaction([
    db.practitionerInvite.updateMany({ where: { doctorId, kind, revokedAt: null, acceptedAt: null }, data: { revokedAt: now } }),
    db.practitionerInvite.create({ data: { doctorId, kind, tokenHash: hash(token), email: d.user.email, expiresAt: new Date(now.getTime() + expiresInHours * 3_600_000), createdById } }),
  ]);
  let sent = false;
  if (emailConfigured()) {
    const tr = await getTFor(d.user.locale);
    const validFor = expiresInHours >= 48 ? tr("practMgmt.validDays", { days: Math.round(expiresInHours / 24) }) : tr("practMgmt.validHours", { hours: expiresInHours });
    const r = await sendPractitionerLink(d.user.email, kind, token, validFor, displayNameFor(d) || d.user.name, `pinv-${row.id}`, d.user.locale);
    sent = r.ok;
  }
  await db.practitionerInvite.update({ where: { id: row.id }, data: { sentAt: sent ? new Date() : null, sendStatus: emailConfigured() ? (sent ? "SENT" : "FAILED") : "NOT_SENT" } });
  await db.notification.create({ data: { userId: d.userId, email: d.user.email, channel: "EMAIL", subject: kind === "INVITE" ? "PRACTITIONER_INVITE" : "PRACTITIONER_RESET", message: "Practitioner link email (link not stored).", status: sent ? "SENT" : emailConfigured() ? "FAILED" : "QUEUED" } });
  return { token, sent, inviteId: row.id };
}

/** The open link for a raw token, or why it cannot be used. */
export async function findPractitionerLink(token: string) {
  if (!looksLikeToken(token)) return { error: "invalid" as const };
  const inv = await db.practitionerInvite.findUnique({ where: { tokenHash: hash(token) }, include: { doctor: { include: { user: true } } } });
  if (!inv) return { error: "invalid" as const };
  if (inv.acceptedAt) return { error: "used" as const };
  if (inv.revokedAt) return { error: "revoked" as const };
  if (inv.expiresAt < new Date()) return { error: "expired" as const };
  if (inv.email !== inv.doctor.user.email) return { error: "invalid" as const }; // the login email changed since it was sent
  return { inv };
}

/** Marks a link used, atomically: it works exactly once. */
export async function consumePractitionerLink(id: string) {
  const r = await db.practitionerInvite.updateMany({ where: { id, acceptedAt: null, revokedAt: null, expiresAt: { gt: new Date() } }, data: { acceptedAt: new Date() } });
  return r.count === 1;
}

/** Gives practitioners created before 2026-12-12 a PAR-PR number, in the order they were created. Safe to run repeatedly. */
export async function backfillPractitionerNumbers() {
  const missing = await db.doctor.findMany({ where: { practitionerNo: null }, orderBy: { createdAt: "asc" }, select: { id: true } });
  for (const d of missing) await db.doctor.update({ where: { id: d.id }, data: { practitionerNo: await nextPractitionerNo() } });
  return missing.length;
}

export async function nextPractitionerNo() {
  const c = await db.counter.upsert({ where: { name: "practitionerNo" }, create: { name: "practitionerNo", value: 1 }, update: { value: { increment: 1 } } });
  return practitionerNo(c.value);
}

/** Registration expiry alerts: one in-app notice to administrators per practitioner when within EXPIRY_ALERT_DAYS (or past). */
export async function registrationExpiryAlerts(today = new Date().toISOString().slice(0, 10)) {
  const due = await db.doctor.findMany({ where: { registrationExpiry: { not: null }, expiryAlertedAt: null, active: true }, select: { id: true, practitionerNo: true, code: true, registrationExpiry: true } });
  let n = 0;
  for (const d of due) {
    const days = daysToExpiry(d.registrationExpiry, today);
    if (days === null || days > EXPIRY_ALERT_DAYS) continue;
    await notify({ channel: "IN_APP", subject: `Practitioner registration ${days < 0 ? "expired" : "expiring"} – ${d.practitionerNo ?? d.code}`, message: `Registration ${days < 0 ? "expired" : "expires"} on ${d.registrationExpiry}. Ask the practitioner for a renewed certificate and verify it. ${appUrl()}/admin/practitioners/${d.id}?tab=qualifications` });
    await db.doctor.update({ where: { id: d.id }, data: { expiryAlertedAt: new Date() } });
    n++;
  }
  return n;
}

export const RESET_HOURS = RESET_EXPIRY_HOURS;

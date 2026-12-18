import "server-only";
import { db } from "./db";
import { appUrl, emailConfigured, emailHash, emailLang, maskEmail, sendEmail } from "./email";
import { centreMessage } from "./email-templates";
import { allowedToSend } from "./notification-rules";
import { newRef } from "./stories";
import { fillVariables, finalStatus } from "./comm-rules";
import type { Role } from "./session";

/**
 * Communication Centre (P3, 18 Dec 2026). Messages are written once and sent to each recipient separately, so nobody
 * sees who else received a group message. The database keeps a masked address and a keyed hash per recipient, never
 * the address list. Sending runs in the background, one recipient at a time, and stops when the message is cancelled.
 */

export type Audience =
  | { type: "USER"; userId: string }
  | { type: "PATIENT"; patientId: string }
  | { type: "STAFF"; role: Role | "ALL" }
  | { type: "PATIENTS_WITH_ACCOUNT" };

export const isAudience = (a: unknown): a is Audience => {
  const x = a as Audience | null;
  return !!x && typeof x === "object" && ["USER", "PATIENT", "STAFF", "PATIENTS_WITH_ACCOUNT"].includes(x.type);
};

type Person = { userId: string | null; patientId: string | null; email: string | null; firstName: string; lastName: string; patientCode: string; locale: string | null };

const splitName = (name: string) => { const [first = "", ...rest] = name.trim().split(/\s+/); return { firstName: first, lastName: rest.join(" ") }; };

/** The people an audience means right now (only active accounts; a patient without an account is reached by their record's email). */
export async function resolveAudience(a: Audience): Promise<Person[]> {
  if (a.type === "USER") {
    const u = await db.user.findUnique({ where: { id: a.userId }, include: { patient: { select: { id: true, firstName: true, lastName: true, patientCode: true } } } });
    if (!u || !u.active) return [];
    return [{ userId: u.id, patientId: u.patient?.id ?? null, email: u.email, ...(u.patient ? { firstName: u.patient.firstName, lastName: u.patient.lastName ?? "" } : splitName(u.name)), patientCode: u.patient?.patientCode ?? "", locale: u.locale }];
  }
  if (a.type === "PATIENT") {
    const p = await db.patient.findUnique({ where: { id: a.patientId }, include: { user: { select: { id: true, email: true, active: true, locale: true } } } });
    if (!p || (p.user && !p.user.active)) return [];
    return [{ userId: p.user?.id ?? null, patientId: p.id, email: p.user?.email ?? p.email, firstName: p.firstName, lastName: p.lastName ?? "", patientCode: p.patientCode, locale: p.user?.locale ?? p.language }];
  }
  if (a.type === "STAFF") {
    const users = await db.user.findMany({ where: { active: true, role: a.role === "ALL" ? { notIn: ["PATIENT", "DOCTOR"] } : a.role }, select: { id: true, email: true, name: true, locale: true } });
    return users.map((u) => ({ userId: u.id, patientId: null, email: u.email, ...splitName(u.name), patientCode: "", locale: u.locale }));
  }
  // Patients with an active, confirmed online account (announcements; optional categories respect their preferences).
  const users = await db.user.findMany({
    where: { role: "PATIENT", active: true, emailVerifiedAt: { not: null } },
    select: { id: true, email: true, name: true, locale: true, patient: { select: { id: true, firstName: true, lastName: true, patientCode: true } } },
  });
  return users.map((u) => ({ userId: u.id, patientId: u.patient?.id ?? null, email: u.email, ...(u.patient ? { firstName: u.patient.firstName, lastName: u.patient.lastName ?? "" } : splitName(u.name)), patientCode: u.patient?.patientCode ?? "", locale: u.locale }));
}

/** A one-off message that was already sent by other code (an invitation): recorded so it shows in the person's history. */
export async function logSent(o: {
  kind: "INVITATION" | "INDIVIDUAL"; category: string; channel: "EMAIL" | "WHATSAPP"; subject: string; templateKey?: string; createdById: string;
  userId?: string | null; patientId?: string | null; to: string; ok: boolean; providerMessageId?: string | null; error?: string;
}) {
  const now = new Date();
  await db.commMessage.create({
    data: {
      ref: newRef("MSG"), kind: o.kind, category: o.category, channel: o.channel, subject: o.subject, templateKey: o.templateKey, createdById: o.createdById,
      status: o.ok ? "SENT" : "FAILED", queuedAt: now, sentAt: o.ok ? now : null,
      recipients: { create: { userId: o.userId ?? null, patientId: o.patientId ?? null, toMasked: maskEmail(o.to), toHash: emailHash(o.to), status: o.ok ? "SENT" : "FAILED", providerMessageId: o.providerMessageId ?? null, error: (o.error ?? "").slice(0, 300), sentAt: o.ok ? now : null } },
    },
  });
}

/**
 * Turns a draft into a queued message: the audience is worked out now and each address added once. Returns how many
 * people will receive it. Sending starts in the background.
 */
export async function queueMessage(id: string) {
  const m = await db.commMessage.findUnique({ where: { id } });
  if (!m || m.status !== "DRAFT") return { error: "notDraft" as const };
  const audience = JSON.parse(m.audience || "null") as unknown;
  if (!isAudience(audience)) return { error: "audience" as const };
  const people = await resolveAudience(audience);
  const seen = new Set<string>();
  const rows: { userId: string | null; patientId: string | null; toMasked: string; toHash: string; status: string; skipReason: string }[] = [];
  for (const p of people) {
    if (!p.email) { rows.push({ userId: p.userId, patientId: p.patientId, toMasked: "—", toHash: `none-${p.userId ?? p.patientId}`, status: "SKIPPED", skipReason: "NO_ADDRESS" }); continue; }
    const h = emailHash(p.email);
    if (seen.has(h)) continue; // the same address twice (a patient record and its account): one message
    seen.add(h);
    rows.push({ userId: p.userId, patientId: p.patientId, toMasked: maskEmail(p.email), toHash: h, status: "QUEUED", skipReason: "" });
  }
  // Optional categories respect each member's notification preferences (account and security messages always go).
  const prefs = await db.notificationPreference.findMany({ where: { userId: { in: rows.map((r) => r.userId).filter((x): x is string => !!x) }, category: m.category } });
  for (const r of rows) {
    if (r.status === "QUEUED" && r.userId && !allowedToSend(m.category, "EMAIL", prefs.filter((p) => p.userId === r.userId))) { r.status = "SKIPPED"; r.skipReason = "OPTED_OUT"; }
  }
  const claimed = await db.commMessage.updateMany({ where: { id, status: "DRAFT" }, data: { status: "QUEUED", queuedAt: new Date() } });
  if (claimed.count !== 1) return { error: "notDraft" as const };
  await db.commRecipient.createMany({ data: rows.map((r) => ({ ...r, messageId: id })) });
  void processCommQueue().catch((e) => console.error(`[COMMS] queue: ${(e as Error).message}`));
  return { queued: rows.filter((r) => r.status === "QUEUED").length, skipped: rows.filter((r) => r.status === "SKIPPED").length };
}

/** Cancels a draft or a message still sending; recipients not yet reached are cancelled. */
export async function cancelMessage(id: string, uid: string) {
  // A campaign is stopped from its own page (Marketing Centre), not here.
  const r = await db.commMessage.updateMany({ where: { id, kind: { not: "CAMPAIGN" }, status: { in: ["DRAFT", "QUEUED", "SENDING"] } }, data: { status: "CANCELLED", cancelledAt: new Date(), cancelledById: uid } });
  if (r.count !== 1) return false;
  await db.commRecipient.updateMany({ where: { messageId: id, status: "QUEUED" }, data: { status: "CANCELLED" } });
  return true;
}

const gapMs = () => { const n = Number(process.env.COMM_SEND_GAP_MS ?? "550"); return Number.isFinite(n) && n >= 0 ? n : 550; };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let current: Promise<number> | null = null;
let again = false;

async function supportEmail() {
  return (await db.clinicSetting.findUnique({ where: { key: "clinic_email" } }))?.value?.trim() || "";
}

/**
 * Sends every queued recipient of every queued message. One run at a time per server: a call while a run is going
 * waits for it (and makes it look once more for anything queued meanwhile). Returns how many were attempted.
 */
export function processCommQueue(): Promise<number> {
  if (current) { again = true; return current; }
  current = (async () => {
    let total = 0;
    try {
      do { again = false; total += await runQueue(); } while (again);
    } finally {
      current = null;
    }
    return total;
  })();
  return current;
}

async function runQueue() {
  let sent = 0;
  {
    const support = await supportEmail();
    for (;;) {
      // Campaign messages are sent by the Marketing Centre itself (unsubscribe link, one-click header, consent re-check).
      const m = await db.commMessage.findFirst({ where: { status: { in: ["QUEUED", "SENDING"] }, kind: { not: "CAMPAIGN" } }, orderBy: { queuedAt: "asc" } });
      if (!m) break;
      await db.commMessage.updateMany({ where: { id: m.id, status: "QUEUED" }, data: { status: "SENDING" } });
      for (;;) {
        const cur = await db.commMessage.findUnique({ where: { id: m.id }, select: { status: true } });
        if (cur?.status !== "SENDING") break; // cancelled
        const r = await db.commRecipient.findFirst({ where: { messageId: m.id, status: "QUEUED" }, orderBy: { createdAt: "asc" } });
        if (!r) break;
        const claim = await db.commRecipient.updateMany({ where: { id: r.id, status: "QUEUED" }, data: { status: "SENDING" } });
        if (claim.count !== 1) continue;
        await sendOne(m, r, support);
        sent++;
        if (gapMs()) await sleep(gapMs());
      }
      const rec = await db.commRecipient.findMany({ where: { messageId: m.id }, select: { status: true } });
      await db.commMessage.updateMany({ where: { id: m.id, status: "SENDING" }, data: { status: finalStatus(rec), sentAt: new Date() } });
    }
  }
  return sent;
}

type Msg = { id: string; channel: string; subject: string; body: string; ref: string };
type Rcpt = { id: string; userId: string | null; patientId: string | null; toHash: string };

async function sendOne(m: Msg, r: Rcpt, support: string) {
  const done = (data: { status: string; error?: string; skipReason?: string; providerMessageId?: string | null }) =>
    db.commRecipient.update({ where: { id: r.id }, data: { ...data, ...(data.status === "SENT" ? { sentAt: new Date() } : {}) } });
  if (m.channel !== "EMAIL") return done({ status: "SKIPPED", skipReason: "NOT_CONFIGURED" });
  if (!emailConfigured()) return done({ status: "SKIPPED", skipReason: "NOT_CONFIGURED" });
  // The address is looked up again now (never stored); it must still be the one the message was queued for.
  const u = r.userId ? await db.user.findUnique({ where: { id: r.userId }, select: { email: true, active: true, name: true, locale: true } }) : null;
  const p = r.patientId ? await db.patient.findUnique({ where: { id: r.patientId }, select: { email: true, firstName: true, lastName: true, patientCode: true, language: true } }) : null;
  if (u && !u.active) return done({ status: "SKIPPED", skipReason: "INACTIVE" });
  const to = u?.email ?? p?.email ?? null;
  if (!to || emailHash(to) !== r.toHash) return done({ status: "SKIPPED", skipReason: "NO_ADDRESS" });
  const name = p ? { first: p.firstName, last: p.lastName ?? "" } : (() => { const s = splitName(u?.name ?? ""); return { first: s.firstName, last: s.lastName }; })();
  const vars = { first_name: name.first, last_name: name.last, patient_id: p?.patientCode ?? "", website_url: appUrl(), support_email: support };
  const subject = fillVariables(m.subject, vars), body = fillVariables(m.body, vars);
  if (subject.missing.length || body.missing.length) return done({ status: "SKIPPED", skipReason: "MISSING_VALUE", error: [...subject.missing, ...body.missing].join(",") });
  const res = await sendEmail(to, centreMessage(subject.text, body.text, {}, await emailLang(u?.locale ?? p?.language)), { idempotencyKey: `comm-${r.id}`, tag: "comms" });
  return res.ok ? done({ status: "SENT", providerMessageId: res.id }) : done({ status: "FAILED", error: res.error.slice(0, 300) });
}

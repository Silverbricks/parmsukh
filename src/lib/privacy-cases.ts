import "server-only";
import { db } from "./db";
import { audit } from "./audit";
import { notify } from "./notify";
import { siteUrl } from "./site";
import { staffAlert } from "./staff-alerts";
import { can } from "./rbac";
import type { Role } from "./session";
import { caseToken, newRef, openJson, sealJson } from "./stories";

/**
 * Privacy Centre cases and the Privacy Incident Centre (Phase 16 §5, §8 and §10; Master Development Command §8).
 * Contents are sealed (encrypted); opening a case or incident is audited; notes and incident entries are append-only
 * (no code path edits or deletes them); emails carry the case reference and a link, never the details.
 */
export const CASE_KINDS = [
  "QUESTION", "COMPLAINT", "CONFIDENTIAL_ENQUIRY", "ACCESS", "CORRECTION", "DELETION", "EXPORT", "CONSENT_WITHDRAWAL",
  "INCIDENT_REPORT", "STORY_CORRECTION", "STORY_REMOVAL", "STORY_WITHDRAWAL",
] as const;
export type CaseKind = (typeof CASE_KINDS)[number];
export const CASE_STATUSES = ["OPEN", "IN_PROGRESS", "AWAITING_CUSTOMER", "RESOLVED", "CLOSED"] as const;
/** Target reply times (days). APP 12/13 access and correction: respond within 30 days; complaints likewise. */
const DUE_DAYS: Partial<Record<CaseKind, number>> = { ACCESS: 30, CORRECTION: 30, DELETION: 30, EXPORT: 30, COMPLAINT: 30, INCIDENT_REPORT: 2, STORY_REMOVAL: 7, STORY_WITHDRAWAL: 2 };

type Actor = { uid: string; role: Role };
type CaseBody = { name: string; email: string; details: string };
export const caseLink = (ref: string) => `${siteUrl()}/privacy/case?ref=${ref}&t=${caseToken(ref)}`;

export async function createCase(input: { kind: CaseKind; name: string; email: string; details: string; userId?: string | null; storyId?: string | null; attachments?: { storedName: string; mime: string }[]; locale?: string | null; subject: (ref: string) => string; message: (ref: string, link: string) => string }) {
  let ref = newRef("PRV");
  while (await db.privacyCase.findUnique({ where: { ref } })) ref = newRef("PRV");
  const days = DUE_DAYS[input.kind];
  const c = await db.privacyCase.create({ data: {
    ref, kind: input.kind, userId: input.userId ?? null, storyId: input.storyId ?? null,
    sealed: sealJson({ name: input.name.slice(0, 120), email: input.email.slice(0, 200), details: input.details.slice(0, 5000) } satisfies CaseBody),
    attachments: JSON.stringify(input.attachments ?? []), dueAt: days ? new Date(Date.now() + days * 86_400_000) : null,
  } });
  await audit(input.userId ? { uid: input.userId, role: "PATIENT" } : null, "PRIVACY_CASE_CREATED", "PrivacyCase", c.id, { kind: input.kind });
  // Staff are told a case exists and where it is; never its contents.
  await staffAlert(`Privacy case ${ref} (${input.kind.replace(/_/g, " ").toLowerCase()})`, `A new privacy case ${ref} is waiting in Admin › Privacy cases.`);
  if (input.email) await notify({ category: "ACCOUNT", email: input.email, channel: "EMAIL", subject: input.subject(ref), message: input.message(ref, caseLink(ref)), locale: input.locale });
  return { id: c.id, ref };
}

export async function openCase(id: string, actor: Actor) {
  if (!can(actor.role, "privacy:cases")) return null;
  const c = await db.privacyCase.findUnique({ where: { id }, include: { notes: { orderBy: { createdAt: "asc" } } } });
  if (!c) return null;
  await audit(actor, "PRIVACY_CASE_VIEWED", "PrivacyCase", c.id, { kind: c.kind });
  return { ...c, body: openJson<CaseBody>(c.sealed), attachmentList: JSON.parse(c.attachments) as { storedName: string; mime: string }[],
    notesOpen: c.notes.map((n) => ({ ...n, text: openJson<{ text: string }>(n.sealed)?.text ?? "" })) };
}

/** Adds a note (internal, or shown to the customer) and optionally moves the case on. Notes are never edited. */
export async function addCaseNote(id: string, actor: Actor, text: string, visibleToCustomer: boolean, status: string, notice: { subject: (ref: string) => string; message: (ref: string, link: string) => string }) {
  if (!can(actor.role, "privacy:cases")) return { ok: false as const, error: "forbidden" };
  const c = await db.privacyCase.findUnique({ where: { id } });
  if (!c) return { ok: false as const, error: "notFound" };
  if (c.status === "CLOSED") return { ok: false as const, error: "closed" };
  const next = (CASE_STATUSES as readonly string[]).includes(status) ? status : c.status;
  if (!text.trim() && next === c.status) return { ok: false as const, error: "empty" };
  await db.privacyCaseNote.create({ data: { caseId: c.id, userId: actor.uid, visibleToCustomer, sealed: sealJson({ text: text.slice(0, 5000) }), status: next !== c.status ? next : "" } });
  await db.privacyCase.update({ where: { id: c.id }, data: { status: next, assignedToId: c.assignedToId ?? actor.uid, closedAt: next === "CLOSED" ? new Date() : null } });
  await audit(actor, "PRIVACY_CASE_NOTE", "PrivacyCase", c.id, { visibleToCustomer, status: next });
  if (visibleToCustomer) {
    const email = openJson<CaseBody>(c.sealed)?.email;
    if (email) await notify({ category: "ACCOUNT", email, channel: "EMAIL", subject: notice.subject(c.ref), message: notice.message(c.ref, caseLink(c.ref)) });
  }
  return { ok: true as const };
}

/** What the customer sees for their case: kind, status, dates and the notes staff chose to share. */
export async function caseForCustomer(ref: string) {
  const c = await db.privacyCase.findUnique({ where: { ref }, include: { notes: { where: { visibleToCustomer: true }, orderBy: { createdAt: "asc" } } } });
  if (!c) return null;
  return { ref: c.ref, kind: c.kind, status: c.status, createdAt: c.createdAt, updatedAt: c.updatedAt, userId: c.userId,
    notes: c.notes.map((n) => ({ at: n.createdAt, text: openJson<{ text: string }>(n.sealed)?.text ?? "" })) };
}

// ───────────── Privacy Incident Centre ─────────────

export const INCIDENT_CATEGORIES = ["UNAUTHORISED_ACCESS", "UNAUTHORISED_DISCLOSURE", "LOSS", "MISDIRECTED_COMMUNICATION", "CYBER", "OTHER"] as const;
export const SEVERITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export const ENTRY_KINDS = ["NOTE", "CONTAINMENT", "INVESTIGATION", "ASSESSMENT", "NOTIFICATION"] as const;
/** Notifiable Data Breaches scheme: an assessment of a suspected eligible breach should finish within 30 days. */
export const NDB_ASSESS_DAYS = 30;

export async function createIncident(actor: Actor, i: { title: string; category: string; severity: string; discoveredAt: Date; description: string; affected: string; fromCaseId?: string }) {
  if (!can(actor.role, "privacy:incidents")) return { ok: false as const, error: "forbidden" };
  if (!(INCIDENT_CATEGORIES as readonly string[]).includes(i.category) || !(SEVERITIES as readonly string[]).includes(i.severity)) return { ok: false as const, error: "invalid" };
  if (!i.title.trim() || isNaN(i.discoveredAt.getTime()) || i.discoveredAt > new Date()) return { ok: false as const, error: "invalid" };
  let ref = newRef("INC");
  while (await db.privacyIncident.findUnique({ where: { ref } })) ref = newRef("INC");
  const inc = await db.privacyIncident.create({ data: {
    ref, title: i.title.slice(0, 160), category: i.category, severity: i.severity, discoveredAt: i.discoveredAt, reportedById: actor.uid, ownerId: actor.uid,
    sealedDetail: sealJson({ description: i.description.slice(0, 5000), affected: i.affected.slice(0, 2000), fromCaseId: i.fromCaseId ?? null }),
    assessDueAt: new Date(i.discoveredAt.getTime() + NDB_ASSESS_DAYS * 86_400_000),
  } });
  await db.privacyIncidentEntry.create({ data: { incidentId: inc.id, userId: actor.uid, kind: "STATUS", sealed: sealJson({ text: `Opened (${i.severity})` }) } });
  await audit(actor, "PRIVACY_INCIDENT_OPENED", "PrivacyIncident", inc.id, { severity: i.severity, category: i.category });
  if (i.severity === "HIGH" || i.severity === "CRITICAL") await staffAlert(`Privacy incident ${ref} – ${i.severity}`, `A ${i.severity.toLowerCase()} privacy incident ${ref} was opened. NDB assessment due ${inc.assessDueAt.toISOString().slice(0, 10)}. Details in Admin › Privacy incidents.`);
  return { ok: true as const, id: inc.id, ref };
}

export async function openIncident(id: string, actor: Actor) {
  if (!can(actor.role, "privacy:incidents")) return null;
  const inc = await db.privacyIncident.findUnique({ where: { id }, include: { entries: { orderBy: { createdAt: "asc" } } } });
  if (!inc) return null;
  await audit(actor, "PRIVACY_INCIDENT_VIEWED", "PrivacyIncident", inc.id);
  return { ...inc, detail: openJson<{ description: string; affected: string; fromCaseId: string | null }>(inc.sealedDetail),
    entriesOpen: inc.entries.map((e) => ({ ...e, text: openJson<{ text: string }>(e.sealed)?.text ?? "" })) };
}

const STATUS_AFTER: Record<string, string> = { CONTAINMENT: "CONTAINED", ASSESSMENT: "ASSESSED", NOTIFICATION: "NOTIFIED" };

/** Adds an append-only entry; containment, assessment and notification entries move the incident on. */
export async function addIncidentEntry(id: string, actor: Actor, kind: string, text: string, extra: { likelyHarm?: string; decision?: string; oaicOn?: string; individualsOn?: string } = {}) {
  if (!can(actor.role, "privacy:incidents")) return { ok: false as const, error: "forbidden" };
  const inc = await db.privacyIncident.findUnique({ where: { id } });
  if (!inc) return { ok: false as const, error: "notFound" };
  if (inc.status === "CLOSED") return { ok: false as const, error: "closed" };
  if (!(ENTRY_KINDS as readonly string[]).includes(kind) || !text.trim()) return { ok: false as const, error: "invalid" };
  const data: Record<string, unknown> = {};
  if (kind === "ASSESSMENT") {
    if (!["YES", "NO", "UNDETERMINED"].includes(extra.likelyHarm ?? "") || !["NOTIFY", "NOT_REQUIRED", "UNDETERMINED"].includes(extra.decision ?? "")) return { ok: false as const, error: "assessment" };
    if (extra.likelyHarm === "YES" && extra.decision !== "NOTIFY") return { ok: false as const, error: "mustNotify" };
    data.ndbLikelyHarm = extra.likelyHarm; data.ndbDecision = extra.decision;
  }
  if (kind === "NOTIFICATION") {
    const d = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(v) : null);
    if (extra.oaicOn) data.oaicNotifiedAt = d(extra.oaicOn);
    if (extra.individualsOn) data.individualsNotifiedAt = d(extra.individualsOn);
  }
  const rank = ["OPEN", "CONTAINED", "ASSESSED", "NOTIFIED"];
  const to = STATUS_AFTER[kind];
  if (to && rank.indexOf(to) > rank.indexOf(inc.status)) data.status = to;
  await db.privacyIncidentEntry.create({ data: { incidentId: inc.id, userId: actor.uid, kind, sealed: sealJson({ text: text.slice(0, 5000), ...extra }) } });
  if (Object.keys(data).length) await db.privacyIncident.update({ where: { id: inc.id }, data });
  await audit(actor, "PRIVACY_INCIDENT_ENTRY", "PrivacyIncident", inc.id, { kind });
  return { ok: true as const };
}

/** Closure needs an NDB decision and a second person: one requests, another approves. */
export async function requestIncidentClosure(id: string, actor: Actor, summary: string) {
  if (!can(actor.role, "privacy:incidents")) return { ok: false as const, error: "forbidden" };
  const inc = await db.privacyIncident.findUnique({ where: { id } });
  if (!inc || inc.status === "CLOSED" || inc.status === "CLOSURE_REQUESTED") return { ok: false as const, error: "state" };
  if (!inc.ndbDecision || inc.ndbDecision === "UNDETERMINED") return { ok: false as const, error: "noAssessment" };
  if (inc.ndbDecision === "NOTIFY" && (!inc.oaicNotifiedAt || !inc.individualsNotifiedAt)) return { ok: false as const, error: "notNotified" };
  if (!summary.trim()) return { ok: false as const, error: "invalid" };
  await db.privacyIncident.update({ where: { id }, data: { status: "CLOSURE_REQUESTED", closureRequestedById: actor.uid } });
  await db.privacyIncidentEntry.create({ data: { incidentId: id, userId: actor.uid, kind: "CLOSURE", sealed: sealJson({ text: `Closure requested: ${summary.slice(0, 3000)}` }) } });
  await audit(actor, "PRIVACY_INCIDENT_CLOSURE_REQUESTED", "PrivacyIncident", id);
  return { ok: true as const };
}

export async function approveIncidentClosure(id: string, actor: Actor) {
  if (!can(actor.role, "privacy:incidents")) return { ok: false as const, error: "forbidden" };
  const inc = await db.privacyIncident.findUnique({ where: { id } });
  if (!inc || inc.status !== "CLOSURE_REQUESTED") return { ok: false as const, error: "state" };
  if (inc.closureRequestedById === actor.uid) return { ok: false as const, error: "secondPerson" };
  await db.privacyIncident.update({ where: { id }, data: { status: "CLOSED", closedById: actor.uid, closedAt: new Date() } });
  await db.privacyIncidentEntry.create({ data: { incidentId: id, userId: actor.uid, kind: "CLOSURE", sealed: sealJson({ text: "Closure approved" }) } });
  await audit(actor, "PRIVACY_INCIDENT_CLOSED", "PrivacyIncident", id);
  return { ok: true as const };
}

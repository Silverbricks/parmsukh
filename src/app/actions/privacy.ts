"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession, requirePatient, requirePermission } from "@/lib/auth";
import { normaliseEmail } from "@/lib/otp";
import { str } from "@/lib/format";
import { limited } from "@/lib/rate-limit";
import { healthDataReady } from "@/lib/secure-data";
import { storeSealedUpload } from "@/lib/files";
import {
  CASE_KINDS, addCaseNote, addIncidentEntry, approveIncidentClosure, createCase, createIncident, requestIncidentClosure, type CaseKind,
} from "@/lib/privacy-cases";
import { getLocale, getT, getTFor } from "@/i18n/server";
import { audit } from "@/lib/audit";

type State = { error?: string; message?: string } | null;

/** The story a correction or removal request is about, from a pasted address or slug (optional). */
async function storyFrom(text: string) {
  const slug = text.trim().split("?")[0].replace(/\/+$/, "").split("/").pop() ?? "";
  if (!/^[a-z0-9-]{3,200}$/.test(slug)) return null;
  return (await db.story.findUnique({ where: { slug }, select: { id: true } }))?.id ?? null;
}

async function caseEmail(locale: string) {
  const tl = await getTFor(locale);
  return { subject: (ref: string) => tl("privacy.email.caseSubject", { ref }), message: (ref: string, link: string) => tl("privacy.email.case", { ref, link }) };
}

/**
 * Privacy Centre request (guests and members): questions, complaints, access, correction, deletion, export, consent
 * withdrawal, incident reports and story corrections/removals. Sealed; staff are told only that a case exists.
 */
export async function submitPrivacyRequest(_: State, fd: FormData): Promise<State> {
  const t = await getT();
  if (str(fd, "website_url")) return { message: t("privacy.request.sent", { ref: "PRV-000000" }) }; // honeypot
  if (!healthDataReady()) return { error: t("stories.submit.notReady") };
  const wait = await limited("privacyRequest");
  if (wait) return { error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const kind = str(fd, "kind") as CaseKind;
  if (!(CASE_KINDS as readonly string[]).includes(kind)) return { error: t("privacy.request.err.kind") };
  const s = await getSession();
  const user = s ? await db.user.findUnique({ where: { id: s.uid }, select: { id: true, email: true, name: true } }) : null;
  const name = str(fd, "name") || user?.name || "";
  const email = normaliseEmail(str(fd, "email")) ?? (user?.email ? normaliseEmail(user.email) ?? "" : "");
  if (name.length < 2) return { error: t("privacy.request.err.name") };
  if (!email) return { error: t("privacy.request.err.email") };
  const details = str(fd, "details");
  if (details.length < 3) return { error: t("privacy.request.err.details") };
  const file = fd.get("attachment");
  const attachments: { storedName: string; mime: string }[] = [];
  if (file instanceof File && file.size > 0) {
    const up = await storeSealedUpload(file);
    if ("error" in up) return { error: t("stories.submit.err.file") };
    attachments.push({ storedName: up.storedName, mime: up.mime });
  }
  const locale = await getLocale();
  const storyId = kind.startsWith("STORY_") ? await storyFrom(str(fd, "story")) : null;
  const story = str(fd, "story").slice(0, 300);
  const { ref } = await createCase({ kind, name, email, details: story ? `Story: ${story}\n\n${details}` : details, userId: s?.role === "PATIENT" ? s.uid : null, storyId, attachments, locale, ...(await caseEmail(locale)) });
  return { message: t("privacy.request.sent", { ref }) };
}

/** Account › Privacy: correction and deletion requests now open a Privacy Centre case (reference, tracking, audit). */
export async function requestCorrectionCase(_: State, fd: FormData): Promise<State> {
  const { session, patient } = await requirePatient();
  const t = await getT();
  const details = str(fd, "details");
  if (!details) return { error: t("account.correctionMissing") };
  const u = await db.user.findUnique({ where: { id: session.uid }, select: { email: true, name: true } });
  const locale = await getLocale();
  const { ref } = await createCase({ kind: "CORRECTION", name: u?.name ?? patient.patientCode, email: u?.email ?? "", details: `${patient.patientCode}: ${details}`, userId: session.uid, locale, ...(await caseEmail(locale)) });
  await audit(session, "DATA_CORRECTION_REQUEST", "Patient", patient.id, { case: ref });
  revalidatePath("/account/privacy");
  return { message: t("account.correctionSent") };
}

export async function requestDeletionCase(_: State, fd: FormData): Promise<State> {
  const { session, patient } = await requirePatient();
  const t = await getT();
  if (fd.get("confirm") !== "on") return { error: t("account.deletionConfirm") };
  const u = await db.user.findUnique({ where: { id: session.uid }, select: { email: true, name: true } });
  const locale = await getLocale();
  const { ref } = await createCase({ kind: "DELETION", name: u?.name ?? patient.patientCode, email: u?.email ?? "", userId: session.uid, locale,
    details: `${patient.patientCode}: the patient asked for their account and personal data to be deleted. Keep only records the law requires (for example invoices), delete the rest and tell them what was kept and why.`,
    ...(await caseEmail(locale)) });
  await audit(session, "DATA_DELETION_REQUEST", "Patient", patient.id, { case: ref });
  revalidatePath("/account/privacy");
  return { message: t("account.deletionSent") };
}

// ───────────── staff: cases ─────────────

export async function addCaseNoteAction(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("privacy:cases");
  const id = str(fd, "id");
  const c = await db.privacyCase.findUnique({ where: { id }, select: { userId: true } });
  if (!c) return { error: "Case not found." };
  // The customer's own language when they have an account; English otherwise.
  const u = c.userId ? await db.user.findUnique({ where: { id: c.userId }, select: { patient: { select: { language: true } } } }) : null;
  const tl = await getTFor(u?.patient?.language ?? null);
  const r = await addCaseNote(id, s, str(fd, "text"), fd.get("visible") === "on", str(fd, "status"), {
    subject: (ref) => tl("privacy.email.updateSubject", { ref }), message: (ref, link) => tl("privacy.email.update", { ref, link }),
  });
  if (!r.ok) return { error: { closed: "This case is closed.", empty: "Write a note or change the status.", forbidden: "Not allowed.", notFound: "Case not found." }[r.error] ?? r.error };
  revalidatePath(`/admin/privacy/${id}`);
  return { message: "Saved." };
}

/** Escalates a case (for example an incident report) into the Privacy Incident Centre. */
export async function escalateCase(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("privacy:incidents");
  const id = str(fd, "id");
  const c = await db.privacyCase.findUnique({ where: { id } });
  if (!c) return { error: "Case not found." };
  const r = await createIncident(s, { title: str(fd, "title") || `From privacy case ${c.ref}`, category: str(fd, "category"), severity: str(fd, "severity"),
    discoveredAt: new Date(str(fd, "discoveredAt") || Date.now()), description: `Escalated from privacy case ${c.ref}. ${str(fd, "description")}`, affected: str(fd, "affected"), fromCaseId: c.id });
  if (!r.ok) return { error: "Check the category, severity and discovery date (not in the future)." };
  redirect(`/admin/privacy/incidents/${r.id}`);
}

// ───────────── staff: incidents ─────────────

export async function createIncidentAction(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("privacy:incidents");
  const r = await createIncident(s, { title: str(fd, "title"), category: str(fd, "category"), severity: str(fd, "severity"),
    discoveredAt: new Date(str(fd, "discoveredAt")), description: str(fd, "description"), affected: str(fd, "affected") });
  if (!r.ok) return { error: "Give a title, a category, a severity and the discovery date (not in the future)." };
  redirect(`/admin/privacy/incidents/${r.id}`);
}

export async function incidentEntryAction(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("privacy:incidents");
  const id = str(fd, "id");
  const r = await addIncidentEntry(id, s, str(fd, "kind"), str(fd, "text"), {
    likelyHarm: str(fd, "likelyHarm") || undefined, decision: str(fd, "decision") || undefined, oaicOn: str(fd, "oaicOn") || undefined, individualsOn: str(fd, "individualsOn") || undefined,
  });
  if (!r.ok) return { error: {
    closed: "This incident is closed.", invalid: "Choose an entry type and write what happened.", forbidden: "Not allowed.", notFound: "Incident not found.",
    assessment: "An assessment needs the likely-serious-harm answer and a notification decision.",
    mustNotify: "Likely serious harm means an eligible data breach: the decision must be to notify (unless remedial action removed the likelihood; record that and answer No).",
  }[r.error] ?? r.error };
  revalidatePath(`/admin/privacy/incidents/${id}`);
  return { message: "Entry added." };
}

export async function incidentClosureAction(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("privacy:incidents");
  const id = str(fd, "id");
  const r = str(fd, "op") === "approve" ? await approveIncidentClosure(id, s) : await requestIncidentClosure(id, s, str(fd, "summary"));
  if (!r.ok) return { error: {
    state: "The incident is not in a state for this.", noAssessment: "Record the Notifiable Data Breach assessment and decision first.",
    notNotified: "The decision is to notify: record when the OAIC and the individuals were notified first.", invalid: "Write a closing summary.",
    secondPerson: "A different person must approve the closure.", forbidden: "Not allowed.",
  }[r.error] ?? r.error };
  revalidatePath(`/admin/privacy/incidents/${id}`);
  return { message: "Saved." };
}

"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession, requirePatient, requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { clinicalAudit, openBreakGlass, requireClinical, type ClinicalActor } from "@/lib/clinical-access";
import { seal } from "@/lib/clinical-access";
import { consentsFor } from "@/lib/clinical-record";
import {
  CASE_ENTRY_KINDS, CLINICAL_CONSENTS, CONSENT_VERSIONS, IMPROVEMENT_LEVELS, canMoveConsultation, canMoveFollowUp, consultationEditable,
  RECOMMENDATION_KINDS, isRecommendationKind, planVersionProblem, planStatusProblem, CURRENT_PLAN_STATUSES, recommendationBodyProblem, recommendationProblem, recordActionProblem, transferProblem,
  type ClinicalConsent, type RecommendationBody,
} from "@/lib/clinical-rules";
import { effectivePermissions, type PractitionerPermission } from "@/lib/practitioner-rules";
import { isBookable } from "@/lib/practitioners";
import { evaluateSafety } from "@/lib/safety";
import { sealText } from "@/lib/secure-data";
import { nextCareConsultationNo, nextCareRecommendationNo } from "@/lib/ids";
import { istNow, str } from "@/lib/format";
import { sendSecurityNotice } from "@/lib/email";
import { notify } from "@/lib/notify";
import { getT } from "@/i18n/server";
import type { FormState } from "./auth";

/**
 * Clinical Management server actions (SRS 2026-12-13). Every write:
 *  1. re-checks the practitioner's permission for that part of the record and that they are treating the patient
 *     (requireClinical) – a hidden button is never the only control;
 *  2. needs the patient's current treatment consent;
 *  3. stores clinical text encrypted (HEALTH_DATA_KEY) and is audited without any clinical text in the log.
 * Records are never deleted: issued items are amended as new versions with a reason, or cancelled with a reason.
 * A break-glass Super Admin can read but never write (requireClinical gives them no permissions).
 */

const MAX = 4000;
const clip = (s: string) => s.slice(0, MAX);
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

async function practitioner(patientId: string, need: PractitionerPermission) {
  const actor = await requireClinical(patientId, need, "practitioner");
  return { actor, doctor: actor.doctor! };
}

/** Treatment consent on the wording in force now, or an error message. */
async function consentProblem(patientId: string) {
  const c = await consentsFor(patientId);
  return c.treatment.current ? null : "needConsent";
}

const err = async (code: string) => ({ error: (await getT())(`clinical.err.${code}`) });
/**
 * Tells the patient that a practitioner changed their treatment plan (release readiness 13 Dec 2026): in the app and
 * by email, in the patient's language. Never any clinical detail: only who changed it and where to read it.
 */
async function notifyPlanChange(patientId: string, doctorId: string) {
  const [patient, doctor] = await Promise.all([
    db.patient.findUnique({ where: { id: patientId }, select: { userId: true, email: true, user: { select: { locale: true } } } }),
    db.doctor.findUnique({ where: { id: doctorId }, select: { user: { select: { name: true } } } }),
  ]);
  if (!patient) return;
  const { emailLang } = await import("@/lib/email");
  const l = await emailLang(patient.user?.locale);
  const subject = l.t("notifications.care.planSubject");
  const message = `PARMSUKH: ${l.t("notifications.care.planMessage", { name: doctor?.user.name ?? "" })}`;
  if (patient.userId) await notify({ userId: patient.userId, channel: "IN_APP", subject, message, category: "HEALTH" });
  if (patient.email) await notify({ email: patient.email, userId: patient.userId ?? undefined, channel: "EMAIL", subject, message, locale: l.lang, category: "HEALTH" });
}

const done = async (actor: ClinicalActor, patientId: string, code: string) => {
  revalidatePath(`${actor.base}/${patientId}`);
  return { ok: true, message: (await getT())(`clinical.msg.${code}`) };
};

// ───────────── Patient: clinical consents ─────────────

export async function setClinicalConsent(_: FormState, fd: FormData): Promise<FormState> {
  const { session, patient } = await requirePatient();
  const type = str(fd, "type") as ClinicalConsent;
  if (!(CLINICAL_CONSENTS as readonly string[]).includes(type)) return err("unknown");
  const granted = str(fd, "decision") === "grant";
  if (granted && fd.get("confirm") !== "on") return err("confirmRead");
  await db.consent.create({ data: { patientId: patient.id, type, granted, source: "DASHBOARD", version: CONSENT_VERSIONS[type] } });
  await audit(session, granted ? "CLINICAL_CONSENT_GRANT" : "CLINICAL_CONSENT_WITHDRAW", "Patient", patient.id, { type, version: CONSENT_VERSIONS[type] });
  revalidatePath("/account/privacy");
  return { ok: true, message: (await getT())(granted ? "clinical.msg.consentGranted" : "clinical.msg.consentWithdrawn") };
}

// ───────────── Case history and improvement ─────────────

export async function addCaseEntry(_: FormState, fd: FormData): Promise<FormState> {
  const patientId = str(fd, "patientId");
  const { actor, doctor } = await practitioner(patientId, "CASE_HISTORY");
  if (await consentProblem(patientId)) return err("needConsent");
  const kind = str(fd, "kind"), text = clip(str(fd, "text")), level = str(fd, "level");
  if (!(CASE_ENTRY_KINDS as readonly string[]).includes(kind)) return err("unknown");
  if (kind === "IMPROVEMENT" && !(IMPROVEMENT_LEVELS as readonly string[]).includes(level)) return err("chooseLevel");
  if (kind !== "IMPROVEMENT" && text.length < 3) return err("needText");
  let supersedesId: string | null = null;
  if (kind === "CORRECTION") {
    const target = await db.caseEntry.findFirst({ where: { id: str(fd, "supersedesId"), patientId, doctorId: doctor.id }, select: { id: true } });
    if (!target) return err("chooseEntry");
    supersedesId = target.id;
  }
  const e = await db.caseEntry.create({
    data: { patientId, doctorId: doctor.id, kind, bodyEnc: seal({ text, ...(kind === "IMPROVEMENT" ? { level } : {}) }), supersedesId, createdById: actor.session.uid, createdRole: actor.session.role },
  });
  await clinicalAudit(actor, "ENTRY_ADD", patientId, { entry: e.id, kind });
  return done(actor, patientId, "saved");
}

// ───────────── Consultations ─────────────

export async function startConsultation(_: FormState, fd: FormData): Promise<FormState> {
  const patientId = str(fd, "patientId");
  const { actor, doctor } = await practitioner(patientId, "CONSULTATION_NOTES");
  if (await consentProblem(patientId)) return err("needConsent");
  const date = str(fd, "date") || istNow().date, time = str(fd, "time"), mode = str(fd, "mode") || "IN_PERSON";
  if (!isDate(date) || (time && !/^\d{2}:\d{2}$/.test(time))) return err("badDate");
  if (!["IN_PERSON", "ONLINE", "PHONE"].includes(mode)) return err("unknown");
  let appointmentId: string | null = null;
  if (str(fd, "appointmentId")) {
    const a = await db.appointment.findFirst({ where: { id: str(fd, "appointmentId"), doctorId: doctor.id, patientId, status: { not: "CANCELLED" } }, select: { id: true } });
    if (!a) return err("unknown");
    if (await db.careConsultation.findUnique({ where: { appointmentId: a.id }, select: { id: true } })) return err("alreadyStarted");
    appointmentId = a.id;
  }
  const c = await db.careConsultation.create({ data: { number: await nextCareConsultationNo(), patientId, doctorId: doctor.id, appointmentId, date, time, mode, createdById: actor.session.uid } });
  await clinicalAudit(actor, "CONSULTATION_START", patientId, { consultation: c.number });
  return done(actor, patientId, "consultationStarted");
}

/** Notes and the red-flag safety screen. Flags are stored as rule ids only; the practitioner sees the guidance on screen. */
export async function saveConsultationNotes(_: FormState, fd: FormData): Promise<FormState> {
  const patientId = str(fd, "patientId");
  const { actor, doctor } = await practitioner(patientId, "CONSULTATION_NOTES");
  const c = await db.careConsultation.findFirst({ where: { id: str(fd, "id"), patientId, doctorId: doctor.id } });
  if (!c) return err("unknown");
  if (!consultationEditable(c.status)) return err("notEditable");
  if (await consentProblem(patientId)) return err("needConsent");
  const notes = { complaint: clip(str(fd, "complaint")), subjective: clip(str(fd, "subjective")), objective: clip(str(fd, "objective")), assessment: clip(str(fd, "assessment")), plan: clip(str(fd, "plan")) };
  const flags = evaluateSafety({ text: `${notes.complaint}\n${notes.subjective}\n${notes.objective}`, flags: fd.getAll("flag").map(String) }).map((r) => r.id);
  await db.careConsultation.update({ where: { id: c.id }, data: { notesEnc: seal(notes), safetyFlags: JSON.stringify(flags), status: c.status === "SCHEDULED" ? "IN_PROGRESS" : c.status } });
  await clinicalAudit(actor, "CONSULTATION_NOTES", patientId, { consultation: c.number, flags: flags.length });
  revalidatePath(`${actor.base}/${patientId}`);
  const t = await getT();
  return { ok: true, message: flags.length ? t("clinical.msg.savedWithFlags") : t("clinical.msg.saved") };
}

export async function moveConsultation(_: FormState, fd: FormData): Promise<FormState> {
  const patientId = str(fd, "patientId");
  const { actor, doctor } = await practitioner(patientId, "CONSULTATION_NOTES");
  const c = await db.careConsultation.findFirst({ where: { id: str(fd, "id"), patientId, doctorId: doctor.id } });
  const to = str(fd, "to");
  if (!c || !canMoveConsultation(c.status, to)) return err("badMove");
  if (await consentProblem(patientId)) return err("needConsent");
  await db.careConsultation.update({ where: { id: c.id }, data: { status: to, ...(to === "COMPLETED" ? { completedAt: new Date() } : {}) } });
  await clinicalAudit(actor, "CONSULTATION_STATUS", patientId, { consultation: c.number, from: c.status, to });
  return done(actor, patientId, "saved");
}

// ───────────── Recommendations (remedy prescriptions, diet, supplements, exercise, yoga, lifestyle) ─────────────

function bodyFrom(fd: FormData): RecommendationBody {
  const names = fd.getAll("itemName").map(String), potency = fd.getAll("itemPotency").map(String), dose = fd.getAll("itemDose").map(String);
  const frequency = fd.getAll("itemFrequency").map(String), duration = fd.getAll("itemDuration").map(String);
  return {
    items: names.map((n, i) => ({ name: n.trim().slice(0, 200), potency: (potency[i] ?? "").trim().slice(0, 50), dose: (dose[i] ?? "").trim().slice(0, 100), frequency: (frequency[i] ?? "").trim().slice(0, 100), duration: (duration[i] ?? "").trim().slice(0, 100) })).filter((i) => i.name),
    instructions: clip(str(fd, "instructions")), precautions: clip(str(fd, "precautions")), reviewDate: str(fd, "reviewDate") || undefined,
  };
}

/** Writes a draft (or, with `amendOf`, the next version of an issued one). The kind's own permission is re-checked here. */
export async function saveRecommendation(_: FormState, fd: FormData): Promise<FormState> {
  const patientId = str(fd, "patientId"), kind = str(fd, "kind"), system = str(fd, "system");
  if (!isRecommendationKind(kind)) return err("unknownKind");
  const { actor, doctor } = await practitioner(patientId, RECOMMENDATION_KINDS[kind]);
  const problem = recommendationProblem(kind, system, effectivePermissions(doctor, istNow().date), doctor.systems.split(","));
  if (problem) { await clinicalAudit(actor, "RECOMMENDATION_REFUSED", patientId, { kind, problem }); return err(problem); }
  if (await consentProblem(patientId)) return err("needConsent");
  const body = bodyFrom(fd);
  const bodyProblem = recommendationBodyProblem(kind, body);
  if (bodyProblem) return err(bodyProblem);
  const consultationId = str(fd, "consultationId") || null;
  if (consultationId && !(await db.careConsultation.findFirst({ where: { id: consultationId, patientId, doctorId: doctor.id }, select: { id: true } }))) return err("unknown");
  const amendOf = str(fd, "amendOf");
  if (amendOf) {
    const prev = await db.carePrescription.findFirst({ where: { id: amendOf, patientId, doctorId: doctor.id } });
    const reason = str(fd, "reason");
    const p = prev ? recordActionProblem("AMEND", prev.status, reason) : "unknown";
    if (p || !prev) return err(p ?? "unknown");
    if (prev.kind !== kind) return err("unknownKind");
    const v = await db.$transaction(async (tx) => {
      await tx.carePrescription.update({ where: { id: prev.id }, data: { status: "SUPERSEDED" } });
      return tx.carePrescription.create({
        data: { number: prev.number, version: prev.version + 1, previousId: prev.id, patientId, doctorId: doctor.id, consultationId: consultationId ?? prev.consultationId, status: "ISSUED", kind, system: kind === "REMEDY_PRESCRIPTION" ? system : "", bodyEnc: seal(body), amendReasonEnc: sealText(clip(reason)), shared: prev.shared, createdById: actor.session.uid, issuedAt: new Date() },
      });
    });
    await clinicalAudit(actor, "RECOMMENDATION_AMEND", patientId, { number: v.number, version: v.version, kind });
    return done(actor, patientId, "amended");
  }
  const r = await db.carePrescription.create({
    data: { number: await nextCareRecommendationNo(), patientId, doctorId: doctor.id, consultationId, kind, system: kind === "REMEDY_PRESCRIPTION" ? system : "", bodyEnc: seal(body), createdById: actor.session.uid },
  });
  await clinicalAudit(actor, "RECOMMENDATION_DRAFT", patientId, { number: r.number, kind });
  return done(actor, patientId, "draftSaved");
}

/** Issue a draft (optionally sharing it with the patient) or cancel an issued one with a reason. */
export async function recommendationAction(_: FormState, fd: FormData): Promise<FormState> {
  const patientId = str(fd, "patientId");
  const r = await db.carePrescription.findFirst({ where: { id: str(fd, "id"), patientId } });
  if (!r || !isRecommendationKind(r.kind)) return err("unknown");
  const { actor, doctor } = await practitioner(patientId, RECOMMENDATION_KINDS[r.kind]);
  if (r.doctorId !== doctor.id) return err("unknown");
  const action = str(fd, "action") === "CANCEL" ? "CANCEL" : "ISSUE";
  const reason = str(fd, "reason");
  const p = recordActionProblem(action, r.status, reason);
  if (p) return err(p);
  if (action === "ISSUE") {
    if (recommendationProblem(r.kind, r.system, effectivePermissions(doctor, istNow().date), doctor.systems.split(","))) return err("noPermission");
    if (await consentProblem(patientId)) return err("needConsent");
    await db.carePrescription.update({ where: { id: r.id }, data: { status: "ISSUED", issuedAt: new Date(), shared: fd.get("share") === "on" } });
  } else {
    await db.carePrescription.update({ where: { id: r.id }, data: { status: "CANCELLED", cancelledAt: new Date(), amendReasonEnc: sealText(clip(reason)) } });
  }
  await clinicalAudit(actor, action === "ISSUE" ? "RECOMMENDATION_ISSUE" : "RECOMMENDATION_CANCEL", patientId, { number: r.number, version: r.version });
  return done(actor, patientId, action === "ISSUE" ? "issued" : "cancelled");
}

// ───────────── Treatment plans ─────────────

export async function saveTreatmentPlan(_: FormState, fd: FormData): Promise<FormState> {
  const patientId = str(fd, "patientId");
  const { actor, doctor } = await practitioner(patientId, "TREATMENT_PLAN");
  if (await consentProblem(patientId)) return err("needConsent");
  const body = { goals: clip(str(fd, "goals")), therapies: clip(str(fd, "therapies")), diet: clip(str(fd, "diet")), lifestyle: clip(str(fd, "lifestyle")), reviewDate: str(fd, "reviewDate") };
  if (body.reviewDate && !isDate(body.reviewDate)) return err("badDate");
  const active = await db.treatmentPlan.findFirst({ where: { patientId, doctorId: doctor.id, status: { in: CURRENT_PLAN_STATUSES } } });
  const reason = str(fd, "reason");
  const p = planVersionProblem(!!active, reason, body.goals);
  if (p) return err(p);
  const last = await db.treatmentPlan.findFirst({ where: { patientId, doctorId: doctor.id }, orderBy: { version: "desc" }, select: { version: true } });
  const plan = await db.$transaction(async (tx) => {
    if (active) await tx.treatmentPlan.update({ where: { id: active.id }, data: { status: "SUPERSEDED" } });
    return tx.treatmentPlan.create({ data: { patientId, doctorId: doctor.id, version: (last?.version ?? 0) + 1, previousId: active?.id ?? null, bodyEnc: seal(body), changeReasonEnc: active ? sealText(clip(reason)) : "", createdById: actor.session.uid } });
  });
  await clinicalAudit(actor, "PLAN_SAVE", patientId, { version: plan.version });
  await notifyPlanChange(patientId, doctor.id);
  return done(actor, patientId, "planSaved");
}

/** Pause, resume, complete or discontinue the current plan (treating practitioner only; audited; reason shown to the patient). */
export async function setTreatmentPlanStatus(_: FormState, fd: FormData): Promise<FormState> {
  const patientId = str(fd, "patientId");
  const { actor, doctor } = await practitioner(patientId, "TREATMENT_PLAN");
  const plan = await db.treatmentPlan.findFirst({ where: { id: str(fd, "id"), patientId, doctorId: doctor.id, status: { in: CURRENT_PLAN_STATUSES } } });
  if (!plan) return err("unknown");
  const to = str(fd, "to") || "DISCONTINUED", reason = str(fd, "reason");
  const p = planStatusProblem(plan.status, to, reason);
  if (p) return err(p);
  const r = await db.treatmentPlan.updateMany({ where: { id: plan.id, status: plan.status }, data: { status: to, statusReasonEnc: reason ? sealText(clip(reason)) : "", statusChangedAt: new Date() } });
  if (!r.count) return err("unknown");
  await clinicalAudit(actor, "PLAN_STATUS", patientId, { version: plan.version, from: plan.status, to });
  await notifyPlanChange(patientId, doctor.id);
  return done(actor, patientId, "saved");
}

// ───────────── Follow-ups ─────────────

export async function addFollowUp(_: FormState, fd: FormData): Promise<FormState> {
  const patientId = str(fd, "patientId");
  const { actor, doctor } = await practitioner(patientId, "CASE_HISTORY");
  if (await consentProblem(patientId)) return err("needConsent");
  const dueDate = str(fd, "dueDate");
  if (!isDate(dueDate) || dueDate < istNow().date) return err("badDate");
  const purpose = clip(str(fd, "purpose"));
  const f = await db.careFollowUp.create({ data: { patientId, doctorId: doctor.id, dueDate, purposeEnc: purpose ? sealText(purpose) : "", createdById: actor.session.uid } });
  await clinicalAudit(actor, "FOLLOWUP_ADD", patientId, { followUp: f.id, dueDate });
  return done(actor, patientId, "saved");
}

export async function moveFollowUp(_: FormState, fd: FormData): Promise<FormState> {
  const patientId = str(fd, "patientId");
  const { actor, doctor } = await practitioner(patientId, "CASE_HISTORY");
  const f = await db.careFollowUp.findFirst({ where: { id: str(fd, "id"), patientId, doctorId: doctor.id } });
  const to = str(fd, "to");
  if (!f || !canMoveFollowUp(f.status, to)) return err("badMove");
  if (await consentProblem(patientId)) return err("needConsent");
  const outcome = clip(str(fd, "outcome"));
  await db.careFollowUp.update({ where: { id: f.id }, data: { status: to, ...(outcome ? { outcomeEnc: sealText(outcome) } : {}), ...(to === "DONE" ? { completedAt: new Date() } : {}) } });
  await clinicalAudit(actor, "FOLLOWUP_STATUS", patientId, { followUp: f.id, from: f.status, to });
  return done(actor, patientId, "saved");
}

// ───────────── Admin: care assignment, transfer and break-glass ─────────────

/** Assigns care to a practitioner, or transfers it from the current one (ended with the same reason). Clinical content is not shown or needed. */
export async function assignCare(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("patients:manage");
  const patientId = str(fd, "patientId"), toId = str(fd, "doctorId"), reason = str(fd, "reason");
  const patient = await db.patient.findUnique({ where: { id: patientId }, select: { id: true } });
  if (!patient) return err("unknown");
  const current = await db.patientCareAssignment.findFirst({ where: { patientId, active: true }, orderBy: { createdAt: "desc" } });
  const to = toId ? await db.doctor.findUnique({ where: { id: toId } }) : null;
  const p = transferProblem(current?.doctorId ?? null, toId, !!to && isBookable(to), reason);
  if (p) return err(p);
  const reasonEnc = sealText(clip(reason));
  await db.$transaction(async (tx) => {
    if (current) await tx.patientCareAssignment.updateMany({ where: { patientId, active: true }, data: { active: false, endedAt: new Date(), endedById: s.uid, endReasonEnc: reasonEnc } });
    await tx.patientCareAssignment.upsert({
      where: { patientId_doctorId: { patientId, doctorId: toId } },
      create: { patientId, doctorId: toId, assignedById: s.uid, reasonEnc },
      update: { active: true, assignedById: s.uid, reasonEnc, createdAt: new Date(), endedAt: null, endedById: null, endReasonEnc: "" },
    });
  });
  await audit(s, current ? "CARE_TRANSFER" : "CARE_ASSIGN", "Patient", patientId, { from: current?.doctorId ?? null, to: toId });
  revalidatePath(`/admin/manage-patients/${patientId}`);
  return { ok: true, message: (await getT())(current ? "clinical.msg.transferred" : "clinical.msg.assigned") };
}

/** Super Admin emergency access: a reason is required; every Super Admin is alerted by email (no clinical details, no patient name). */
export async function breakGlass(_: FormState, fd: FormData): Promise<FormState> {
  const s = await getSession();
  if (!s || s.role !== "SUPER_ADMIN") return err("superAdminOnly");
  await requirePermission("patients:manage");
  const patientId = str(fd, "patientId"), reason = str(fd, "reason");
  const patient = await db.patient.findUnique({ where: { id: patientId }, select: { patientCode: true } });
  if (!patient) return err("unknown");
  if (reason.length < 15) return err("needBreakGlassReason");
  if (fd.get("confirm") !== "on") return err("confirmRead");
  await openBreakGlass(s, patientId, clip(reason));
  const admins = await db.user.findMany({ where: { role: "SUPER_ADMIN", active: true, email: { not: null } }, select: { email: true } });
  const when = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";
  const to = await (await import("@/lib/security-alerts")).securityAlertRecipients();
  const extra = admins.map((a) => a.email!).filter((e) => !to.includes(e));
  await Promise.all([...to, ...extra].map((addr) => sendSecurityNotice(addr, "PARMSUKH emergency record access",
    `${s.name} opened emergency (break-glass) access to the clinical record of patient ${patient.patientCode} at ${when}. The reason is recorded in the audit log. If this was not expected, review it in PARMSUKH Super Admin.`, "en").catch(() => null)));
  redirect(`/admin/manage-patients/${patientId}/record`);
}

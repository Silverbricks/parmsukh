import "server-only";
import { db } from "./db";
import { unseal, type ClinicalActor } from "./clinical-access";
import { consentState, documentVisibleToDoctor, improvementSummary, visibleToDoctor, type RecommendationBody, type StatusView } from "./clinical-rules";
import { openText } from "./secure-data";

/**
 * Loads one patient's clinical record for an actor already cleared by requireClinical. Clinical fields are decrypted
 * here, server-side only. Entries by other practitioners are dropped unless the patient consented to record sharing
 * (a break-glass Super Admin sees everything, read-only).
 */

export type ConsultationNotes = { complaint: string; subjective: string; objective: string; assessment: string; plan: string };
export type PlanBody = { goals: string; therapies: string; diet: string; lifestyle: string; reviewDate: string };
export type EntryBody = { text: string; level?: string };

export async function consentsFor(patientId: string) {
  const rows = await db.consent.findMany({ where: { patientId, type: { in: ["TREATMENT", "RECORD_SHARING"] } }, orderBy: { createdAt: "desc" } });
  return { rows, treatment: consentState(rows, "TREATMENT"), sharing: consentState(rows, "RECORD_SHARING") };
}

export async function loadClinicalRecord(actor: ClinicalActor, patientId: string) {
  const patient = await db.patient.findUniqueOrThrow({ where: { id: patientId }, select: { id: true, patientCode: true, firstName: true, lastName: true, dob: true, gender: true, sex: true } });
  const consents = await consentsFor(patientId);
  const me = actor.doctor?.id ?? "";
  const sees = (doctorId: string) => actor.kind === "BREAK_GLASS" || visibleToDoctor(doctorId, me, consents.sharing.granted);

  const [entries, consultations, recs, plans, followUps, assignments, doctors, docs] = await Promise.all([
    db.caseEntry.findMany({ where: { patientId }, orderBy: { createdAt: "desc" } }),
    db.careConsultation.findMany({ where: { patientId }, orderBy: [{ date: "desc" }, { time: "desc" }] }),
    db.carePrescription.findMany({ where: { patientId }, orderBy: [{ number: "desc" }, { version: "desc" }] }),
    db.treatmentPlan.findMany({ where: { patientId }, orderBy: { version: "desc" } }),
    db.careFollowUp.findMany({ where: { patientId }, orderBy: { dueDate: "asc" } }),
    db.patientCareAssignment.findMany({ where: { patientId }, orderBy: { createdAt: "desc" } }),
    db.doctor.findMany({ select: { id: true, user: { select: { name: true } } } }),
    db.careDocument.findMany({ where: { patientId }, orderBy: { createdAt: "desc" } }),
  ]);
  const doctorName = new Map(doctors.map((d) => [d.id, d.user.name]));
  const hidden = { entries: 0, consultations: 0, recommendations: 0, plans: 0, followUps: 0, documents: 0 };
  const keep = <T extends { doctorId: string }>(rows: T[], k: keyof typeof hidden) => rows.filter((r) => (sees(r.doctorId) ? true : (hidden[k]++, false)));

  const caseEntries = keep(entries, "entries").map((e) => ({ ...e, body: unseal<EntryBody>(e.bodyEnc), by: doctorName.get(e.doctorId) ?? "" }));
  const improvement = improvementSummary(caseEntries.filter((e) => e.kind === "IMPROVEMENT" && e.body?.level).map((e) => ({ level: e.body!.level!, at: e.createdAt })));
  return {
    patient, consents, me, doctorName, hidden, improvement,
    caseEntries,
    consultations: keep(consultations, "consultations").map((c) => ({ ...c, notes: unseal<ConsultationNotes>(c.notesEnc), flags: JSON.parse(c.safetyFlags || "[]") as string[], by: doctorName.get(c.doctorId) ?? "" })),
    recommendations: keep(recs, "recommendations").map((r) => ({ ...r, body: unseal<RecommendationBody>(r.bodyEnc), amendReason: r.amendReasonEnc ? openText(r.amendReasonEnc) : "", by: doctorName.get(r.doctorId) ?? "" })),
    plans: keep(plans, "plans").map((p) => ({ ...p, body: unseal<PlanBody>(p.bodyEnc), reason: p.changeReasonEnc ? openText(p.changeReasonEnc) : "", statusReason: p.statusReasonEnc ? openText(p.statusReasonEnc) : "", by: doctorName.get(p.doctorId) ?? "" })),
    followUps: keep(followUps, "followUps").map((f) => ({ ...f, purpose: f.purposeEnc ? openText(f.purposeEnc) : "", outcome: f.outcomeEnc ? openText(f.outcomeEnc) : "", by: doctorName.get(f.doctorId) ?? "" })),
    documents: docs.filter((d) => actor.kind === "BREAK_GLASS" || documentVisibleToDoctor(d.doctorId, me, consents.sharing.granted) || (hidden.documents++, false))
      .map((d) => ({ id: d.id, category: d.category, title: openText(d.titleEnc) ?? "", version: d.version, replaced: d.replaced, mimeType: d.mimeType, sizeBytes: d.sizeBytes, createdAt: d.createdAt, byPatient: !d.doctorId, by: d.doctorId ? doctorName.get(d.doctorId) ?? "" : "" })),
    assignments: assignments.map((a) => ({ ...a, reason: a.reasonEnc ? openText(a.reasonEnc) : "", endReason: a.endReasonEnc ? openText(a.endReasonEnc) : "", doctor: doctorName.get(a.doctorId) ?? "" })),
  };
}
export type ClinicalRecord = Awaited<ReturnType<typeof loadClinicalRecord>>;

/** Counts and dates only, for reception, coordinators and admins without a break-glass grant. Never clinical content. */
export async function clinicalStatus(patientId: string): Promise<StatusView> {
  const [consultations, last, openFollowUps, next, activePlan, issued] = await Promise.all([
    db.careConsultation.count({ where: { patientId, status: "COMPLETED" } }),
    db.careConsultation.findFirst({ where: { patientId, status: "COMPLETED" }, orderBy: { date: "desc" }, select: { date: true } }),
    db.careFollowUp.count({ where: { patientId, status: { in: ["DUE", "BOOKED"] } } }),
    db.careFollowUp.findFirst({ where: { patientId, status: { in: ["DUE", "BOOKED"] } }, orderBy: { dueDate: "asc" }, select: { dueDate: true } }),
    db.treatmentPlan.count({ where: { patientId, status: "ACTIVE" } }),
    db.carePrescription.count({ where: { patientId, status: "ISSUED" } }),
  ]);
  return { consultations, lastConsultation: last?.date ?? null, openFollowUps, nextFollowUp: next?.dueDate ?? null, activePlan: activePlan > 0, issuedRecommendations: issued };
}

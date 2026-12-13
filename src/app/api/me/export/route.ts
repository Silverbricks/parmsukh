import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { unseal } from "@/lib/clinical-access";
import { healthDataReady, openText } from "@/lib/secure-data";

// Patient data export (SRS v3 §12, v1.3). Includes records from before v1.3 (case history, consultation summaries,
// prescriptions), which the app no longer shows, so patients keep access to them. Practitioner private notes are excluded.
// Clinical Management (2026-12-13) records are added under `care`, matching what My care shows (no practitioner notes).
export async function GET() {
  const s = await getSession();
  if (!s || s.role !== "PATIENT") return new NextResponse("Unauthorised", { status: 401 });
  const p = await db.patient.findUnique({
    where: { userId: s.uid },
    include: {
      medicalHistory: true, complaints: true, consents: true, followUps: true,
      family: { select: { firstName: true, lastName: true, dob: true, relationship: true, active: true } },
      documents: { select: { title: true, kind: true, fileName: true, createdAt: true } },
      consultations: {
        where: { status: "COMPLETED", summaryApproved: true },
        select: { number: true, system: true, mode: true, completedAt: true, mainComplaint: true, patientSummary: true, referral: true, followUpDate: true },
      },
      prescriptions: { where: { approved: true }, include: { items: true } },
      appointments: { select: { ref: true, date: true, time: true, status: true, system: true, mode: true, fee: true, paymentStatus: true } },
    },
  });
  const orders = await db.order.findMany({ where: { userId: s.uid }, include: { items: true } });
  const care = p ? await careExport(p.id) : null;
  await audit(s, "DATA_EXPORT", "Patient", p?.id);
  return new NextResponse(JSON.stringify({ exportedAt: new Date().toISOString(), patient: p, orders, care }, null, 2), {
    headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="parmsukh-${p?.patientCode}.json"`, "Cache-Control": "no-store" },
  });
}

async function careExport(patientId: string) {
  const ready = healthDataReady();
  const open = (v: string) => (ready && v ? openText(v) : null);
  const [consultations, recs, plans, followUps, entries, docs] = await Promise.all([
    db.careConsultation.findMany({ where: { patientId }, select: { number: true, date: true, time: true, mode: true, status: true } }),
    db.carePrescription.findMany({ where: { patientId, status: "ISSUED", shared: true } }),
    db.treatmentPlan.findMany({ where: { patientId }, orderBy: { createdAt: "asc" } }),
    db.careFollowUp.findMany({ where: { patientId } }),
    db.caseEntry.findMany({ where: { patientId, kind: "IMPROVEMENT" }, select: { bodyEnc: true, createdAt: true } }),
    db.careDocument.findMany({ where: { patientId }, select: { titleEnc: true, category: true, version: true, replaced: true, createdAt: true } }),
  ]);
  return {
    consultations,
    recommendations: recs.map((r) => ({ number: r.number, version: r.version, kind: r.kind, system: r.system, issuedAt: r.issuedAt, details: ready ? unseal(r.bodyEnc) : null })),
    treatmentPlans: plans.map((p) => ({ version: p.version, status: p.status, createdAt: p.createdAt, details: ready ? unseal(p.bodyEnc) : null, changeReason: open(p.changeReasonEnc), statusReason: open(p.statusReasonEnc), statusChangedAt: p.statusChangedAt })),
    followUps: followUps.map((f) => ({ dueDate: f.dueDate, status: f.status, purpose: open(f.purposeEnc) })),
    improvement: entries.map((e) => ({ at: e.createdAt, level: ready ? unseal<{ level?: string }>(e.bodyEnc)?.level ?? null : null })),
    documents: docs.map((d) => ({ title: open(d.titleEnc), category: d.category, version: d.version, replaced: d.replaced, uploadedAt: d.createdAt })),
  };
}

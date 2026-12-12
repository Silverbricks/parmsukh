import "server-only";
import { notFound, redirect } from "next/navigation";
import { db } from "./db";
import { getSession } from "./auth";
import { audit } from "./audit";
import { can } from "./rbac";
import { healthDataReady, openText, sealText } from "./secure-data";
import { hasPermission, type PractitionerPermission } from "./practitioner-rules";
import type { SessionPayload } from "./session";

/**
 * Who may open a patient's clinical record (Manage Patients decisions, 2026-12-12):
 *  - the treating practitioner: assigned to the patient, or holding a non-cancelled booking with them, AND holding the
 *    permission for that part of the record (clinical permissions need verified + approved + active, see practitioner-rules);
 *  - a Super Admin only through a break-glass grant (reason recorded, time-limited, audited);
 *  - nobody else: reception, coordinators and clinic admins see status only (dates, counts), never clinical content.
 * Every read and write is audited with action CLINICAL_*.
 */

export const BREAK_GLASS_MINUTES = 60;

export type ClinicalActor = {
  session: SessionPayload;
  kind: "PRACTITIONER" | "BREAK_GLASS";
  doctor: Awaited<ReturnType<typeof db.doctor.findUnique>> | null;
  /** Where links in shared clinical screens point. */
  base: string;
  can: (p: PractitionerPermission) => boolean;
};

export async function isTreating(doctorId: string, patientId: string) {
  const [a, b] = await Promise.all([
    db.patientCareAssignment.findFirst({ where: { doctorId, patientId, active: true }, select: { id: true } }),
    db.appointment.findFirst({ where: { doctorId, patientId, status: { not: "CANCELLED" } }, select: { id: true } }),
  ]);
  return !!(a || b);
}

export async function activeGrant(userId: string, patientId: string) {
  return db.clinicalAccessGrant.findFirst({ where: { userId, patientId, expiresAt: { gt: new Date() } }, orderBy: { expiresAt: "desc" } });
}

/** The practitioner's patients: assigned, or with a booking that is not cancelled. */
export async function treatingPatientIds(doctorId: string) {
  const [a, b] = await Promise.all([
    db.patientCareAssignment.findMany({ where: { doctorId, active: true }, select: { patientId: true } }),
    db.appointment.findMany({ where: { doctorId, patientId: { not: null }, status: { not: "CANCELLED" } }, select: { patientId: true }, distinct: ["patientId"] }),
  ]);
  return [...new Set([...a.map((x) => x.patientId), ...b.map((x) => x.patientId!)])];
}

/**
 * Opens a patient's clinical record for the signed-in user, or stops the request (sign-in page, or 404 so the record's
 * existence is not revealed). `need` is the permission for the part being opened.
 */
export async function requireClinical(patientId: string, need: PractitionerPermission, where: "practitioner" | "admin"): Promise<ClinicalActor> {
  const s = await getSession();
  if (!s) redirect("/staff-login");
  const user = await db.user.findUnique({ where: { id: s.uid }, select: { active: true } });
  if (!user?.active) redirect("/staff-login");
  if (!healthDataReady()) throw new Error("HEALTH_DATA_KEY is not set");
  if (where === "practitioner") {
    if (s.role !== "DOCTOR") redirect("/staff-login");
    const doctor = await db.doctor.findUnique({ where: { userId: s.uid } });
    if (!doctor || !doctor.active || !hasPermission(doctor, need) || !(await isTreating(doctor.id, patientId))) {
      await audit(s, "CLINICAL_ACCESS_DENIED", "Patient", patientId, { need });
      notFound();
    }
    return { session: s, kind: "PRACTITIONER", doctor, base: "/practitioner/patients", can: (p) => hasPermission(doctor, p) };
  }
  if (s.role !== "SUPER_ADMIN" || !(await activeGrant(s.uid, patientId))) {
    if (s.role && can(s.role, "admin:access")) await audit(s, "CLINICAL_ACCESS_DENIED", "Patient", patientId, { need });
    redirect(`/admin/manage-patients/${patientId}`);
  }
  // Break-glass: read-only view of everything (no prescribing, no notes – a Super Admin is not the treating practitioner).
  return { session: s, kind: "BREAK_GLASS", doctor: null, base: "/admin/manage-patients", can: () => false };
}

export async function clinicalAudit(actor: ClinicalActor, action: string, patientId: string, meta?: Record<string, unknown>) {
  await audit(actor.session, `CLINICAL_${action}`, "Patient", patientId, { ...meta, ...(actor.kind === "BREAK_GLASS" ? { breakGlass: true } : {}) });
}

export async function openBreakGlass(s: SessionPayload, patientId: string, reason: string) {
  const g = await db.clinicalAccessGrant.create({ data: { patientId, userId: s.uid, reasonEnc: sealText(reason), expiresAt: new Date(Date.now() + BREAK_GLASS_MINUTES * 60_000) } });
  await audit(s, "CLINICAL_BREAK_GLASS", "Patient", patientId, { grant: g.id, minutes: BREAK_GLASS_MINUTES });
  return g;
}

/** Sealed JSON helpers for clinical rows. A value that cannot be opened reads as null (never as garbage). */
export const seal = (v: unknown) => sealText(JSON.stringify(v));
export function unseal<T>(v: string | null | undefined): T | null {
  if (!v) return null;
  const raw = openText(v);
  if (!raw) return null;
  try { return JSON.parse(raw) as T; } catch { return null; }
}

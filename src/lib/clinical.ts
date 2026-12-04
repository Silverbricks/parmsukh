import "server-only";
import type { Patient } from "@prisma/client";
import { db } from "./db";

/**
 * Doctor-specific patient access (SRS v3 §12): a practitioner may open a patient's clinical record
 * only if they have an appointment or consultation with that patient, or registered the patient themselves.
 */
export async function doctorCanAccessPatient(doctorId: string, doctorUserId: string, patientId: string) {
  const [appt, consult, patient] = await Promise.all([
    db.appointment.findFirst({ where: { doctorId, patientId }, select: { id: true } }),
    db.consultation.findFirst({ where: { doctorId, patientId }, select: { id: true } }),
    db.patient.findUnique({ where: { id: patientId }, select: { createdById: true } }),
  ]);
  return !!appt || !!consult || patient?.createdById === doctorUserId;
}

/**
 * Find the patient record for a mobile number, or create one (one patient per mobile – no duplicates).
 * Mobile numbers are not verified, so an existing record is only re-used when the caller has proven the
 * same person: the record's email matches the verified email, or the mobile itself was verified
 * (legacy SMS bookings / confirmed by clinic staff). Otherwise returns { conflict } and links nothing.
 */
export async function findOrCreatePatientByMobile(
  mobile: string,
  proof: { verifiedEmail?: string | null; mobileVerified?: boolean },
  data: { firstName: string; lastName?: string; email?: string | null; dob?: string | null },
  createdById?: string,
): Promise<{ patient: Patient; conflict?: undefined } | { patient?: undefined; conflict: Patient }> {
  const existing = await db.patient.findUnique({ where: { mobile } });
  if (existing) {
    const sameEmail = !!proof.verifiedEmail && existing.email?.trim().toLowerCase() === proof.verifiedEmail;
    return sameEmail || proof.mobileVerified ? { patient: existing } : { conflict: existing };
  }
  const { nextPatientCode } = await import("./ids");
  const patient = await db.patient.create({
    data: {
      patientCode: await nextPatientCode(), mobile, firstName: data.firstName, lastName: data.lastName ?? "",
      email: data.email ?? null, dob: data.dob ?? null, createdById: createdById ?? null,
    },
  });
  return { patient };
}

/** Link guest bookings and guest orders made with this verified email to the patient account. */
export async function linkGuestRecords(patientId: string, userId: string, verifiedEmail: string) {
  const a = await db.appointment.updateMany({ where: { patientId: null, guestEmail: verifiedEmail, emailVerified: true }, data: { patientId } });
  const o = await db.order.updateMany({ where: { userId: null, email: verifiedEmail, emailVerified: true, isGuest: true }, data: { userId, patientId } });
  return { appointments: a.count, orders: o.count };
}

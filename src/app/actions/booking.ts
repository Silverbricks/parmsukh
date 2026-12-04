"use server";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession, requirePatient } from "@/lib/auth";
import { availableSlots, slotKey } from "@/lib/slots";
import { normaliseEmail, normaliseMobile, verifyOtp } from "@/lib/otp";
import { bookingRef } from "@/lib/ids";
import { evaluateSafety } from "@/lib/safety";
import { couponDiscount, findCoupon } from "@/lib/pricing";
import { audit } from "@/lib/audit";
import { APPT_INCLUDE, bookingLive, describe, emailAboutAppointment } from "@/lib/appointments";
import { isBookable, patientChangeProblem } from "@/lib/practitioners";
import { MODES, SERVICES, SYSTEMS } from "@/lib/constants";
import { istNow, str } from "@/lib/format";
import type { FormState } from "./auth";

/**
 * Appointment booking (SRS v1.3): natural healthcare practitioners and physiotherapists, booking only.
 * Only verified, approved and active practitioners can be booked, only for the categories they offer, and only
 * where the country's booking switch is on. Payment is at the clinic until an online provider is tested.
 */

export async function getSlots(doctorId: string, date: string) {
  return availableSlots(doctorId, date);
}

export async function previewCoupon(code: string, fee: number) {
  const c = await findCoupon(code, "CONSULTATION");
  if (!c) return { ok: false, discount: 0 };
  return { ok: true, discount: couponDiscount(fee, c) };
}

export type BookingState =
  | null
  | { error: string }
  | { ok: true; ref: string; date: string; time: string; doctor: string; mode: string; total: number; requested: boolean; safety: string[]; guest: boolean; place: string };

const isUnique = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";

export async function bookAppointment(_: BookingState, fd: FormData): Promise<BookingState> {
  const s = await getSession();
  const doctorId = str(fd, "doctorId"), date = str(fd, "date"), time = str(fd, "time");
  const system = str(fd, "system"), service = str(fd, "service"), mode = str(fd, "mode");
  const concern = str(fd, "concern").slice(0, 500);

  if (!(system in SYSTEMS) || !(service in SERVICES) || !(mode in MODES)) return { error: "Please complete all booking steps." };
  if (mode !== "IN_PERSON" && fd.get("teleconsent") !== "on") return { error: "Please accept the consent for online or telephone appointments." };
  const doctor = await db.doctor.findUnique({ where: { id: doctorId }, include: { user: true, locations: { where: { active: true } } } });
  if (!doctor || !isBookable(doctor)) return { error: "This practitioner is not available for booking." };
  if (!doctor.systems.split(",").includes(system)) return { error: "This practitioner does not offer that type of appointment." };
  if (!(await bookingLive(doctor.countryCode, system))) return { error: "Online booking for this service is not available in this country yet." };
  if ((mode === "ONLINE" && !doctor.onlineAvailable) || (mode === "IN_PERSON" && !doctor.inPersonAvailable) || (mode === "PHONE" && !doctor.phoneAvailable))
    return { error: "This appointment type is not offered by the selected practitioner." };
  let locationId: string | null = null;
  if (mode === "IN_PERSON") {
    const loc = doctor.locations.find((l) => l.id === str(fd, "locationId")) ?? (doctor.locations.length === 1 ? doctor.locations[0] : undefined);
    if (!loc) return { error: "Choose the clinic location." };
    locationId = loc.id;
  }
  if (!(await availableSlots(doctorId, date)).includes(time)) return { error: "That time is no longer available. Please choose another." };

  // Who is booking, and for whom
  let patientId: string | null = null, guestName: string | null = null, guestMobile: string | null = null, guestEmail: string | null = null;
  let mobileVerified = false, emailVerified = false, familyMemberId: string | null = null;
  if (s?.role === "PATIENT") {
    const p = await db.patient.findUnique({ where: { userId: s.uid } });
    if (!p) return { error: "Patient profile not found." };
    patientId = p.id; mobileVerified = true;
    const fm = str(fd, "familyMemberId");
    if (fm) {
      const member = await db.familyMember.findFirst({ where: { id: fm, patientId: p.id, active: true } });
      if (!member) return { error: "Choose who the appointment is for." };
      familyMemberId = member.id;
    }
  } else {
    const mobile = normaliseMobile(str(fd, "mobile"));
    const email = normaliseEmail(str(fd, "email"));
    guestName = str(fd, "name");
    if (!guestName) return { error: "Please enter your name." };
    if (!mobile) return { error: "Please enter a valid mobile number." };
    if (!email) return { error: "Please enter a valid email address." };
    const v = await verifyOtp(email, "GUEST_BOOKING", str(fd, "otp"));
    if (!v.ok) return { error: v.error };
    guestMobile = mobile; guestEmail = email; emailVerified = true;
  }

  const fee = service === "FOLLOW_UP" && doctor.followUpFee ? doctor.followUpFee : doctor.fee;
  const coupon = await findCoupon(str(fd, "coupon"), "CONSULTATION");
  const discount = couponDiscount(fee, coupon);
  const safety = evaluateSafety({ text: concern }).map((r) => r.id);
  const requested = doctor.bookingMode === "REQUEST";

  let appt;
  try {
    appt = await db.appointment.create({
      data: {
        ref: bookingRef(), doctorId, patientId, guestName, guestMobile, guestEmail, mobileVerified, emailVerified, familyMemberId, locationId,
        system, service, mode, date, time, slotKey: slotKey(doctorId, date, time),
        status: requested ? "REQUESTED" : "CONFIRMED", concern, fee, discount, couponCode: coupon?.code ?? null,
        paymentMethod: "PAY_AT_CLINIC", paymentStatus: "PENDING",
      },
      include: APPT_INCLUDE,
    });
  } catch (e) {
    // The unique slot key guarantees two people cannot book the same practitioner at the same time.
    if (isUnique(e)) return { error: "Sorry – that time was just booked by someone else. Please choose another." };
    throw e;
  }
  await emailAboutAppointment(appt, requested ? "Booking request received" : "Booking confirmed",
    requested ? `we have sent your request for a ${describe(appt)}. The practitioner will accept or decline it, and we will email you.` : `your ${describe(appt)} is confirmed.`);
  await audit(s, "APPOINTMENT_BOOKED", "Appointment", appt.id, { guest: !patientId, requested });
  const place = appt.location ? `${appt.location.name}, ${appt.location.address}, ${appt.location.city}` : MODES[mode as keyof typeof MODES];
  return { ok: true, ref: appt.ref, date, time, doctor: doctor.user.name, mode: MODES[mode as keyof typeof MODES], total: fee - discount, requested, safety, guest: !patientId, place };
}

async function myAppointment(id: string) {
  const { session, patient } = await requirePatient();
  const a = await db.appointment.findFirst({ where: { id, patientId: patient.id }, include: APPT_INCLUDE });
  return { session, patient, a };
}

export async function cancelMyAppointment(_: FormState, fd: FormData): Promise<FormState> {
  const { session, a } = await myAppointment(str(fd, "id"));
  if (!a) return { error: "Booking not found." };
  const problem = patientChangeProblem(a, istNow(), "CANCEL");
  if (problem) return { error: problem };
  const r = await db.appointment.updateMany({
    where: { id: a.id, status: { in: ["REQUESTED", "CONFIRMED"] } },
    data: { status: "CANCELLED", slotKey: null, cancelReason: "Cancelled by patient", paymentStatus: a.paymentStatus === "PAID" ? "REFUND_REQUESTED" : a.paymentStatus },
  });
  if (r.count !== 1) return { error: "This booking has already changed. Please refresh the page." };
  await audit(session, "APPOINTMENT_CANCELLED", "Appointment", a.id, { by: "PATIENT" });
  await emailAboutAppointment(a, "Booking cancelled", `your ${describe(a)} has been cancelled.`);
  revalidatePath("/dashboard/appointments");
  return { message: "Booking cancelled." };
}

export async function rescheduleMyAppointment(_: FormState, fd: FormData): Promise<FormState> {
  const { session, a } = await myAppointment(str(fd, "id"));
  if (!a) return { error: "Booking not found." };
  const problem = patientChangeProblem(a, istNow(), "RESCHEDULE");
  if (problem) return { error: problem };
  const date = str(fd, "date"), time = str(fd, "time");
  if (!(await availableSlots(a.doctorId, date)).includes(time)) return { error: "That time is not available. Please choose another." };
  try {
    // Guarded on the current status and reschedule count: the slot key is unique, so a taken slot fails here.
    const r = await db.appointment.updateMany({
      where: { id: a.id, status: a.status, rescheduleCount: a.rescheduleCount },
      data: {
        date, time, slotKey: slotKey(a.doctorId, date, time), rescheduleCount: { increment: 1 }, reminderSentAt: null,
        status: a.doctor.bookingMode === "REQUEST" ? "REQUESTED" : a.status,
      },
    });
    if (r.count !== 1) return { error: "This booking has already changed. Please refresh the page." };
  } catch (e) {
    if (isUnique(e)) return { error: "That time was just booked by someone else. Please choose another." };
    throw e;
  }
  const updated = await db.appointment.findUniqueOrThrow({ where: { id: a.id }, include: APPT_INCLUDE });
  await audit(session, "APPOINTMENT_RESCHEDULED", "Appointment", a.id, { by: "PATIENT", date, time });
  await emailAboutAppointment(updated, "Booking rescheduled", `your booking has moved. New details: ${describe(updated)}.${updated.status === "REQUESTED" ? " The practitioner will confirm the new time." : ""}`);
  revalidatePath("/dashboard/appointments");
  return { message: updated.status === "REQUESTED" ? "Rescheduled. The practitioner will confirm the new time." : "Rescheduled." };
}

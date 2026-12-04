import "server-only";
import { db } from "./db";
import { notify } from "./notify";
import { fmtDate, istNow } from "./format";
import { featureLive } from "./countries";
import { MODES, SYSTEM_LABELS } from "./constants";
import { needsReminder, REMINDER_HOURS } from "./practitioners";

/**
 * Booking emails. They carry booking logistics only (reference, practitioner, date, time, place): never the
 * reason for the visit or any other health information (SRS §19).
 */
type ApptForEmail = {
  id: string; ref: string; date: string; time: string; mode: string; system: string; guestEmail: string | null;
  patient: { email: string | null } | null; doctor: { user: { name: string } };
  location?: { name: string; address: string; city: string } | null; familyMember?: { firstName: string } | null;
};

export function describe(a: ApptForEmail) {
  const where = a.mode === "IN_PERSON" && a.location ? ` at ${a.location.name}, ${a.location.address}, ${a.location.city}` : ` (${MODES[a.mode as keyof typeof MODES] ?? a.mode})`;
  const forWhom = a.familyMember ? ` for ${a.familyMember.firstName}` : "";
  return `${SYSTEM_LABELS[a.system] ?? a.system} appointment ${a.ref}${forWhom} with ${a.doctor.user.name} on ${fmtDate(a.date)} at ${a.time}${where}`;
}

export async function emailAboutAppointment(a: ApptForEmail, subject: string, message: string) {
  const email = a.patient?.email ?? a.guestEmail;
  if (!email) return;
  await notify({ email, channel: "EMAIL", subject, message: `PARMSUKH: ${message}` });
}

export const APPT_INCLUDE = { patient: { select: { email: true } }, doctor: { include: { user: { select: { name: true } } } }, location: true, familyMember: { select: { firstName: true } } } as const;

/** Practitioner booking categories need the matching country switch: physiotherapy and natural practitioner booking are separate. */
export async function bookingLive(countryCode: string, system: string) {
  return featureLive(countryCode, system === "PHYSIOTHERAPY" ? "physioEnabled" : "bookingEnabled");
}

/**
 * Sends reminders for confirmed appointments in the next 24 hours. Each appointment is claimed with a guarded
 * update before the email goes out, so two server instances can never send the same reminder twice.
 */
export async function sendDueReminders() {
  const now = istNow();
  const until = new Date(Date.parse(`${now.date}T00:00:00Z`) + 2 * 86_400_000).toISOString().slice(0, 10);
  const candidates = await db.appointment.findMany({
    where: { status: "CONFIRMED", reminderSentAt: null, date: { gte: now.date, lte: until } }, include: APPT_INCLUDE, take: 200,
  });
  let sent = 0;
  for (const a of candidates) {
    if (!needsReminder(a, now)) continue;
    const claimed = await db.appointment.updateMany({ where: { id: a.id, reminderSentAt: null, status: "CONFIRMED" }, data: { reminderSentAt: new Date() } });
    if (claimed.count !== 1) continue;
    await emailAboutAppointment(a, "Appointment reminder", `reminder: your ${describe(a)}. To cancel or reschedule, use your dashboard or the link in your booking email, or contact the practitioner.`);
    sent++;
  }
  return { sent, windowHours: REMINDER_HOURS };
}

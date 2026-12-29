import "server-only";
import { db } from "./db";
import { notify } from "./notify";
import { fmtDate, istNow } from "./format";
import { featureLive } from "./countries";
import { MODES, SYSTEM_LABELS } from "./constants";
import { needsReminder, REMINDER_HOURS } from "./practitioners";
import { emailLang } from "./email";
import { EMAIL_EN, type EmailLang } from "./email-templates";
import { LOCALES, isLocale } from "@/i18n/config";
import { audit } from "./audit";
import { addressVisible } from "./location-privacy";

/**
 * Booking emails. They carry booking logistics only (reference, practitioner, date, time, place): never the
 * reason for the visit or any other health information (SRS §19).
 */
type ApptForEmail = {
  id: string; ref: string; date: string; time: string; mode: string; status?: string; system: string; guestEmail: string | null;
  patient: { email: string | null; user?: { locale: string | null } | null } | null; doctor: { user: { name: string } };
  location?: { name: string; address: string; city: string } | null; familyMember?: { firstName: string } | null;
};

/** One-line booking summary, in the language of `l` (English by default). */
export function describe(a: ApptForEmail, l: EmailLang = EMAIL_EN) {
  const { t } = l;
  const intl = isLocale(l.lang) ? LOCALES[l.lang].intl : "en-IN";
  // The street address only after the practitioner's approval; before that, name and city (SRS-PAR-BOOK-001 §4).
  const where = a.mode === "IN_PERSON" && a.location
    ? addressVisible(a) ? t("notifications.appt.at", { place: a.location.name, address: a.location.address, city: a.location.city }) : t("notifications.appt.atCity", { place: a.location.name, city: a.location.city })
    : t("notifications.appt.mode", { mode: t.label("labels.mode", a.mode, MODES[a.mode as keyof typeof MODES] ?? a.mode) });
  const forWhom = a.familyMember ? t("notifications.appt.forWhom", { name: a.familyMember.firstName }) : "";
  return t("notifications.appt.describe", {
    system: t.label("labels.system", a.system, SYSTEM_LABELS[a.system] ?? a.system), ref: a.ref, forWhom, name: a.doctor.user.name,
    date: fmtDate(a.date, intl), time: a.time, where,
  });
}

/**
 * The patient's language for booking emails (SRS LANG-010): their saved User.locale; English for guests and
 * anyone without a saved language. Use it to write subject/message, then pass l.lang to emailAboutAppointment.
 */
export const appointmentLang = (a: ApptForEmail) => emailLang(a.patient?.user?.locale);

/** subject/message must be in the language given by `locale` (English when omitted). */
export async function emailAboutAppointment(a: ApptForEmail, subject: string, message: string, locale?: string | null) {
  const email = a.patient?.email ?? a.guestEmail;
  if (!email) return;
  await notify({ email, channel: "EMAIL", subject, message: `PARMSUKH: ${message}`, locale, category: "APPOINTMENTS" });
}

export type ApptEmailKind = "confirmed" | "requested" | "cancelled" | "cancelledByClinic" | "cancelledByPractitioner" | "rescheduled" | "declined";
const SUBJECT: Record<ApptEmailKind, string> = {
  confirmed: "confirmedSubject", requested: "requestedSubject", cancelled: "cancelledSubject", cancelledByClinic: "cancelledSubject",
  cancelledByPractitioner: "cancelledSubject", rescheduled: "rescheduledSubject", declined: "declinedSubject",
};
/** Booking status email in the patient's language (logistics only, never health information). */
export async function sendAppointmentEmail(a: ApptForEmail, kind: ApptEmailKind, o: { reason?: string | null; note?: string; needsConfirm?: boolean } = {}) {
  const l = await appointmentLang(a);
  const vars = {
    appointment: describe(a, l), note: o.note ?? "",
    reason: o.reason ? l.t("notifications.appt.clinicReason", { reason: o.reason }) : "",
    confirm: o.needsConfirm ? l.t("notifications.appt.needsConfirm") : "",
  };
  await emailAboutAppointment(a, l.t(`notifications.appt.${SUBJECT[kind]}`), l.t(`notifications.appt.${kind}`, vars), l.lang);
  if (a.location && addressVisible(a)) await recordLocationDisclosure(a.id, "EMAIL");
}

/**
 * Records, once per appointment, that the location's full address was shown or sent to its patient
 * (SRS-PAR-BOOK-001 §4, audit LOCATION_DISCLOSED). The guarded update makes it a single entry.
 */
export async function recordLocationDisclosure(appointmentId: string, via: "EMAIL" | "ACCOUNT") {
  const r = await db.appointment.updateMany({ where: { id: appointmentId, locationDisclosedAt: null }, data: { locationDisclosedAt: new Date() } });
  if (r.count) await audit(null, "LOCATION_DISCLOSED", "Appointment", appointmentId, { via });
}

export const APPT_INCLUDE = { patient: { select: { email: true, user: { select: { locale: true } } } }, doctor: { include: { user: { select: { name: true } } } }, location: true, familyMember: { select: { firstName: true } } } as const;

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
    const l = await appointmentLang(a);
    await emailAboutAppointment(a, l.t("notifications.appt.reminderSubject"), l.t("notifications.appt.reminderMessage", { appointment: describe(a, l) }), l.lang);
    sent++;
  }
  return { sent, windowHours: REMINDER_HOURS };
}

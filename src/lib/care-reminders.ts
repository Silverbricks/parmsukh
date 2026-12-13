import "server-only";
import { db } from "./db";
import { notify } from "./notify";
import { addDays, fmtDate, istNow } from "./format";
import { emailLang } from "./email";
import { consentState } from "./clinical-rules";
import { LOCALES, isLocale } from "@/i18n/config";

/** Days before a follow-up's due date when the patient is reminded. */
export const FOLLOW_UP_REMINDER_DAYS = 2;

/**
 * Follow-up reminders (Clinical Management SRS): one email and one in-app message per follow-up that is due within
 * FOLLOW_UP_REMINDER_DAYS, only while the patient's treatment consent is current. The message gives the date and the
 * practitioner's name only: never the purpose or any clinical detail. Each follow-up is claimed with a guarded update
 * first, so two server instances never send the same reminder. Returns counts only (nothing about patients is logged).
 */
export async function sendFollowUpReminders(today = istNow().date) {
  const due = await db.careFollowUp.findMany({
    where: { status: { in: ["DUE", "BOOKED"] }, reminderSentAt: null, dueDate: { gte: today, lte: addDays(today, FOLLOW_UP_REMINDER_DAYS) } },
    select: { id: true, patientId: true, doctorId: true, dueDate: true }, take: 200,
  });
  let sent = 0;
  for (const f of due) {
    const [patient, consents, doctor] = await Promise.all([
      db.patient.findUnique({ where: { id: f.patientId }, select: { email: true, userId: true, user: { select: { locale: true } } } }),
      db.consent.findMany({ where: { patientId: f.patientId, type: "TREATMENT" }, select: { type: true, granted: true, version: true, createdAt: true } }),
      db.doctor.findUnique({ where: { id: f.doctorId }, select: { user: { select: { name: true } } } }),
    ]);
    if (!patient || !consentState(consents, "TREATMENT").current) continue;
    const claimed = await db.careFollowUp.updateMany({ where: { id: f.id, reminderSentAt: null }, data: { reminderSentAt: new Date() } });
    if (claimed.count !== 1) continue;
    const l = await emailLang(patient.user?.locale);
    const intl = isLocale(l.lang) ? LOCALES[l.lang].intl : "en-IN";
    const subject = l.t("notifications.appt.followUpSubject");
    const message = `PARMSUKH: ${l.t("notifications.appt.followUpMessage", { name: doctor?.user.name ?? "", date: fmtDate(f.dueDate, intl) })}`;
    if (patient.userId) await notify({ userId: patient.userId, channel: "IN_APP", subject, message, category: "APPOINTMENTS" });
    if (patient.email) await notify({ email: patient.email, userId: patient.userId ?? undefined, channel: "EMAIL", subject, message, locale: l.lang, category: "APPOINTMENTS" });
    sent++;
  }
  return { sent };
}

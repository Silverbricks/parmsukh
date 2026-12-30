"use server";
import { limited } from "@/lib/rate-limit";
import { randomInt } from "crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession, requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { normaliseEmail, normaliseMobile } from "@/lib/otp";
import { evaluateSafety } from "@/lib/safety";
import { ALL_ENQUIRY_TOPICS, CONTACT_SUBJECT_MAX, tooFast, ENQUIRY_LANGUAGES, ENQUIRY_LIMIT_PER_HOUR, ENQUIRY_MAX_LENGTH, ENQUIRY_SOURCES, ENQUIRY_STATUSES, enquiryProblem, type EnquirySource } from "@/lib/enquiries";
import { COUNTRY_PACKS } from "@/lib/country-packs";
import { removeUpload, storeImageUpload } from "@/lib/files";
import { str } from "@/lib/format";
import { contactDetails } from "@/lib/contact-details";
import type { FormState } from "./auth";
import { getLocale, getT, getTFor } from "@/i18n/server";

/** Translation keys for the English validation text from lib/enquiries (the lib keeps its English). */
const PROBLEM_KEYS: Record<string, string> = {
  "Please enter your name.": "ask.err.name",
  "Please enter a valid email address so we can reply.": "ask.err.email",
  "Mobile number must be 10 digits.": "ask.err.mobile",
  "Choose what your enquiry is about.": "ask.err.topic",
  "Please write a little more about your enquiry.": "ask.err.short",
  "Please agree that we may use your details to reply.": "ask.err.consent",
  "Enter a phone number with 7 to 15 digits, including the country code.": "ask.err.intlPhone",
  "Please add a subject.": "contact.err.subject",
  "Add a phone number so we can call you.": "contact.err.phone",
};

const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const enquiryRef = () => `ENQ-${Array.from({ length: 6 }, () => ALPHA[randomInt(ALPHA.length)]).join("")}`;

export type EnquiryState = null | { error: string; emergency?: boolean } | { ok: true; ref: string; emergency: boolean; source?: string };

/**
 * Public "Ask Parmsukh" form (source "ask") and the Knowledge Centre form (source "knowledge", with country, reply
 * language, optional medicine name and label photo). Guests welcome. The acknowledgement email carries only the
 * reference, never the message.
 */
export async function submitEnquiry(_: EnquiryState, fd: FormData): Promise<EnquiryState> {
  if (str(fd, "website")) return { ok: true, ref: "ENQ-000000", emergency: false }; // honeypot: bots fill hidden fields
  const wait = await limited("enquiry");
  if (wait) return { error: (await getT())("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const s = await getSession();
  const rawMobile = str(fd, "mobile");
  const rawSource = str(fd, "source");
  const source: EnquirySource = (ENQUIRY_SOURCES as readonly string[]).includes(rawSource) ? (rawSource as EnquirySource) : "ask";
  // Contact Us: a form sent faster than a person could fill it is treated like the honeypot (quietly ignored).
  if (source === "contact" && tooFast(Number(str(fd, "startedAt")), Date.now())) return { ok: true, ref: "ENQ-000000", emergency: false };
  const countryRaw = str(fd, "country");
  // The Contact Us form has no country field: a number written with + is then taken as international ("OTHER").
  const country = COUNTRY_PACKS.some((c) => c.code === countryRaw) || countryRaw === "OTHER" ? countryRaw
    : source === "contact" && rawMobile.startsWith("+") ? "OTHER" : "IN";
  const langRaw = str(fd, "language");
  const language = (ENQUIRY_LANGUAGES as readonly string[]).includes(langRaw) ? langRaw : await getLocale();
  const e = {
    name: str(fd, "name").slice(0, 120), email: normaliseEmail(str(fd, "email")),
    mobile: !rawMobile ? "" : country === "IN" ? normaliseMobile(rawMobile) ?? rawMobile : rawMobile.replace(/[\s\-()]/g, "").slice(0, 16),
    country, source,
    topic: str(fd, "topic"), message: str(fd, "message").slice(0, ENQUIRY_MAX_LENGTH + 1), consent: fd.get("consent") === "on",
    subject: str(fd, "subject").slice(0, CONTACT_SUBJECT_MAX), callBack: source === "contact" && str(fd, "reply") === "phone",
  };
  const t = await getT();
  const problem = enquiryProblem(e);
  if (problem) {
    if (problem.startsWith("Please keep your message under")) return { error: t("ask.err.long", { max: ENQUIRY_MAX_LENGTH }) };
    return { error: PROBLEM_KEYS[problem] ? t.maybe(PROBLEM_KEYS[problem]) ?? problem : problem };
  }
  // A message describing an emergency is answered on screen at once: an enquiry form is never the right route.
  const emergency = evaluateSafety({ text: e.message }).some((r) => r.urgency === "EMERGENCY");
  if (emergency && fd.get("confirmNotEmergency") !== "on")
    return { error: t("ask.err.emergency"), emergency: true };
  const since = new Date(Date.now() - 3_600_000);
  if ((await db.enquiry.count({ where: { email: e.email!, createdAt: { gte: since } } })) >= ENQUIRY_LIMIT_PER_HOUR)
    return { error: t("ask.err.limit") };
  // Optional label photo: images only, identifying metadata removed, stored privately (staff-only download).
  let label: { storedName: string; mime: string } | null = null;
  // Knowledge: a medicine label photo. Lifestyle: an optional screenshot (e.g. of content to correct). Images only.
  const photo = source === "ask" ? null : fd.get("labelPhoto");
  if (photo instanceof File && photo.size > 0) {
    const up = await storeImageUpload(photo);
    if ("error" in up) return { error: t("ask.err.photo") };
    label = { storedName: up.storedName, mime: up.mime };
  }
  const patient = s?.role === "PATIENT" ? await db.patient.findUnique({ where: { userId: s.uid }, select: { id: true } }) : null;
  const ref = enquiryRef();
  const row = await db.enquiry.create({
    data: {
      ref, name: e.name, email: e.email!, mobile: e.mobile, topic: e.topic, message: e.message, callBack: e.topic === "CALL_BACK" || e.callBack, patientId: patient?.id ?? null,
      source, country, language, medicineName: source === "knowledge" ? str(fd, "medicineName").slice(0, 120) : "", subject: source === "lifestyle" || source === "contact" ? e.subject : "",
      labelFile: label?.storedName ?? null, labelMime: label?.mime ?? null,
    },
  }).catch((err: unknown) => {
    // A save that fails (e.g. the database is briefly busy) is answered with a clear message; what was typed stays in
    // the form. The error is logged without the visitor's details.
    console.error("enquiry save failed:", err instanceof Error ? err.name : "unknown");
    return null;
  });
  if (!row) {
    await removeUpload(label?.storedName).catch(() => {});
    return { error: t("ask.err.failed", { email: (await contactDetails()).email }) };
  }
  await audit(s, "ENQUIRY_RECEIVED", "Enquiry", row.id, { topic: e.topic, source });
  // In the language the visitor is using the site in. Reference only: never the message itself.
  await notify({ channel: "EMAIL", email: e.email!, subject: t("messages.email.enquirySubject", { ref }),
    message: t("messages.email.enquiry", { name: e.name.split(" ")[0], ref }), locale: language });
  await notify({ channel: "IN_APP", subject: `New enquiry ${ref}`, message: `Topic: ${ALL_ENQUIRY_TOPICS[e.topic as keyof typeof ALL_ENQUIRY_TOPICS]}` });
  return { ok: true, ref, emergency, source };
}

/** Staff: update status and add an internal note. Closed enquiries can be deleted (data minimisation). */
export async function updateEnquiry(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("appointments:manage");
  const id = str(fd, "id"), status = str(fd, "status");
  if (!(status in ENQUIRY_STATUSES)) return { error: (await getT())("messages.enquiryAdmin.chooseStatus") };
  const before = await db.enquiry.findUnique({ where: { id }, select: { status: true, email: true, name: true, ref: true, language: true } });
  const r = await db.enquiry.updateMany({ where: { id }, data: { status, staffNote: str(fd, "staffNote").slice(0, 2000), handledBy: s.uid } });
  if (!r.count || !before) return { error: (await getT())("messages.enquiryAdmin.notFound") };
  await audit(s, "ENQUIRY_UPDATED", "Enquiry", id, { status });
  // Response notification (Lifestyle SRS §16): tells the person the status changed. Reference and status only, never notes.
  if (fd.get("notifyUser") === "on" && before.status !== status) {
    const tl = await getTFor(before.language);
    await notify({ category: "GENERAL", channel: "EMAIL", email: before.email, locale: before.language, subject: tl("messages.email.enquiryUpdateSubject", { ref: before.ref }),
      message: tl("messages.email.enquiryUpdate", { name: before.name.split(" ")[0], ref: before.ref, status: tl.label("labels.enquiryStatus", status, ENQUIRY_STATUSES[status as keyof typeof ENQUIRY_STATUSES]) }) });
  }
  revalidatePath("/admin/enquiries");
  return { message: (await getT())("messages.enquiryAdmin.saved") };
}

export async function deleteEnquiry(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("appointments:manage");
  const id = str(fd, "id");
  const e = await db.enquiry.findFirst({ where: { id, status: "CLOSED" }, select: { labelFile: true } });
  const r = await db.enquiry.deleteMany({ where: { id, status: "CLOSED" } });
  if (r.count) await removeUpload(e?.labelFile);
  if (!r.count) return { error: (await getT())("messages.enquiryAdmin.onlyClosed") };
  await audit(s, "ENQUIRY_DELETED", "Enquiry", id);
  revalidatePath("/admin/enquiries");
  return { message: (await getT())("messages.enquiryAdmin.deleted") };
}

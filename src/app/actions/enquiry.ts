"use server";
import { randomInt } from "crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession, requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { normaliseEmail, normaliseMobile } from "@/lib/otp";
import { evaluateSafety } from "@/lib/safety";
import { ENQUIRY_LIMIT_PER_HOUR, ENQUIRY_MAX_LENGTH, ENQUIRY_STATUSES, ENQUIRY_TOPICS, enquiryProblem } from "@/lib/enquiries";
import { str } from "@/lib/format";
import type { FormState } from "./auth";
import { getLocale, getT } from "@/i18n/server";

/** Translation keys for the English validation text from lib/enquiries (the lib keeps its English). */
const PROBLEM_KEYS: Record<string, string> = {
  "Please enter your name.": "ask.err.name",
  "Please enter a valid email address so we can reply.": "ask.err.email",
  "Mobile number must be 10 digits.": "ask.err.mobile",
  "Choose what your enquiry is about.": "ask.err.topic",
  "Please write a little more about your enquiry.": "ask.err.short",
  "Please agree that we may use your details to reply.": "ask.err.consent",
};

const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const enquiryRef = () => `ENQ-${Array.from({ length: 6 }, () => ALPHA[randomInt(ALPHA.length)]).join("")}`;

export type EnquiryState = null | { error: string; emergency?: boolean } | { ok: true; ref: string; emergency: boolean };

/** Public "Ask Parmsukh" form. Guests welcome. The acknowledgement email carries only the reference, never the message. */
export async function submitEnquiry(_: EnquiryState, fd: FormData): Promise<EnquiryState> {
  if (str(fd, "website")) return { ok: true, ref: "ENQ-000000", emergency: false }; // honeypot: bots fill hidden fields
  const s = await getSession();
  const rawMobile = str(fd, "mobile");
  const e = {
    name: str(fd, "name").slice(0, 120), email: normaliseEmail(str(fd, "email")), mobile: rawMobile ? normaliseMobile(rawMobile) ?? rawMobile : "",
    topic: str(fd, "topic"), message: str(fd, "message").slice(0, ENQUIRY_MAX_LENGTH + 1), consent: fd.get("consent") === "on",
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
  const patient = s?.role === "PATIENT" ? await db.patient.findUnique({ where: { userId: s.uid }, select: { id: true } }) : null;
  const ref = enquiryRef();
  const row = await db.enquiry.create({
    data: { ref, name: e.name, email: e.email!, mobile: e.mobile, topic: e.topic, message: e.message, callBack: e.topic === "CALL_BACK", patientId: patient?.id ?? null },
  });
  await audit(s, "ENQUIRY_RECEIVED", "Enquiry", row.id, { topic: e.topic });
  // In the language the visitor is using the site in. Reference only: never the message itself.
  await notify({ channel: "EMAIL", email: e.email!, subject: t("messages.email.enquirySubject", { ref }),
    message: t("messages.email.enquiry", { name: e.name.split(" ")[0], ref }), locale: await getLocale() });
  await notify({ channel: "IN_APP", subject: `New enquiry ${ref}`, message: `Topic: ${ENQUIRY_TOPICS[e.topic as keyof typeof ENQUIRY_TOPICS]}` });
  return { ok: true, ref, emergency };
}

/** Staff: update status and add an internal note. Closed enquiries can be deleted (data minimisation). */
export async function updateEnquiry(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("appointments:manage");
  const id = str(fd, "id"), status = str(fd, "status");
  if (!(status in ENQUIRY_STATUSES)) return { error: (await getT())("messages.enquiryAdmin.chooseStatus") };
  const r = await db.enquiry.updateMany({ where: { id }, data: { status, staffNote: str(fd, "staffNote").slice(0, 2000), handledBy: s.uid } });
  if (!r.count) return { error: (await getT())("messages.enquiryAdmin.notFound") };
  await audit(s, "ENQUIRY_UPDATED", "Enquiry", id, { status });
  revalidatePath("/admin/enquiries");
  return { message: (await getT())("messages.enquiryAdmin.saved") };
}

export async function deleteEnquiry(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("appointments:manage");
  const id = str(fd, "id");
  const r = await db.enquiry.deleteMany({ where: { id, status: "CLOSED" } });
  if (!r.count) return { error: (await getT())("messages.enquiryAdmin.onlyClosed") };
  await audit(s, "ENQUIRY_DELETED", "Enquiry", id);
  revalidatePath("/admin/enquiries");
  return { message: (await getT())("messages.enquiryAdmin.deleted") };
}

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
  const problem = enquiryProblem(e);
  if (problem) return { error: problem };
  // A message describing an emergency is answered on screen at once: an enquiry form is never the right route.
  const emergency = evaluateSafety({ text: e.message }).some((r) => r.urgency === "EMERGENCY");
  if (emergency && fd.get("confirmNotEmergency") !== "on")
    return { error: "Your message sounds like it may be an emergency. If so, call 112 now. Tick the box below only if it is not an emergency.", emergency: true };
  const since = new Date(Date.now() - 3_600_000);
  if ((await db.enquiry.count({ where: { email: e.email!, createdAt: { gte: since } } })) >= ENQUIRY_LIMIT_PER_HOUR)
    return { error: "You have sent several enquiries in the last hour. We will reply to those first." };
  const patient = s?.role === "PATIENT" ? await db.patient.findUnique({ where: { userId: s.uid }, select: { id: true } }) : null;
  const ref = enquiryRef();
  const row = await db.enquiry.create({
    data: { ref, name: e.name, email: e.email!, mobile: e.mobile, topic: e.topic, message: e.message, callBack: e.topic === "CALL_BACK", patientId: patient?.id ?? null },
  });
  await audit(s, "ENQUIRY_RECEIVED", "Enquiry", row.id, { topic: e.topic });
  await notify({ channel: "EMAIL", email: e.email!, subject: `We received your enquiry ${ref}`,
    message: `Dear ${e.name.split(" ")[0]}, thank you for contacting PARMSUKH. Your reference is ${ref}. We usually reply within one working day. We cannot give medical advice by email: for an emergency call 112.` });
  await notify({ channel: "IN_APP", subject: `New enquiry ${ref}`, message: `Topic: ${ENQUIRY_TOPICS[e.topic as keyof typeof ENQUIRY_TOPICS]}` });
  return { ok: true, ref, emergency };
}

/** Staff: update status and add an internal note. Closed enquiries can be deleted (data minimisation). */
export async function updateEnquiry(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("appointments:manage");
  const id = str(fd, "id"), status = str(fd, "status");
  if (!(status in ENQUIRY_STATUSES)) return { error: "Choose a status." };
  const r = await db.enquiry.updateMany({ where: { id }, data: { status, staffNote: str(fd, "staffNote").slice(0, 2000), handledBy: s.uid } });
  if (!r.count) return { error: "Enquiry not found." };
  await audit(s, "ENQUIRY_UPDATED", "Enquiry", id, { status });
  revalidatePath("/admin/enquiries");
  return { message: "Saved." };
}

export async function deleteEnquiry(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("appointments:manage");
  const id = str(fd, "id");
  const r = await db.enquiry.deleteMany({ where: { id, status: "CLOSED" } });
  if (!r.count) return { error: "Only closed enquiries can be deleted." };
  await audit(s, "ENQUIRY_DELETED", "Enquiry", id);
  revalidatePath("/admin/enquiries");
  return { message: "Deleted." };
}

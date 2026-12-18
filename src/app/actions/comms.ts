"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can } from "@/lib/rbac";
import { str } from "@/lib/format";
import { normaliseEmail } from "@/lib/otp";
import { COMM_CATEGORIES, canEditMessage, variableProblems } from "@/lib/comm-rules";
import { newRef } from "@/lib/stories";
import type { Role } from "@/lib/session";
import type { FormState } from "./auth";
import { getT } from "@/i18n/server";

/**
 * Communication Centre (P3, 18 Dec 2026): individual and group messages that are not marketing (support, account,
 * orders, appointments, general announcements). Marketing goes through campaigns with consent checks instead. Each
 * recipient gets their own email; nobody sees who else received it. Drafts can be edited; sending can be cancelled.
 */
const m = async (key: string, vars?: Record<string, string | number>) => (await getT())(`comms.msg.${key}`, vars);

/** The merge fields available for these messages (order, appointment, blog and unsubscribe values come with campaigns). */
const ALLOWED_VARS = ["first_name", "last_name", "patient_id", "website_url", "support_email"];
const STAFF_ROLES = ["ALL", "SUPER_ADMIN", "DOCTOR_ADMIN", "RECEPTIONIST", "STORE_MANAGER", "ORDER_MANAGER", "CONTENT_REVIEWER", "ENQUIRY_COORDINATOR", "PLATFORM_ADMIN", "VERIFICATION_TEAM", "CONTENT_WRITER", "CONTENT_ADMIN", "SEO_MANAGER", "PRIVACY_OFFICER", "CUSTOMER_SUPPORT", "MARKETING_MANAGER"];

async function readAudience(s: { role: Role }, fd: FormData) {
  const to = str(fd, "to");
  if (to === "ONE") {
    const who = str(fd, "recipient").trim();
    if (/^PAR-[A-Z0-9-]{3,20}$/i.test(who) && !who.includes("@")) {
      if (!can(s.role, "patients:read")) return { problem: "notAllowed" };
      const p = await db.patient.findUnique({ where: { patientCode: who.toUpperCase() }, select: { id: true } });
      return p ? { audience: { type: "PATIENT", patientId: p.id }, kind: "INDIVIDUAL" } : { problem: "noRecipient" };
    }
    const email = normaliseEmail(who);
    const u = email ? await db.user.findUnique({ where: { email }, select: { id: true, role: true, active: true } }) : null;
    if (!u || !u.active) return { problem: "noRecipient" };
    if (u.role === "PATIENT" && !can(s.role, "patients:read")) return { problem: "notAllowed" };
    return { audience: { type: "USER", userId: u.id }, kind: "INDIVIDUAL" };
  }
  if (to === "STAFF") {
    const role = str(fd, "staffRole") || "ALL";
    if (!STAFF_ROLES.includes(role)) return { problem: "audience" };
    return { audience: { type: "STAFF", role }, kind: "BULK" };
  }
  if (to === "PATIENTS") {
    // Every patient with an online account: a platform announcement, for those who run member announcements.
    if (!can(s.role, "notifications:manage")) return { problem: "notAllowed" };
    return { audience: { type: "PATIENTS_WITH_ACCOUNT" }, kind: "BULK" };
  }
  return { problem: "audience" };
}

/** Save a draft (op=draft) or send now (op=send). Editing an existing draft passes its id. */
export async function saveMessage(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("comms:send");
  const channel = str(fd, "channel") || "EMAIL";
  if (channel !== "EMAIL") return { error: await m("channelOff") };
  const category = str(fd, "category");
  if (!(COMM_CATEGORIES as readonly string[]).includes(category)) return { error: await m("category") };
  const subject = str(fd, "subject").slice(0, 150), body = String(fd.get("body") ?? "").trim().slice(0, 5000);
  if (subject.length < 3) return { error: await m("subject") };
  if (body.length < 3) return { error: await m("body") };
  const bad = variableProblems(`${subject}\n${body}`, ALLOWED_VARS);
  if (bad.length) return { error: await m("variables", { names: bad.join(", ") }) };
  const a = await readAudience(s, fd);
  if (a.problem) return { error: await m(a.problem) };
  const data = { channel, category, subject, body, kind: a.kind!, audience: JSON.stringify(a.audience) };
  const id = str(fd, "id");
  let msgId: string;
  if (id) {
    const cur = await db.commMessage.findUnique({ where: { id } });
    if (!cur || !canEditMessage(cur.status) || cur.purpose !== "TRANSACTIONAL") return { error: await m("notDraft") };
    await db.commMessage.update({ where: { id }, data });
    msgId = id;
  } else {
    msgId = (await db.commMessage.create({ data: { ...data, ref: newRef("MSG"), createdById: s.uid } })).id;
  }
  await audit(s, id ? "MESSAGE_DRAFT_UPDATED" : "MESSAGE_DRAFT_CREATED", "CommMessage", msgId, { kind: a.kind, category, audience: (a.audience as { type: string }).type });
  if (str(fd, "op") === "send") {
    const r = await send(s, msgId);
    if (r?.error) return r; // the draft stays, and can be sent from its page later
  }
  revalidatePath("/admin/communications");
  redirect(`/admin/communications/${msgId}`);
}

async function send(s: { uid: string; role: Role }, id: string): Promise<FormState> {
  const { queueMessage } = await import("@/lib/comms");
  const { emailConfigured } = await import("@/lib/email");
  if (!emailConfigured()) return { error: await m("emailOff") };
  const r = await queueMessage(id);
  if ("error" in r) return { error: await m(r.error === "audience" ? "audience" : "notDraft") };
  await audit(s, "MESSAGE_QUEUED", "CommMessage", id, r);
  revalidatePath(`/admin/communications/${id}`);
  revalidatePath("/admin/communications");
  if (!r.queued) return { message: await m("nobody", { skipped: r.skipped }) };
  return { message: await m("queued", { count: r.queued, skipped: r.skipped }) };
}

export async function sendDraft(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("comms:send");
  const msg = await db.commMessage.findUnique({ where: { id: str(fd, "id") }, select: { id: true, purpose: true, audience: true } });
  if (!msg || msg.purpose !== "TRANSACTIONAL") return { error: await m("notDraft") };
  // The audience is checked again for this sender (a patient-wide announcement needs notifications:manage).
  const a = JSON.parse(msg.audience || "{}") as { type?: string };
  if (a.type === "PATIENTS_WITH_ACCOUNT" && !can(s.role, "notifications:manage")) return { error: await m("notAllowed") };
  if (a.type === "PATIENT" && !can(s.role, "patients:read")) return { error: await m("notAllowed") };
  return send(s, msg.id);
}

export async function cancelMessageAction(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("comms:send");
  const id = str(fd, "id");
  const { cancelMessage } = await import("@/lib/comms");
  if (!(await cancelMessage(id, s.uid))) return { error: await m("notCancellable") };
  await audit(s, "MESSAGE_CANCELLED", "CommMessage", id);
  revalidatePath(`/admin/communications/${id}`);
  return { message: await m("cancelled") };
}

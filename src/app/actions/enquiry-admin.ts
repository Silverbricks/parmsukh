"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { str } from "@/lib/format";
import { isEnquiryHandler } from "@/lib/enquiry-staff";
import { ENQUIRY_PRIORITIES, REPLY_MAX, TEMPLATE_NAME_MAX, replyProblem, statusAfter } from "@/lib/enquiries";
import type { FormState } from "./auth";
import { getT, getTFor } from "@/i18n/server";

/**
 * Enquiries inbox L2 (SRS-PAR-BOOK-001 §5): priority and assignment, emailed replies with their history, replies the
 * person sent back (recorded by staff), and reply templates. Every step is checked on the server and audited; the
 * audit entries never hold the reply text.
 */
const done = (id: string) => { revalidatePath("/admin/enquiries"); revalidatePath(`/admin/enquiries/${id}`); };

/** Priority and the staff member it is assigned to ("" = nobody). Only staff holding appointments:manage. */
export async function setEnquiryHandling(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("appointments:manage");
  const t = await getT();
  const id = str(fd, "id"), priority = str(fd, "priority"), to = str(fd, "assignedToId");
  if (!(priority in ENQUIRY_PRIORITIES)) return { error: t("messages.enquiryAdmin.choosePriority") };
  const e = await db.enquiry.findUnique({ where: { id }, select: { id: true, ref: true, status: true, priority: true, assignedToId: true } });
  if (!e) return { error: t("messages.enquiryAdmin.notFound") };
  if (to && !(await isEnquiryHandler(to))) return { error: t("messages.enquiryAdmin.notHandler") };
  const assignee = to || null;
  const reassigned = assignee !== e.assignedToId;
  if (!reassigned && priority === e.priority) return { message: t("messages.enquiryAdmin.saved") };
  const r = await db.enquiry.updateMany({
    where: { id, assignedToId: e.assignedToId, priority: e.priority },
    data: { priority, assignedToId: assignee, ...(reassigned && assignee ? { status: statusAfter("ASSIGNED", e.status) } : {}) },
  });
  if (r.count !== 1) return { error: t("messages.enquiryAdmin.changed") };
  if (priority !== e.priority) await audit(s, "ENQUIRY_PRIORITY", "Enquiry", id, { from: e.priority, to: priority });
  if (reassigned) {
    await audit(s, "ENQUIRY_ASSIGNED", "Enquiry", id, { from: e.assignedToId, to: assignee });
    // The assignee is told in the app: the reference only, never the person's message.
    if (assignee && assignee !== s.uid)
      await notify({ channel: "IN_APP", userId: assignee, subject: t("messages.enquiryAdmin.assignedSubject", { ref: e.ref }), message: t("messages.enquiryAdmin.assignedMessage", { ref: e.ref }) });
  }
  done(id);
  return { message: t("messages.enquiryAdmin.saved") };
}

/** Emails a reply to the person and keeps it in the conversation. A closed enquiry must be reopened first. */
export async function sendEnquiryReply(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("appointments:manage");
  const t = await getT();
  const id = str(fd, "id"), body = String(fd.get("body") ?? "").replace(/\r\n/g, "\n").trim();
  const problem = replyProblem(body);
  if (problem) return { error: problem.startsWith("Keep") ? t("messages.enquiryAdmin.replyLong", { max: REPLY_MAX }) : t("messages.enquiryAdmin.replyEmpty") };
  const e = await db.enquiry.findUnique({ where: { id }, select: { id: true, ref: true, name: true, email: true, language: true, status: true, firstRepliedAt: true } });
  if (!e) return { error: t("messages.enquiryAdmin.notFound") };
  if (e.status === "CLOSED") return { error: t("messages.enquiryAdmin.reopenFirst") };
  const templateId = str(fd, "templateId");
  const template = templateId ? await db.enquiryTemplate.findFirst({ where: { id: templateId }, select: { id: true } }) : null;
  const tl = await getTFor(e.language);
  const sent = (await notify({ channel: "EMAIL", email: e.email, locale: e.language,
    subject: tl("messages.email.enquiryReplySubject", { ref: e.ref }), message: tl("messages.email.enquiryReply", { ref: e.ref, reply: body }) })) as { notificationId?: string } | undefined;
  const now = new Date();
  const m = await db.enquiryMessage.create({
    data: { enquiryId: id, direction: "OUT", channel: "EMAIL", body, authorId: s.uid, templateId: template?.id ?? null, notificationId: sent?.notificationId ?? null },
  });
  await db.enquiry.update({ where: { id }, data: { status: statusAfter("REPLY_SENT", e.status), handledBy: s.uid, ...(e.firstRepliedAt ? {} : { firstRepliedAt: now }) } });
  await audit(s, "ENQUIRY_REPLIED", "Enquiry", id, { messageId: m.id, templateId: template?.id ?? null });
  done(id);
  return { message: t("messages.enquiryAdmin.replySent") };
}

/** Records a reply the person sent back by email or phone (the inbox does not read a mailbox). Reopens the enquiry. */
export async function logEnquiryInbound(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("appointments:manage");
  const t = await getT();
  const id = str(fd, "id"), channel = str(fd, "channel"), body = String(fd.get("body") ?? "").replace(/\r\n/g, "\n").trim();
  if (channel !== "EMAIL" && channel !== "PHONE") return { error: t("messages.enquiryAdmin.chooseChannel") };
  if (replyProblem(body)) return { error: t(body.length > REPLY_MAX ? "messages.enquiryAdmin.replyLong" : "messages.enquiryAdmin.inboundEmpty", { max: REPLY_MAX }) };
  const e = await db.enquiry.findUnique({ where: { id }, select: { status: true } });
  if (!e) return { error: t("messages.enquiryAdmin.notFound") };
  const m = await db.enquiryMessage.create({ data: { enquiryId: id, direction: "IN", channel, body, authorId: s.uid } });
  await db.enquiry.update({ where: { id }, data: { status: statusAfter("INBOUND", e.status) } });
  await audit(s, "ENQUIRY_INBOUND_LOGGED", "Enquiry", id, { messageId: m.id, channel });
  done(id);
  return { message: t("messages.enquiryAdmin.inboundSaved") };
}

/** Creates or edits a reply template (clinic:manage). Retiring hides it from the reply form and keeps it for history. */
export async function saveEnquiryTemplate(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("clinic:manage");
  const t = await getT();
  const id = str(fd, "id"), name = str(fd, "name").slice(0, TEMPLATE_NAME_MAX), body = String(fd.get("body") ?? "").replace(/\r\n/g, "\n").trim();
  const active = fd.get("active") === "on";
  if (!name) return { error: t("messages.enquiryAdmin.templateName") };
  if (replyProblem(body)) return { error: t(body.length > REPLY_MAX ? "messages.enquiryAdmin.replyLong" : "messages.enquiryAdmin.templateBody", { max: REPLY_MAX }) };
  if (id) {
    const r = await db.enquiryTemplate.updateMany({ where: { id }, data: { name, body, active, updatedById: s.uid } });
    if (!r.count) return { error: t("messages.enquiryAdmin.templateMissing") };
  } else {
    await db.enquiryTemplate.create({ data: { name, body, active: true, createdById: s.uid, updatedById: s.uid } });
  }
  await audit(s, id ? "ENQUIRY_TEMPLATE_UPDATED" : "ENQUIRY_TEMPLATE_CREATED", "EnquiryTemplate", id || undefined, { name, active: id ? active : true });
  revalidatePath("/admin/enquiries/templates");
  return { message: t("messages.enquiryAdmin.templateSaved") };
}

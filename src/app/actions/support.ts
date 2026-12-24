"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePatient, requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can } from "@/lib/rbac";
import type { Role } from "@/lib/session";
import { notify } from "@/lib/notify";
import { limited } from "@/lib/rate-limit";
import { str } from "@/lib/format";
import { sealText } from "@/lib/secure-data";
import { RETENTION_KEY, storeAttachments, supportReady, writeMessage } from "@/lib/support";
import { canReply, canSetStatus, isSupportRef, isSupportStatus, messageProblems, statusAfterReply, supportRef, validRetention } from "@/lib/support-rules";
import { getT, getTFor } from "@/i18n/server";
import type { FormState } from "./auth";

// Addendum AD phase 5 (owner decision AD01): support conversations. Bodies, subjects, attachments and file names are
// encrypted (lib/support); nothing is sent to an AI provider (AD-M9). Emails and notifications carry no message text.

const say = async (k: string) => (await getT())(`support.msg.${k}`);
const filesOf = (fd: FormData) => fd.getAll("files").filter((f): f is File => typeof f === "object" && f !== null && "size" in f && (f as File).size > 0);
async function problemsText(problems: string[]) { return (await Promise.all([...new Set(problems)].map((p) => say(`problem.${p}`)))).join(" "); }

/** A member of the support team is told, in their own language (in-app only; no message text). */
async function tellStaff(userId: string, ref: string, key: "memberReplied" | "assigned") {
  const u = await db.user.findUnique({ where: { id: userId }, select: { locale: true, active: true } });
  if (!u?.active) return;
  const t = await getTFor(u.locale);
  await notify({ channel: "IN_APP", userId, subject: t("support.notify.staffSubject", { ref }), message: t(`support.notify.${key}`), locale: u.locale });
}

/** The member is told a reply is waiting: in-app and an email, never the message itself (AD-M5). */
async function tellMember(userId: string, ref: string) {
  const u = await db.user.findUnique({ where: { id: userId }, select: { email: true, locale: true, active: true } });
  if (!u?.active) return;
  const t = await getTFor(u.locale);
  const subject = t("support.notify.subject"), message = t("support.notify.message", { ref });
  await notify({ category: "ACCOUNT", channel: "IN_APP", userId, subject, message, locale: u.locale });
  if (u.email) await notify({ category: "ACCOUNT", channel: "EMAIL", email: u.email, subject, message, locale: u.locale });
}

// ─────────────── Member ───────────────

/** AD-M1: a member opens a conversation from their account. */
export async function startSupportConversation(_: FormState, fd: FormData): Promise<FormState> {
  const { session: s } = await requirePatient();
  if (!supportReady()) return { error: await say("notReady") };
  if (await limited("support")) return { error: await say("tooMany") };
  const subject = str(fd, "subject"), body = String(fd.get("body") ?? "").trim();
  const files = filesOf(fd);
  const problems = messageProblems({ subject, body, files: files.length });
  if (problems.length) return { error: await problemsText(problems) };
  const stored = await storeAttachments(files);
  if ("error" in stored) return { error: await problemsText([stored.error]) };
  let ref = "";
  let id = "";
  for (let i = 0; i < 5 && !id; i++) {
    ref = supportRef();
    try { id = (await db.supportConversation.create({ data: { ref, userId: s.uid, subjectEnc: sealText(subject) } })).id; } catch { /* reference taken: try another */ }
  }
  if (!id) return { error: await say("failed") };
  await writeMessage(id, { author: "MEMBER", authorUserId: s.uid, body, internal: false }, stored.stored);
  await audit(s, "SUPPORT_CONVERSATION_OPENED", "SupportConversation", id, { ref, attachments: stored.stored.length });
  revalidatePath("/account/support");
  redirect(`/account/support/${ref}?sent=1`);
}

/** The member's reply: reopens a resolved or pending conversation. */
export async function memberSupportReply(_: FormState, fd: FormData): Promise<FormState> {
  const { session: s } = await requirePatient();
  if (!supportReady()) return { error: await say("notReady") };
  if (await limited("support")) return { error: await say("tooMany") };
  const ref = str(fd, "ref");
  const c = isSupportRef(ref) ? await db.supportConversation.findUnique({ where: { ref } }) : null;
  if (!c || c.userId !== s.uid) return { error: await say("notFound") };
  if (!canReply({ status: c.status, deletedAt: null }, "MEMBER", false)) return { error: await say("closed") };
  const body = String(fd.get("body") ?? "").trim(), files = filesOf(fd);
  const problems = messageProblems({ body, files: files.length });
  if (problems.length) return { error: await problemsText(problems) };
  const stored = await storeAttachments(files);
  if ("error" in stored) return { error: await problemsText([stored.error]) };
  await writeMessage(c.id, { author: "MEMBER", authorUserId: s.uid, body, internal: false }, stored.stored);
  await db.supportConversation.update({ where: { id: c.id }, data: { status: statusAfterReply("MEMBER", c.status, false), lastActivityAt: new Date() } });
  await audit(s, "SUPPORT_MEMBER_REPLIED", "SupportConversation", c.id, { ref, attachments: stored.stored.length });
  if (c.assignedToId) await tellStaff(c.assignedToId, ref, "memberReplied");
  revalidatePath(`/account/support/${ref}`);
  return { message: await say("sent") };
}

/** The member closes their own conversation (it is then deleted after the retention period). */
export async function memberCloseSupport(_: FormState, fd: FormData): Promise<FormState> {
  const { session: s } = await requirePatient();
  const ref = str(fd, "ref");
  const c = isSupportRef(ref) ? await db.supportConversation.findUnique({ where: { ref } }) : null;
  if (!c || c.userId !== s.uid) return { error: await say("notFound") };
  if (!canSetStatus("MEMBER", c.status, "CLOSED")) return { error: await say("wrongStatus") };
  await db.supportConversation.update({ where: { id: c.id }, data: { status: "CLOSED", closedAt: new Date() } });
  await audit(s, "SUPPORT_STATUS_CHANGED", "SupportConversation", c.id, { ref, from: c.status, to: "CLOSED", by: "MEMBER" });
  revalidatePath(`/account/support/${ref}`);
  return { message: await say("closedByYou") };
}

// ─────────────── Staff (support:manage) ───────────────

/** A staff reply, or an internal note the member never sees (AD-M2). */
export async function staffSupportReply(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("support:manage");
  if (!supportReady()) return { error: await say("notReady") };
  const ref = str(fd, "ref"), internal = fd.get("internal") === "on";
  const c = isSupportRef(ref) ? await db.supportConversation.findUnique({ where: { ref } }) : null;
  if (!c) return { error: await say("notFound") };
  if (!canReply({ status: c.status, deletedAt: null }, "STAFF", internal)) return { error: await say("closed") };
  const body = String(fd.get("body") ?? "").trim(), files = filesOf(fd);
  const problems = messageProblems({ body, files: files.length });
  if (problems.length) return { error: await problemsText(problems) };
  const stored = await storeAttachments(files);
  if ("error" in stored) return { error: await problemsText([stored.error]) };
  await writeMessage(c.id, { author: "STAFF", authorUserId: s.uid, body, internal }, stored.stored);
  await db.supportConversation.update({ where: { id: c.id }, data: { status: statusAfterReply("STAFF", c.status, internal), lastActivityAt: new Date(), ...(c.assignedToId ? {} : { assignedToId: s.uid }) } });
  await audit(s, internal ? "SUPPORT_NOTE_ADDED" : "SUPPORT_STAFF_REPLIED", "SupportConversation", c.id, { ref, attachments: stored.stored.length });
  if (!internal) await tellMember(c.userId, ref);
  revalidatePath(`/admin/support/${ref}`);
  return { message: await say(internal ? "noteSaved" : "replySent") };
}

export async function setSupportStatus(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("support:manage");
  const ref = str(fd, "ref"), to = str(fd, "status");
  const c = isSupportRef(ref) ? await db.supportConversation.findUnique({ where: { ref } }) : null;
  if (!c) return { error: await say("notFound") };
  if (!isSupportStatus(to) || !canSetStatus("STAFF", c.status, to)) return { error: await say("wrongStatus") };
  await db.supportConversation.update({ where: { id: c.id }, data: { status: to, closedAt: to === "CLOSED" ? new Date() : null } });
  await audit(s, "SUPPORT_STATUS_CHANGED", "SupportConversation", c.id, { ref, from: c.status, to, by: "STAFF" });
  revalidatePath(`/admin/support/${ref}`);
  return { message: await say("statusSaved") };
}

/** Assignment to a staff member who can handle support (or nobody). */
export async function assignSupport(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("support:manage");
  const ref = str(fd, "ref"), to = str(fd, "assignee");
  const c = isSupportRef(ref) ? await db.supportConversation.findUnique({ where: { ref } }) : null;
  if (!c) return { error: await say("notFound") };
  if (to) {
    const u = await db.user.findUnique({ where: { id: to }, select: { role: true, active: true } });
    if (!u?.active || !can(u.role as Role, "support:manage")) return { error: await say("badAssignee") };
  }
  await db.supportConversation.update({ where: { id: c.id }, data: { assignedToId: to || null } });
  await audit(s, "SUPPORT_ASSIGNED", "SupportConversation", c.id, { ref, to: to || null });
  if (to && to !== s.uid) await tellStaff(to, ref, "assigned");
  revalidatePath(`/admin/support/${ref}`);
  return { message: await say("assigned") };
}

// ─────────────── Privacy (privacy:cases): legal hold and retention ───────────────

/** A legal hold stops deletion after the retention period until it is lifted; both need a reason and are audited. */
export async function setSupportLegalHold(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("privacy:cases");
  const ref = str(fd, "ref"), on = str(fd, "hold") === "on", reason = str(fd, "reason").slice(0, 300);
  if (reason.length < 3) return { error: await say("reasonNeeded") };
  const c = isSupportRef(ref) ? await db.supportConversation.findUnique({ where: { ref } }) : null;
  if (!c) return { error: await say("notFound") };
  if (c.legalHold === on) return { error: await say("wrongStatus") };
  await db.supportConversation.update({ where: { id: c.id }, data: on ? { legalHold: true, legalHoldReason: reason, legalHoldById: s.uid, legalHoldAt: new Date() } : { legalHold: false, legalHoldReason: "", legalHoldById: null, legalHoldAt: null } });
  await audit(s, on ? "SUPPORT_LEGAL_HOLD_PLACED" : "SUPPORT_LEGAL_HOLD_LIFTED", "SupportConversation", c.id, { ref, reason });
  revalidatePath("/admin/support/retention");
  return { message: await say(on ? "holdPlaced" : "holdLifted") };
}

export async function setSupportRetention(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("privacy:cases");
  const v = str(fd, "days");
  if (!validRetention(v)) return { error: await say("retentionRange") };
  const prev = await db.clinicSetting.findUnique({ where: { key: RETENTION_KEY } });
  await db.clinicSetting.upsert({ where: { key: RETENTION_KEY }, create: { key: RETENTION_KEY, value: String(Number(v)) }, update: { value: String(Number(v)) } });
  await audit(s, "SUPPORT_RETENTION_CHANGED", "ClinicSetting", RETENTION_KEY, { from: prev?.value ?? null, to: Number(v) });
  revalidatePath("/admin/support/retention");
  return { message: await say("retentionSaved") };
}

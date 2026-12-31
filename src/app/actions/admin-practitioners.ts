"use server";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAnyPermission, requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { storeSealedUpload } from "@/lib/files";
import { notify } from "@/lib/notify";
import { nextDoctorCode } from "@/lib/ids";
import { normaliseEmail, normaliseMobile } from "@/lib/otp";
import { credentialsChanged, freeUsername, homeAddressFromForm, locationFromForm, practiceTypeFor, profileFromForm, profileProblem, saveHours, verificationState } from "@/lib/practitioner-data";
import {
  categoryOf, cleanPermissions, displayNameFor, DOC_NOTE_REQUIRED, DOC_STATUSES, verificationStatus, INVITE_EXPIRY_DAYS, isCategory, PRACTITIONER_CATEGORIES,
} from "@/lib/practitioner-rules";
import { inviteUrl, issuePractitionerLink, nextPractitionerNo, RESET_HOURS } from "@/lib/practitioner-admin";
import { healthDataReady } from "@/lib/secure-data";
import { allowedDecision, checkPractitionerAction, DOCUMENT_KINDS, PRACTITIONER_ACTIONS, type PractitionerAction } from "@/lib/practitioners";
import { can } from "@/lib/rbac";
import { optStr, str } from "@/lib/format";
import type { FormState } from "./auth";
import { getT, getTFor } from "@/i18n/server";
import { translateMessage } from "@/lib/messages-i18n";

/** Messages to staff, in the language they chose (admin.msg.*). */
const say = async (key: string, vars?: Record<string, string | number>) => (await getT())(`admin.msg.${key}`, vars);

/** Admin practitioner management and verification (SRS v1.3 §2, §8). Requires doctors:manage. */

const slugify = (s: string) => s.toLowerCase().replace(/^dr\.?\s+/, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "practitioner";
const isUnique = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
const refresh = (id: string) => { revalidatePath(`/admin/practitioners/${id}`); revalidatePath("/admin/practitioners"); };

/**
 * Add Practitioner (Manage Practitioners SRS §1–2): the admin enters the professional and contact details; the account has
 * no password. An invitation (single-use, time-limited link) lets the practitioner accept the terms and set their own
 * password. Nothing here grants clinical access: the practitioner is DRAFT until documents are verified and approved.
 */
export async function createPractitioner(_: FormState, fd: FormData): Promise<FormState & { inviteLink?: string }> {
  const s = await requirePermission("doctors:manage");
  const tr = await getT();
  const e = (k: string, v?: Record<string, string | number>) => ({ error: tr(`practMgmt.err.${k}`, v) });
  if (!healthDataReady()) return e("notReady");
  const category = str(fd, "category");
  if (!isCategory(category)) return e("category");
  const practiceType = PRACTITIONER_CATEGORIES[category].practiceType;
  const email = normaliseEmail(str(fd, "email"));
  if (!email) return e("email");
  const mobile = str(fd, "mobile") ? normaliseMobile(str(fd, "mobile")) : null;
  if (str(fd, "mobile") && !mobile) return e("mobile");
  const data = profileFromForm(fd, practiceType, { fee: 0 });
  if (!data.systems) data.systems = PRACTITIONER_CATEGORIES[category].systems.join(",");
  const problem = await profileProblem(null, data);
  if (problem) return e(problem);
  // Duplicate detection: login email, mobile and registration number (the last is checked in profileProblem).
  if (await db.user.findUnique({ where: { email } })) return e("emailUsed");
  if (mobile && (await db.user.findUnique({ where: { mobile } }))) return e("mobileUsed");
  const days = Number(str(fd, "inviteDays"));
  const inviteDays = (INVITE_EXPIRY_DAYS as readonly number[]).includes(days) ? days : 7;
  let doctorId: string;
  try {
    const user = await db.user.create({ data: { role: "DOCTOR", name: displayNameFor(data).slice(0, 120), email, mobile } });
    const d = await db.doctor.create({
      data: {
        userId: user.id, code: await nextDoctorCode(), practitionerNo: await nextPractitionerNo(), slug: `${slugify(`${data.firstName} ${data.lastName}`)}-${Math.random().toString(36).slice(2, 6)}`,
        ...data, practiceType, status: "DRAFT", verified: false, clinicLocation: "", homeAddressEnc: homeAddressFromForm(fd),
        username: await freeUsername(data.title, data.firstName, data.lastName),
      },
    });
    doctorId = d.id;
  } catch (err) {
    if (isUnique(err)) return e("emailUsed");
    throw err;
  }
  await audit(s, "PRACTITIONER_CREATED", "Doctor", doctorId, { category });
  if (fd.get("sendInvite") === "on") {
    const r = await issuePractitionerLink(doctorId, "INVITE", s.uid, inviteDays * 24);
    await audit(s, "PRACTITIONER_INVITE_SENT", "Doctor", doctorId, { days: inviteDays, delivered: r.sent });
  }
  redirect(`/admin/practitioners/${doctorId}?created=1`);
}

/** Send, resend or revoke the invitation; or send a reset-login link to an existing account. */
export async function practitionerLinkAction(_: FormState, fd: FormData): Promise<FormState & { link?: string }> {
  const s = await requirePermission("doctors:manage");
  const tr = await getT();
  const d = await db.doctor.findUnique({ where: { id: str(fd, "doctorId") }, include: { user: true } });
  if (!d?.user.email) return { error: tr("practMgmt.err.noEmail") };
  const op = str(fd, "op");
  if (op === "revoke") {
    const r = await db.practitionerInvite.updateMany({ where: { doctorId: d.id, revokedAt: null, acceptedAt: null }, data: { revokedAt: new Date() } });
    await audit(s, "PRACTITIONER_INVITE_REVOKED", "Doctor", d.id, { links: r.count });
    refresh(d.id);
    return { message: tr("practMgmt.msg.revoked") };
  }
  if (op === "invite") {
    if (d.user.passwordHash) return { error: tr("practMgmt.err.alreadyActive") };
    const days = Number(str(fd, "inviteDays"));
    const inviteDays = (INVITE_EXPIRY_DAYS as readonly number[]).includes(days) ? days : 7;
    const r = await issuePractitionerLink(d.id, "INVITE", s.uid, inviteDays * 24);
    await audit(s, "PRACTITIONER_INVITE_SENT", "Doctor", d.id, { days: inviteDays, delivered: r.sent });
    refresh(d.id);
    // The link is shown once so the admin can copy it (for example into a secure message); it is never stored readable.
    return { message: tr(r.sent ? "practMgmt.msg.inviteSent" : "practMgmt.msg.inviteNotSent", { email: d.user.email }), link: fd.get("showLink") === "on" ? inviteUrl(r.token) : undefined };
  }
  if (op === "reset") {
    if (!d.user.passwordHash) return { error: tr("practMgmt.err.notActivated") };
    if (!d.user.active) return { error: tr("practMgmt.err.deactivated") };
    const r = await issuePractitionerLink(d.id, "RESET", s.uid, RESET_HOURS);
    await audit(s, "PRACTITIONER_LOGIN_RESET_SENT", "Doctor", d.id, { delivered: r.sent });
    refresh(d.id);
    return { message: tr(r.sent ? "practMgmt.msg.resetSent" : "practMgmt.msg.inviteNotSent", { email: d.user.email }) };
  }
  return { error: tr("practMgmt.err.unknown") };
}

/** Review one document: pending → under review → verified / rejected / expired. A note is required to reject. */
export async function reviewPractitionerDocument(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireAnyPermission(["doctors:manage", "practitioners:verify"]);
  const tr = await getT();
  const doc = await db.practitionerDocument.findUnique({ where: { id: str(fd, "id") } });
  if (!doc) return { error: tr("practMgmt.err.unknown") };
  const status = str(fd, "status");
  if (!(DOC_STATUSES as readonly string[]).includes(status)) return { error: tr("practMgmt.err.unknown") };
  const note = str(fd, "note").slice(0, 500);
  if (DOC_NOTE_REQUIRED.includes(status) && note.length < 3) return { error: tr("practMgmt.err.rejectNote") };
  const expiresAt = /^\d{4}-\d{2}-\d{2}$/.test(str(fd, "expiresAt")) ? str(fd, "expiresAt") : doc.expiresAt;
  await db.practitionerDocument.update({ where: { id: doc.id }, data: { status, reviewNote: note, reviewedById: s.uid, reviewedAt: new Date(), expiresAt } });
  await audit(s, `PRACTITIONER_DOCUMENT_${status}`, "Doctor", doc.doctorId, { document: doc.id, kind: doc.kind });
  if (status === "MORE_INFO" && doc.status !== "MORE_INFO") {
    // Tell the practitioner what is needed. Account email only: no patient or clinical information.
    const owner = await db.doctor.findUnique({ where: { id: doc.doctorId }, select: { user: { select: { email: true, locale: true } } } });
    if (owner?.user.email) {
      const pt = await getTFor(owner.user.locale);
      await notify({ email: owner.user.email, channel: "EMAIL", locale: owner.user.locale, category: "ACCOUNT", subject: pt("messages.email.practitionerMoreInfoSubject"), message: pt("messages.email.practitionerMoreInfo", { document: doc.title, note }) });
    }
  }
  refresh(doc.doctorId);
  return { message: tr("practMgmt.msg.docReviewed") };
}

/** Individual permissions (Super Admin only). Capped by category; clinical ones apply only once verified and approved. */
export async function savePractitionerPermissions(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("doctors:manage");
  const tr = await getT();
  if (s.role !== "SUPER_ADMIN") return { error: tr("practMgmt.err.superOnly") };
  const d = await db.doctor.findUnique({ where: { id: str(fd, "doctorId") }, include: { documents: { select: { kind: true, status: true, expiresAt: true } } } });
  if (!d) return { error: tr("practMgmt.err.unknown") };
  const reason = str(fd, "reason").slice(0, 300);
  if (reason.length < 3) return { error: tr("practMgmt.err.permReason") };
  const perms = fd.get("useDefaults") === "on" ? null : cleanPermissions(categoryOf(d), fd.getAll("perm").map(String)).join(",");
  // Prescribing is granted per practitioner, and only on a verified, unexpired registration certificate (SRS v1.0 §3).
  if (perms?.split(",").includes("REMEDY_PRESCRIPTION")) {
    const today = new Date().toISOString().slice(0, 10);
    const regOk = d.documents.some((x) => x.kind === "REGISTRATION" && x.status === "VERIFIED" && !(x.expiresAt && x.expiresAt < today));
    if (!regOk || !d.registrationNo || (d.registrationExpiry && d.registrationExpiry < today)) return { error: tr("practMgmt.err.prescribeNeedsRegistration") };
  }
  await db.doctor.update({ where: { id: d.id }, data: { clinicalPermissions: perms } });
  await audit(s, "PRACTITIONER_PERMISSIONS_UPDATED", "Doctor", d.id, { from: d.clinicalPermissions ?? "category defaults", to: perms ?? "category defaults", reason });
  refresh(d.id);
  return { message: tr("practMgmt.msg.permsSaved") };
}

export async function adminSaveProfile(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("doctors:manage");
  const d = await db.doctor.findUnique({ where: { id: str(fd, "doctorId") } });
  if (!d) return { error: await say("practitionerNotFound") };
  const practiceType = practiceTypeFor(str(fd, "category"), d.practiceType);
  const data = profileFromForm(fd, practiceType, d);
  const problem = await profileProblem(d.id, data);
  if (problem) return { error: (await getT())(`practMgmt.err.${problem}`) };
  if (!healthDataReady()) return { error: (await getT())("practMgmt.err.notReady") };
  const reverify = d.status === "APPROVED" && d.verified && (credentialsChanged(d, data) || practiceType !== d.practiceType);
  const changed = Object.keys(data).filter((k) => String((d as Record<string, unknown>)[k] ?? "") !== String((data as Record<string, unknown>)[k] ?? ""));
  await db.doctor.update({
    where: { id: d.id },
    data: {
      ...data, practiceType, homeAddressEnc: homeAddressFromForm(fd), username: d.username ?? (await freeUsername(data.title, data.firstName, data.lastName)),
      ...(reverify ? { status: "SUBMITTED", verified: false, statusNote: "Credentials changed: verify again." } : {}),
    },
  });
  await db.user.update({ where: { id: d.userId }, data: { name: displayNameFor(data).slice(0, 120) } });
  // Field names only (values can be personal details); the audit trail shows who changed what and when.
  await audit(s, "PRACTITIONER_PROFILE_UPDATED_BY_ADMIN", "Doctor", d.id, { reverify, fields: changed });
  refresh(d.id);
  return { message: (await getT())(reverify ? "messages.practitioner.savedReverify" : "messages.practitioner.profileSaved") };
}

/** Approve, send back, suspend or reinstate. Approval requires the complete checklist, including documents. */
export async function practitionerDecision(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireAnyPermission(["doctors:manage", "practitioners:verify"]);
  const action = str(fd, "action") as PractitionerAction;
  const note = str(fd, "note").slice(0, 500);
  const v = await verificationState(str(fd, "doctorId"));
  const d = v.d;
  if (!(action in PRACTITIONER_ACTIONS) || !allowedDecision(action, { manage: can(s.role, "doctors:manage") }, d)) return { error: (await getT())("practMgmt.err.notYourDecision") };
  if (action === "APPROVE" && fd.get("checked") !== "on") return { error: await say("confirmDocs") };
  if (action === "APPROVE" || action === "REINSTATE") {
    // Never approve on an expired registration or a rejected/expired required document (SRS §1E, §7.4).
    const today = new Date().toISOString().slice(0, 10);
    const ver = verificationStatus(d.documents, d.registrationExpiry, today);
    if (ver === "EXPIRED" || ver === "REJECTED") return { error: (await getT())(`practMgmt.err.cannotApprove${ver}`) };
  }
  const err = checkPractitionerAction(action, d, "ADMIN", v.problems, note);
  if (err) return { error: translateMessage(await getT(), err) };
  const t = PRACTITIONER_ACTIONS[action];
  const r = await db.doctor.updateMany({
    where: { id: d.id, status: d.status, verified: d.verified },
    data: action === "ESCALATE"
      ? { verificationEscalated: true, statusNote: note }
      : { status: t.to, verified: t.to === "APPROVED", statusNote: note, reviewedById: s.uid, reviewedAt: new Date(), verificationEscalated: false },
  });
  if (r.count !== 1) return { error: await say("practitionerChanged") };
  if (action === "APPROVE") {
    // The admin confirmed they checked the documents: record the required ones as verified by them.
    await db.practitionerDocument.updateMany({ where: { doctorId: d.id, kind: { in: ["QUALIFICATION", "REGISTRATION"] }, status: { in: ["PENDING", "UNDER_REVIEW"] } }, data: { status: "VERIFIED", reviewedById: s.uid, reviewedAt: new Date() } });
  }
  await audit(s, `PRACTITIONER_${action}`, "Doctor", d.id, { note });
  // Email in the practitioner's saved language (English if none).
  if (d.user.email && action !== "SUBMIT" && action !== "ESCALATE") {
    const tr = await getTFor(d.user.locale);
    await notify({
      email: d.user.email, channel: "EMAIL", locale: d.user.locale, category: "ACCOUNT",
      subject: tr("messages.email.practitionerSubject", { action: tr.label("admin.practitionerAction", action, t.label).toLowerCase() }),
      message: tr(`messages.email.practitioner${action}`, { note }),
    });
  }
  if (action === "SUSPEND") {
    const upcoming = await db.appointment.count({ where: { doctorId: d.id, status: { in: ["REQUESTED", "CONFIRMED"] } } });
    refresh(d.id);
    return { message: upcoming ? `Suspended. ${upcoming} upcoming booking(s) remain: cancel them from Appointments so the patients are told.` : "Suspended." };
  }
  refresh(d.id);
  return { message: await say("practitionerDone", { action: (await getT()).label("admin.practitionerAction", action, t.label) }) };
}

export async function setPractitionerActive(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("doctors:manage");
  const d = await db.doctor.findUnique({ where: { id: str(fd, "doctorId") } });
  if (!d) return { error: await say("practitionerNotFound") };
  const active = fd.get("active") === "on";
  await db.$transaction([db.doctor.update({ where: { id: d.id }, data: { active } }), db.user.update({ where: { id: d.userId }, data: { active } })]);
  await audit(s, active ? "PRACTITIONER_ACTIVATED" : "PRACTITIONER_DEACTIVATED", "Doctor", d.id);
  refresh(d.id);
  return { message: active ? "Account active." : "Account deactivated: the practitioner cannot sign in or be booked." };
}

export async function adminUploadDocument(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("doctors:manage");
  const doctorId = str(fd, "doctorId"), kind = str(fd, "kind");
  if (!(await db.doctor.findUnique({ where: { id: doctorId } }))) return { error: await say("practitionerNotFound") };
  if (!(kind in DOCUMENT_KINDS)) return { error: await say("chooseDocType") };
  if (!healthDataReady()) return { error: (await getT())("clinical.docs.err.unavailable") };
  const file = fd.get("file");
  const r = await storeSealedUpload(file instanceof File ? file : null);
  if ("error" in r) return { error: (await getT())(`clinical.docs.err.${r.error}`) };
  const doc = await db.practitionerDocument.create({ data: { doctorId, kind, title: str(fd, "title").slice(0, 120) || DOCUMENT_KINDS[kind as keyof typeof DOCUMENT_KINDS], fileName: r.fileName, storedName: r.storedName, mimeType: r.mime, sizeBytes: r.size } });
  await audit(s, "PRACTITIONER_DOCUMENT_UPLOADED_BY_ADMIN", "PractitionerDocument", doc.id);
  refresh(doctorId);
  return { message: await say("docUploaded") };
}

export async function adminSaveHours(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("doctors:manage");
  const doctorId = str(fd, "doctorId");
  const n = await saveHours(doctorId, fd);
  await audit(s, "PRACTITIONER_AVAILABILITY_UPDATED_BY_ADMIN", "Doctor", doctorId, { blocks: n });
  refresh(doctorId);
  return { message: await say("hoursSaved") };
}

export async function adminAddLeave(fd: FormData) {
  const s = await requirePermission("doctors:manage");
  const doctorId = str(fd, "doctorId"), date = str(fd, "date");
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) await db.doctorLeave.create({ data: { doctorId, date, reason: optStr(fd, "reason") } });
  await audit(s, "PRACTITIONER_LEAVE_ADDED", "Doctor", doctorId, { date });
  refresh(doctorId);
}

export async function adminRemoveLeave(fd: FormData) {
  await requirePermission("doctors:manage");
  const l = await db.doctorLeave.delete({ where: { id: str(fd, "id") } });
  refresh(l.doctorId);
}

export async function adminSaveLocation(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("doctors:manage");
  const doctorId = str(fd, "doctorId");
  const r = locationFromForm(fd);
  if ("error" in r) return { error: translateMessage(await getT(), r.error) };
  const id = str(fd, "id");
  if (id) await db.practitionerLocation.updateMany({ where: { id, doctorId }, data: { ...r.loc, active: fd.get("active") === "on" } });
  else await db.practitionerLocation.create({ data: { ...r.loc, doctorId } });
  await audit(s, "PRACTITIONER_LOCATION_SAVED_BY_ADMIN", "Doctor", doctorId);
  refresh(doctorId);
  return { message: await say("locationSaved") };
}

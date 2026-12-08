"use server";
import { MIN_PASSWORD } from "@/lib/constants";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { storeUpload } from "@/lib/files";
import { notify } from "@/lib/notify";
import { nextDoctorCode } from "@/lib/ids";
import { normaliseEmail, normaliseMobile } from "@/lib/otp";
import { credentialsChanged, locationFromForm, profileFromForm, saveHours, verificationState } from "@/lib/practitioner-data";
import { checkPractitionerAction, DOCUMENT_KINDS, PRACTITIONER_ACTIONS, type PractitionerAction } from "@/lib/practitioners";
import { optStr, str } from "@/lib/format";
import type { FormState } from "./auth";
import { getT } from "@/i18n/server";

/** Messages to staff, in the language they chose (admin.msg.*). */
const say = async (key: string, vars?: Record<string, string | number>) => (await getT())(`admin.msg.${key}`, vars);

/** Admin practitioner management and verification (SRS v1.3 §2, §8). Requires doctors:manage. */

const slugify = (s: string) => s.toLowerCase().replace(/^dr\.?\s+/, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "practitioner";
const isUnique = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
const refresh = (id: string) => { revalidatePath(`/admin/practitioners/${id}`); revalidatePath("/admin/practitioners"); };

/** Creates a practitioner (e.g. one who registered on paper). They still need documents and approval before they can be booked. */
export async function createPractitioner(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("doctors:manage");
  const practiceType = str(fd, "practiceType");
  if (practiceType !== "NATURAL" && practiceType !== "PHYSIOTHERAPY") return { error: await say("chooseCategoryPr") };
  const name = str(fd, "name"), email = normaliseEmail(str(fd, "email")), password = str(fd, "password");
  if (!name || !email) return { error: await say("nameEmailRequired") };
  if (password.length < MIN_PASSWORD) return { error: await say("initialPasswordMin", { min: MIN_PASSWORD }) };
  const mobile = optStr(fd, "mobile") ? normaliseMobile(str(fd, "mobile")) : null;
  let doctorId: string;
  try {
    const user = await db.user.create({ data: { role: "DOCTOR", name, email, mobile, passwordHash: await bcrypt.hash(password, 12), emailVerifiedAt: new Date() } });
    const d = await db.doctor.create({
      data: {
        userId: user.id, code: await nextDoctorCode(), slug: `${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`, title: "",
        ...profileFromForm(fd, practiceType, { fee: 500 }), practiceType, status: "DRAFT", verified: false, clinicLocation: "",
      },
    });
    doctorId = d.id;
  } catch (e) {
    if (isUnique(e)) return { error: await say("emailMobileInUse") };
    throw e;
  }
  await audit(s, "PRACTITIONER_CREATED", "Doctor", doctorId);
  redirect(`/admin/practitioners/${doctorId}`);
}

export async function adminSaveProfile(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("doctors:manage");
  const d = await db.doctor.findUnique({ where: { id: str(fd, "doctorId") } });
  if (!d) return { error: await say("practitionerNotFound") };
  const data = profileFromForm(fd, d.practiceType, d);
  const reverify = d.status === "APPROVED" && d.verified && credentialsChanged(d, data);
  await db.doctor.update({ where: { id: d.id }, data: { ...data, ...(reverify ? { status: "SUBMITTED", verified: false, statusNote: "Credentials changed: verify again." } : {}) } });
  if (str(fd, "name")) await db.user.update({ where: { id: d.userId }, data: { name: str(fd, "name").slice(0, 120) } });
  await audit(s, "PRACTITIONER_PROFILE_UPDATED_BY_ADMIN", "Doctor", d.id, { reverify });
  refresh(d.id);
  return { message: reverify ? "Saved. Credentials changed, so the practitioner needs verifying again." : "Profile saved." };
}

/** Approve, send back, suspend or reinstate. Approval requires the complete checklist, including documents. */
export async function practitionerDecision(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("doctors:manage");
  const action = str(fd, "action") as PractitionerAction;
  const note = str(fd, "note").slice(0, 500);
  const v = await verificationState(str(fd, "doctorId"));
  const d = v.d;
  if (action === "APPROVE" && fd.get("checked") !== "on") return { error: await say("confirmDocs") };
  const err = checkPractitionerAction(action, d, "ADMIN", v.problems, note);
  if (err) return { error: err };
  const t = PRACTITIONER_ACTIONS[action];
  const r = await db.doctor.updateMany({
    where: { id: d.id, status: d.status, verified: d.verified },
    data: { status: t.to, verified: t.to === "APPROVED", statusNote: note, reviewedById: s.uid, reviewedAt: new Date() },
  });
  if (r.count !== 1) return { error: await say("practitionerChanged") };
  await audit(s, `PRACTITIONER_${action}`, "Doctor", d.id, { note });
  const msg: Record<PractitionerAction, string> = {
    SUBMIT: "", APPROVE: "your practitioner profile has been verified. Patients can now book appointments with you.",
    REJECT: `your practitioner registration needs changes before it can be verified: ${note}. Sign in to update it and submit again.`,
    SUSPEND: `your practitioner account has been suspended and patients cannot book you: ${note}. Please contact PARMSUKH.`,
    REINSTATE: "your practitioner account has been reinstated. Patients can book appointments with you again.",
  };
  if (d.user.email && msg[action]) await notify({ email: d.user.email, channel: "EMAIL", subject: `Practitioner account: ${t.label.toLowerCase()}`, message: `PARMSUKH: ${msg[action]}` });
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
  const r = await storeUpload(fd.get("file") as File);
  if ("error" in r) return { error: r.error };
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
  if ("error" in r) return { error: r.error };
  const id = str(fd, "id");
  if (id) await db.practitionerLocation.updateMany({ where: { id, doctorId }, data: { ...r.loc, active: fd.get("active") === "on" } });
  else await db.practitionerLocation.create({ data: { ...r.loc, doctorId } });
  await audit(s, "PRACTITIONER_LOCATION_SAVED_BY_ADMIN", "Doctor", doctorId);
  refresh(doctorId);
  return { message: await say("locationSaved") };
}

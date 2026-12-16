"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { nextPatientCode } from "@/lib/ids";
import { normaliseEmail } from "@/lib/otp";
import { readMobile } from "@/lib/user-address";
import { healthDataReady, sealText } from "@/lib/secure-data";
import { diffFields, duplicateReason, isGender, isTitle, readConcerns, type EditableField } from "@/lib/registry-rules";
import { str } from "@/lib/format";
import { getT } from "@/i18n/server";
import type { FormState } from "./auth";

/**
 * Patient Registry (admin): add, edit, identity check and login on/off. Registration details only – never clinical
 * records. Every change is audited; edits keep an encrypted before/after record and never touch the original submission.
 */

const m = async (key: string, vars?: Record<string, string | number>) => (await getT())(`registry.msg.${key}`, vars);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const IDENTITY_METHODS = ["IN_PERSON", "PHONE", "DOCUMENT"];

/** Common personal fields of the add/edit forms. */
async function readPerson(fd: FormData) {
  const title = str(fd, "title"), gender = str(fd, "gender");
  const firstName = str(fd, "firstName").slice(0, 80), middleName = str(fd, "middleName").slice(0, 80), lastName = str(fd, "lastName").slice(0, 80);
  const dob = str(fd, "dob");
  const phone = readMobile(str(fd, "dialCode") || "91", str(fd, "mobile"));
  const whatsapp = str(fd, "whatsapp").slice(0, 20);
  const emailRaw = str(fd, "email");
  const email = emailRaw ? normaliseEmail(emailRaw) : null;
  if (!isTitle(title)) return { error: await m("title") };
  if (!firstName || !lastName) return { error: await m("name") };
  if (!isGender(gender)) return { error: await m("gender") };
  if (dob && (!ISO_DATE.test(dob) || new Date(dob) > new Date() || new Date(dob) < new Date("1900-01-01"))) return { error: await m("dob") };
  if (!phone) return { error: await m("mobile") };
  if (emailRaw && !email) return { error: await m("email") };
  const value = {
    title, gender, firstName, middleName: middleName || null, lastName, dob: dob || null, mobile: phone.key, whatsapp: whatsapp || null, email,
    city: str(fd, "city").slice(0, 80) || null, state: str(fd, "state").slice(0, 80) || null, pinCode: str(fd, "pinCode").slice(0, 12) || null,
    country: str(fd, "country").slice(0, 60) || "India",
  };
  return { value, e164: phone.e164 };
}

export async function adminCreatePatient(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("patients:create");
  if (!healthDataReady()) return { error: await m("notReady") };
  const r = await readPerson(fd);
  if ("error" in r) return { error: r.error };
  const v = r.value;
  if (fd.get("identityChecked") !== "on") return { error: await m("identityFirst") };
  // Duplicate detection: mobile is unique; the same email on another record is also refused.
  const existing = await db.patient.findMany({ where: { OR: [{ mobile: v.mobile }, ...(v.email ? [{ email: v.email }] : [])] }, select: { mobile: true, email: true, patientCode: true } });
  const dup = duplicateReason({ mobile: v.mobile, email: v.email }, existing);
  if (dup) {
    const code = existing.find((e) => (dup === "mobile" ? e.mobile === v.mobile : e.email?.toLowerCase() === v.email))?.patientCode ?? "";
    await audit(s, "PATIENT_DUPLICATE_BLOCKED", "Patient", undefined, { by: dup });
    return { error: await m(dup === "mobile" ? "dupMobile" : "dupEmail", { code }) };
  }
  if (v.email && (await db.user.findUnique({ where: { email: v.email }, select: { id: true } }))) return { error: await m("emailAccount") };
  const concerns = readConcerns(fd.getAll("concerns").map(String), fd.get("otherConcern"), fd.get("comments"));
  const concernsEnc = concerns.concerns.length || concerns.comments ? sealText(JSON.stringify(concerns)) : "";
  const method = str(fd, "method") === "GUEST" ? "GUEST" : "ADMIN";
  const now = new Date();
  const original = sealText(JSON.stringify({
    method, submittedAt: now.toISOString(), title: v.title, firstName: v.firstName, middleName: v.middleName ?? "", lastName: v.lastName, gender: v.gender,
    dob: v.dob ?? "", email: v.email, mobile: r.e164, address: v.city || v.state ? { city: v.city ?? "", region: v.state ?? "", country: v.country } : null,
    concerns: concernsEnc, consents: {}, versions: null,
  }));
  const method_ = str(fd, "identityMethod");
  const p = await db.patient.create({
    data: {
      patientCode: await nextPatientCode(), ...v, createdById: s.uid, registrationMethod: method, concernsEnc, originalEnc: original,
      identityCheckedAt: now, identityCheckedById: s.uid, identityMethod: IDENTITY_METHODS.includes(method_) ? method_ : "IN_PERSON",
    },
  });
  await audit(s, "PATIENT_CREATED_BY_STAFF", "Patient", p.id, { method });
  revalidatePath("/admin/patients");
  redirect(`/admin/patients/${p.id}?created=1`);
}

export async function adminUpdatePatient(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("patients:create");
  if (!healthDataReady()) return { error: await m("notReady") };
  const p = await db.patient.findUnique({ where: { id: str(fd, "id") }, include: { user: { select: { id: true, mobile: true } } } });
  if (!p) return { error: await m("notFound") };
  const reason = str(fd, "reason").slice(0, 300);
  if (reason.length < 3) return { error: await m("reason") };
  const r = await readPerson(fd);
  if ("error" in r) return { error: r.error };
  const v = r.value;
  // A portal account's email is its login: it is changed only through Account (link to the new address), never here.
  if (p.userId && (v.email ?? "") !== (p.email ?? "")) return { error: await m("emailViaAccount") };
  if (v.mobile !== p.mobile) {
    const clash = await db.patient.findUnique({ where: { mobile: v.mobile }, select: { patientCode: true } });
    if (clash) return { error: await m("dupMobile", { code: clash.patientCode }) };
    if (p.user && (await db.user.findFirst({ where: { mobile: v.mobile, NOT: { id: p.user.id } }, select: { id: true } }))) return { error: await m("mobileAccount") };
  }
  if (!p.userId && v.email && v.email !== p.email) {
    const other = await db.patient.findFirst({ where: { email: v.email, NOT: { id: p.id } }, select: { patientCode: true } });
    if (other) return { error: await m("dupEmail", { code: other.patientCode }) };
  }
  const before = Object.fromEntries(Object.keys(v).map((k) => [k, (p as Record<string, unknown>)[k] as string | null])) as Record<EditableField, string | null>;
  const diff = diffFields(before, v as Record<EditableField, string | null>);
  if (!diff.length) return { message: await m("noChanges") };
  await db.$transaction([
    db.patient.update({ where: { id: p.id }, data: v }),
    // A new number is not confirmed yet: the SMS confirmation is cleared (Commercial Launch SRS, 16 Dec 2026).
    ...(p.user && v.mobile !== p.mobile ? [db.user.update({ where: { id: p.user.id }, data: { mobile: v.mobile, mobileVerifiedAt: null } })] : []),
    db.patientRecordChange.create({
      data: { patientId: p.id, changedById: s.uid, role: s.role, fields: diff.map((d) => d.field).join(","), diffEnc: sealText(JSON.stringify(diff)), reasonEnc: sealText(reason) },
    }),
  ]);
  await audit(s, "PATIENT_DETAILS_UPDATED", "Patient", p.id, { fields: diff.map((d) => d.field) });
  revalidatePath(`/admin/patients/${p.id}`);
  return { message: await m("saved") };
}

/** "Verify": a staff member records that they checked who the patient is. */
export async function recordIdentityCheck(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("patients:create");
  const method = str(fd, "identityMethod");
  if (!IDENTITY_METHODS.includes(method)) return { error: await m("identityMethod") };
  if (fd.get("confirm") !== "on") return { error: await m("identityFirst") };
  const p = await db.patient.findUnique({ where: { id: str(fd, "id") }, select: { id: true } });
  if (!p) return { error: await m("notFound") };
  await db.patient.update({ where: { id: p.id }, data: { identityCheckedAt: new Date(), identityCheckedById: s.uid, identityMethod: method } });
  await audit(s, "PATIENT_IDENTITY_CHECKED", "Patient", p.id, { method });
  revalidatePath(`/admin/patients/${p.id}`);
  return { message: await m("identitySaved") };
}

/** Switch a patient's portal login off (signs out every device) or back on. Records stay as they are. */
export async function setPatientLogin(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("patients:manage");
  if (!healthDataReady()) return { error: await m("notReady") };
  const p = await db.patient.findUnique({ where: { id: str(fd, "id") }, include: { user: true } });
  if (!p?.user || p.user.role !== "PATIENT") return { error: await m("noAccount") };
  const enable = str(fd, "enable") === "1";
  const reason = str(fd, "reason").slice(0, 300);
  if (reason.length < 3) return { error: await m("reason") };
  await db.user.update({ where: { id: p.user.id }, data: { active: enable, ...(enable ? {} : { sessionVersion: { increment: 1 } }) } });
  await audit(s, enable ? "PATIENT_LOGIN_ENABLED" : "PATIENT_LOGIN_DISABLED", "Patient", p.id, { reason: "recorded" });
  await db.patientRecordChange.create({
    data: { patientId: p.id, changedById: s.uid, role: s.role, fields: "login", diffEnc: sealText(JSON.stringify([{ field: "login", from: enable ? "off" : "on", to: enable ? "on" : "off" }])), reasonEnc: sealText(reason) },
  });
  revalidatePath(`/admin/patients/${p.id}/account`);
  return { message: await m(enable ? "loginOn" : "loginOff") };
}

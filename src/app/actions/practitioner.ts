"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireDoctor } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { storeSealedUpload } from "@/lib/files";
import { notify } from "@/lib/notify";
import { APPT_INCLUDE, sendAppointmentEmail } from "@/lib/appointments";
import { credentialsChanged, freeUsername, homeAddressFromForm, locationFromForm, practiceTypeFor, profileFromForm, profileProblem, saveHours, verificationState } from "@/lib/practitioner-data";
import { displayNameFor } from "@/lib/practitioner-rules";
import { healthDataReady } from "@/lib/secure-data";
import {
  APPOINTMENT_ACTIONS, checkAppointmentAction, checkPractitionerAction, DOCUMENT_KINDS, isBookable, type AppointmentAction,
} from "@/lib/practitioners";
import { istNow, optStr, str } from "@/lib/format";
import type { FormState } from "./auth";
import { getT } from "@/i18n/server";
import { translateProblem } from "@/lib/content-problems-i18n";
import { translateMessage } from "@/lib/messages-i18n";

const M = async (k: string, vars?: Record<string, string | number>) => (await getT())(`practitionerPortal.msg.${k}`, vars);

/**
 * Practitioner portal (SRS v1.3): booking management only. Practitioners manage their profile, verification
 * documents, clinic locations, availability and bookings. There are no clinical notes, case records or prescriptions.
 * Every action is scoped to the signed-in practitioner's own record.
 */

const refresh = () => { for (const p of ["/practitioner", "/practitioner/appointments", "/practitioner/profile", "/practitioner/availability", "/practitioner/locations"]) revalidatePath(p); };

export async function saveMyProfile(_: FormState, fd: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  const practiceType = practiceTypeFor(str(fd, "category"), doctor.practiceType);
  const data = profileFromForm(fd, practiceType, doctor);
  const problem = await profileProblem(doctor.id, data);
  if (problem) return { error: (await getT())(`practMgmt.err.${problem}`) };
  if (!healthDataReady()) return { error: (await getT())("practMgmt.err.notReady") };
  const name = displayNameFor(data).slice(0, 120);
  const reverify = ["APPROVED", "SUBMITTED"].includes(doctor.status) && (credentialsChanged(doctor, data) || practiceType !== doctor.practiceType);
  await db.doctor.update({
    where: { id: doctor.id },
    data: {
      ...data, practiceType, homeAddressEnc: homeAddressFromForm(fd), username: doctor.username ?? (await freeUsername(data.title, data.firstName, data.lastName)),
      ...(reverify ? { status: "SUBMITTED", verified: false, submittedAt: new Date(), statusNote: "Credentials changed: waiting for verification again." } : {}),
    },
  });
  await db.user.update({ where: { id: session.uid }, data: { name } });
  await audit(session, reverify ? "PRACTITIONER_CREDENTIALS_CHANGED" : "PRACTITIONER_PROFILE_UPDATED", "Doctor", doctor.id);
  refresh();
  return { message: reverify ? await M("savedReverify") : await M("profileSaved") };
}

export async function uploadMyDocument(_: FormState, fd: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  const kind = str(fd, "kind");
  if (!(kind in DOCUMENT_KINDS)) return { error: await M("chooseDocType") };
  if ((await db.practitionerDocument.count({ where: { doctorId: doctor.id } })) >= 20) return { error: await M("max20") };
  // Workstream 3: identity and registration documents are encrypted (HEALTH_DATA_KEY) before they touch the disk.
  if (!healthDataReady()) return { error: (await getT())("clinical.docs.err.unavailable") };
  const file = fd.get("file");
  const r = await storeSealedUpload(file instanceof File ? file : null);
  if ("error" in r) return { error: (await getT())(`clinical.docs.err.${r.error}`) };
  const doc = await db.practitionerDocument.create({
    data: { doctorId: doctor.id, kind, title: str(fd, "title").slice(0, 120) || DOCUMENT_KINDS[kind as keyof typeof DOCUMENT_KINDS], fileName: r.fileName, storedName: r.storedName, mimeType: r.mime, sizeBytes: r.size },
  });
  await audit(session, "PRACTITIONER_DOCUMENT_UPLOADED", "PractitionerDocument", doc.id);
  refresh();
  return { message: await M("docUploaded") };
}

export async function deleteMyDocument(_: FormState, fd: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  // Documents an administrator is reviewing, or has verified, stay on file.
  if (!["DRAFT", "REJECTED"].includes(doctor.status)) return { error: await M("docRemoveOnly") };
  // Workstream 4: the record and its file are removed together, through the one delete path (own documents only).
  const { deletePractitionerDocument } = await import("@/lib/practitioner-documents");
  await deletePractitionerDocument(str(fd, "id"), { doctorId: doctor.id, by: session });
  refresh();
  return { message: await M("docRemoved") };
}

export async function submitForVerification(_: FormState, __: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  const v = await verificationState(doctor.id);
  const err = checkPractitionerAction("SUBMIT", doctor, "PRACTITIONER", v.problems, "");
  if (err) return { error: translateMessage(await getT(), err) };
  const r = await db.doctor.updateMany({ where: { id: doctor.id, status: doctor.status }, data: { status: "SUBMITTED", submittedAt: new Date(), statusNote: "" } });
  if (r.count !== 1) return { error: await M("alreadyChanged") };
  await audit(session, "PRACTITIONER_SUBMITTED", "Doctor", doctor.id);
  await notify({ channel: "IN_APP", subject: `Practitioner verification requested – ${doctor.code}`, message: "A practitioner has submitted their registration for verification." });
  refresh();
  return { message: await M("submitted") };
}

export async function saveMyHours(_: FormState, fd: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  const n = await saveHours(doctor.id, fd);
  await audit(session, "PRACTITIONER_AVAILABILITY_UPDATED", "Doctor", doctor.id, { blocks: n });
  refresh();
  return { message: await M("hoursSaved") };
}

export async function addMyLeave(_: FormState, fd: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  const date = str(fd, "date");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < istNow().date) return { error: await M("chooseDate") };
  await db.doctorLeave.create({ data: { doctorId: doctor.id, date, reason: optStr(fd, "reason")?.slice(0, 120) ?? null } });
  const affected = await db.appointment.count({ where: { doctorId: doctor.id, date, status: { in: ["REQUESTED", "CONFIRMED"] } } });
  await audit(session, "PRACTITIONER_LEAVE_ADDED", "Doctor", doctor.id, { date });
  refresh();
  return { message: affected ? await M("dayOffAffected", { count: affected }) : await M("dayOffSaved") };
}

export async function removeMyLeave(fd: FormData) {
  const { doctor } = await requireDoctor();
  await db.doctorLeave.deleteMany({ where: { id: str(fd, "id"), doctorId: doctor.id } });
  refresh();
}

export async function saveMyLocation(_: FormState, fd: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  const r = locationFromForm(fd);
  if ("error" in r) return { error: translateMessage(await getT(), r.error) };
  const id = str(fd, "id");
  if (id) {
    const u = await db.practitionerLocation.updateMany({ where: { id, doctorId: doctor.id }, data: { ...r.loc, active: fd.get("active") === "on" } });
    if (!u.count) return { error: await M("locationNotFound") };
  } else {
    if ((await db.practitionerLocation.count({ where: { doctorId: doctor.id } })) >= 10) return { error: await M("max10") };
    await db.practitionerLocation.create({ data: { ...r.loc, doctorId: doctor.id } });
  }
  await audit(session, "PRACTITIONER_LOCATION_SAVED", "Doctor", doctor.id);
  refresh();
  return { message: await M("locationSaved") };
}

export async function appointmentDecision(_: FormState, fd: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  const action = str(fd, "action") as AppointmentAction;
  const note = str(fd, "note").slice(0, 300);
  const a = await db.appointment.findFirst({ where: { id: str(fd, "id"), doctorId: doctor.id }, include: APPT_INCLUDE });
  if (!a) return { error: await M("bookingNotFound") };
  const err = checkAppointmentAction(action, a, istNow(), note);
  if (err) return { error: translateProblem(await getT(), err) };
  if (action === "ACCEPT" && !isBookable(doctor)) return { error: await M("mustBeVerified") };
  const t = APPOINTMENT_ACTIONS[action];
  const r = await db.appointment.updateMany({
    where: { id: a.id, status: a.status },
    data: {
      status: t.to, ...(t.freesSlot ? { slotKey: null, cancelReason: `${action === "DECLINE" ? "Declined" : "Cancelled"} by practitioner: ${note}`, paymentStatus: a.paymentStatus === "PAID" ? "REFUND_REQUESTED" : a.paymentStatus } : {}),
      ...(action === "DECLINE" ? { declineReason: note } : {}),
    },
  });
  if (r.count !== 1) return { error: await M("bookingChanged") };
  await audit(session, `APPOINTMENT_${action}`, "Appointment", a.id);
  // The row was read before the update; the email follows the new status (the address is sent once accepted).
  if (action === "ACCEPT") await sendAppointmentEmail({ ...a, status: t.to }, "confirmed");
  if (action === "DECLINE") await sendAppointmentEmail(a, "declined", { note });
  if (action === "CANCEL") await sendAppointmentEmail(a, "cancelledByPractitioner", { note });
  refresh();
  const tr = await getT();
  return { message: tr("practitionerPortal.msg.done", { action: tr.label("practitionerPortal.apptAction", action, t.label) }) };
}

export async function saveVideoLink(_: FormState, fd: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  const link = str(fd, "videoLink");
  if (!/^https:\/\/[^\s]{4,300}$/.test(link)) return { error: await M("videoInvalid") };
  const r = await db.appointment.updateMany({ where: { id: str(fd, "id"), doctorId: doctor.id, mode: "ONLINE", status: { in: ["REQUESTED", "CONFIRMED"] } }, data: { videoLink: link } });
  if (!r.count) return { error: await M("bookingNotFound") };
  await audit(session, "APPOINTMENT_VIDEO_LINK", "Appointment", str(fd, "id"));
  refresh();
  return { message: await M("videoSaved") };
}

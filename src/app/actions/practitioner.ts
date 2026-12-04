"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireDoctor } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { storeUpload } from "@/lib/files";
import { notify } from "@/lib/notify";
import { APPT_INCLUDE, describe, emailAboutAppointment } from "@/lib/appointments";
import { credentialsChanged, locationFromForm, profileFromForm, saveHours, verificationState } from "@/lib/practitioner-data";
import {
  APPOINTMENT_ACTIONS, checkAppointmentAction, checkPractitionerAction, DOCUMENT_KINDS, isBookable, type AppointmentAction,
} from "@/lib/practitioners";
import { istNow, optStr, str } from "@/lib/format";
import type { FormState } from "./auth";

/**
 * Practitioner portal (SRS v1.3): booking management only. Practitioners manage their profile, verification
 * documents, clinic locations, availability and bookings. There are no clinical notes, case records or prescriptions.
 * Every action is scoped to the signed-in practitioner's own record.
 */

const refresh = () => { for (const p of ["/practitioner", "/practitioner/appointments", "/practitioner/profile", "/practitioner/availability", "/practitioner/locations"]) revalidatePath(p); };

export async function saveMyProfile(_: FormState, fd: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  const data = profileFromForm(fd, doctor.practiceType, doctor);
  const name = str(fd, "name").slice(0, 120);
  if (!name) return { error: "Enter your name as it should appear to patients." };
  const reverify = ["APPROVED", "SUBMITTED"].includes(doctor.status) && credentialsChanged(doctor, data);
  await db.doctor.update({
    where: { id: doctor.id },
    data: { ...data, ...(reverify ? { status: "SUBMITTED", verified: false, submittedAt: new Date(), statusNote: "Credentials changed: waiting for verification again." } : {}) },
  });
  await db.user.update({ where: { id: session.uid }, data: { name } });
  await audit(session, reverify ? "PRACTITIONER_CREDENTIALS_CHANGED" : "PRACTITIONER_PROFILE_UPDATED", "Doctor", doctor.id);
  refresh();
  return { message: reverify ? "Saved. Because your credentials changed, an administrator must verify them again before you can take new bookings." : "Profile saved." };
}

export async function uploadMyDocument(_: FormState, fd: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  const kind = str(fd, "kind");
  if (!(kind in DOCUMENT_KINDS)) return { error: "Choose the document type." };
  if ((await db.practitionerDocument.count({ where: { doctorId: doctor.id } })) >= 20) return { error: "You can upload at most 20 documents. Remove one first." };
  const r = await storeUpload(fd.get("file") as File);
  if ("error" in r) return { error: r.error };
  const doc = await db.practitionerDocument.create({
    data: { doctorId: doctor.id, kind, title: str(fd, "title").slice(0, 120) || DOCUMENT_KINDS[kind as keyof typeof DOCUMENT_KINDS], fileName: r.fileName, storedName: r.storedName, mimeType: r.mime, sizeBytes: r.size },
  });
  await audit(session, "PRACTITIONER_DOCUMENT_UPLOADED", "PractitionerDocument", doc.id);
  refresh();
  return { message: "Document uploaded." };
}

export async function deleteMyDocument(_: FormState, fd: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  // Documents an administrator is reviewing, or has verified, stay on file.
  if (!["DRAFT", "REJECTED"].includes(doctor.status)) return { error: "Documents can only be removed before you submit them for verification." };
  const r = await db.practitionerDocument.deleteMany({ where: { id: str(fd, "id"), doctorId: doctor.id } });
  if (r.count) await audit(session, "PRACTITIONER_DOCUMENT_DELETED", "PractitionerDocument", str(fd, "id"));
  refresh();
  return { message: "Document removed." };
}

export async function submitForVerification(_: FormState, __: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  const v = await verificationState(doctor.id);
  const err = checkPractitionerAction("SUBMIT", doctor, "PRACTITIONER", v.problems, "");
  if (err) return { error: err };
  const r = await db.doctor.updateMany({ where: { id: doctor.id, status: doctor.status }, data: { status: "SUBMITTED", submittedAt: new Date(), statusNote: "" } });
  if (r.count !== 1) return { error: "Your registration has already changed. Please refresh the page." };
  await audit(session, "PRACTITIONER_SUBMITTED", "Doctor", doctor.id);
  await notify({ channel: "IN_APP", subject: `Practitioner verification requested – ${doctor.code}`, message: "A practitioner has submitted their registration for verification." });
  refresh();
  return { message: "Submitted. An administrator will check your documents and registration. We will email you the outcome." };
}

export async function saveMyHours(_: FormState, fd: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  const n = await saveHours(doctor.id, fd);
  await audit(session, "PRACTITIONER_AVAILABILITY_UPDATED", "Doctor", doctor.id, { blocks: n });
  refresh();
  return { message: "Weekly availability saved. Existing bookings are not changed." };
}

export async function addMyLeave(_: FormState, fd: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  const date = str(fd, "date");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < istNow().date) return { error: "Choose a date from today onwards." };
  await db.doctorLeave.create({ data: { doctorId: doctor.id, date, reason: optStr(fd, "reason")?.slice(0, 120) ?? null } });
  const affected = await db.appointment.count({ where: { doctorId: doctor.id, date, status: { in: ["REQUESTED", "CONFIRMED"] } } });
  await audit(session, "PRACTITIONER_LEAVE_ADDED", "Doctor", doctor.id, { date });
  refresh();
  return { message: affected ? `Day off saved. You still have ${affected} booking(s) that day: cancel them from Appointments so the patients are told.` : "Day off saved." };
}

export async function removeMyLeave(fd: FormData) {
  const { doctor } = await requireDoctor();
  await db.doctorLeave.deleteMany({ where: { id: str(fd, "id"), doctorId: doctor.id } });
  refresh();
}

export async function saveMyLocation(_: FormState, fd: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  const r = locationFromForm(fd);
  if ("error" in r) return { error: r.error };
  const id = str(fd, "id");
  if (id) {
    const u = await db.practitionerLocation.updateMany({ where: { id, doctorId: doctor.id }, data: { ...r.loc, active: fd.get("active") === "on" } });
    if (!u.count) return { error: "Location not found." };
  } else {
    if ((await db.practitionerLocation.count({ where: { doctorId: doctor.id } })) >= 10) return { error: "You can add up to 10 locations." };
    await db.practitionerLocation.create({ data: { ...r.loc, doctorId: doctor.id } });
  }
  await audit(session, "PRACTITIONER_LOCATION_SAVED", "Doctor", doctor.id);
  refresh();
  return { message: "Location saved." };
}

export async function appointmentDecision(_: FormState, fd: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  const action = str(fd, "action") as AppointmentAction;
  const note = str(fd, "note").slice(0, 300);
  const a = await db.appointment.findFirst({ where: { id: str(fd, "id"), doctorId: doctor.id }, include: APPT_INCLUDE });
  if (!a) return { error: "Booking not found." };
  const err = checkAppointmentAction(action, a, istNow(), note);
  if (err) return { error: err };
  if (action === "ACCEPT" && !isBookable(doctor)) return { error: "Your account must be verified and active to accept bookings." };
  const t = APPOINTMENT_ACTIONS[action];
  const r = await db.appointment.updateMany({
    where: { id: a.id, status: a.status },
    data: {
      status: t.to, ...(t.freesSlot ? { slotKey: null, cancelReason: `${action === "DECLINE" ? "Declined" : "Cancelled"} by practitioner: ${note}`, paymentStatus: a.paymentStatus === "PAID" ? "REFUND_REQUESTED" : a.paymentStatus } : {}),
      ...(action === "DECLINE" ? { declineReason: note } : {}),
    },
  });
  if (r.count !== 1) return { error: "This booking has already changed. Please refresh the page." };
  await audit(session, `APPOINTMENT_${action}`, "Appointment", a.id);
  if (action === "ACCEPT") await emailAboutAppointment(a, "Booking confirmed", `your ${describe(a)} is confirmed.`);
  if (action === "DECLINE") await emailAboutAppointment(a, "Booking request declined", `your request for a ${describe(a)} could not be accepted. Reason: ${note}. Please choose another time or practitioner.`);
  if (action === "CANCEL") await emailAboutAppointment(a, "Booking cancelled", `your ${describe(a)} has been cancelled by the practitioner. Reason: ${note}. Please book another time.`);
  refresh();
  return { message: `${t.label}: done.` };
}

export async function saveVideoLink(_: FormState, fd: FormData): Promise<FormState> {
  const { session, doctor } = await requireDoctor();
  const link = str(fd, "videoLink");
  if (!/^https:\/\/[^\s]{4,300}$/.test(link)) return { error: "Enter a secure https:// video link." };
  const r = await db.appointment.updateMany({ where: { id: str(fd, "id"), doctorId: doctor.id, mode: "ONLINE", status: { in: ["REQUESTED", "CONFIRMED"] } }, data: { videoLink: link } });
  if (!r.count) return { error: "Booking not found." };
  await audit(session, "APPOINTMENT_VIDEO_LINK", "Appointment", str(fd, "id"));
  refresh();
  return { message: "Video link saved." };
}

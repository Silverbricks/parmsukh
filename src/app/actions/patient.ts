"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { CONSENT_TYPES } from "@/lib/constants";
import { notify } from "@/lib/notify";
import { optStr, str } from "@/lib/format";
import type { FormState } from "./auth";

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const { session, patient } = await requirePatient();
  const firstName = str(fd, "firstName");
  if (!firstName) return { error: "First name is required." };
  const pin = optStr(fd, "pinCode");
  if (pin && !/^\d{6}$/.test(pin)) return { error: "PIN code must be 6 digits." };
  await db.patient.update({
    where: { id: patient.id },
    data: {
      firstName, lastName: str(fd, "lastName"), dob: optStr(fd, "dob"), sex: optStr(fd, "sex"), genderIdentity: optStr(fd, "genderIdentity"),
      whatsapp: optStr(fd, "whatsapp"), address: optStr(fd, "address"), city: optStr(fd, "city"),
      state: optStr(fd, "state"), pinCode: pin, language: optStr(fd, "language"), emergencyContact: optStr(fd, "emergencyContact"),
      occupation: optStr(fd, "occupation"), gpDetails: optStr(fd, "gpDetails"),
    },
  });
  await db.user.update({ where: { id: session.uid }, data: { name: `${firstName} ${str(fd, "lastName")}`.trim() } });
  await audit(session, "PATIENT_PROFILE_UPDATE", "Patient", patient.id);
  revalidatePath("/dashboard");
  return { message: "Profile saved." };
}

export async function requestOrderAction(fd: FormData) {
  const { session } = await requirePatient();
  const id = str(fd, "id"), kind = str(fd, "kind");
  const o = await db.order.findFirst({ where: { id, userId: session.uid } });
  if (!o) return;
  if (kind === "cancel" && ["PENDING", "CONFIRMED"].includes(o.status)) {
    const { cancelOrderAndRestock } = await import("@/lib/orders");
    await cancelOrderAndRestock(o.id, session.uid, "Cancelled by customer");
  } else if (kind === "return" && o.status === "DELIVERED") {
    await db.order.update({ where: { id }, data: { status: "RETURN_REQUESTED", events: { create: { status: "RETURN_REQUESTED", note: "Return requested by customer", userId: session.uid } } } });
  }
  await audit(session, `ORDER_${kind.toUpperCase()}_REQUEST`, "Order", id);
  revalidatePath("/dashboard/orders");
}

export async function updateConsents(_: FormState, fd: FormData): Promise<FormState> {
  const { session, patient } = await requirePatient();
  const latest = await db.consent.findMany({ where: { patientId: patient.id }, orderBy: { createdAt: "desc" } });
  for (const type of Object.keys(CONSENT_TYPES)) {
    if (type === "PRIVACY_POLICY") continue;
    const granted = fd.get(type) === "on";
    const cur = latest.find((c) => c.type === type);
    if (!cur || cur.granted !== granted) await db.consent.create({ data: { patientId: patient.id, type, granted, source: "DASHBOARD" } });
  }
  await audit(session, "CONSENT_UPDATE", "Patient", patient.id);
  revalidatePath("/dashboard/privacy");
  return { message: "Your consent preferences have been updated." };
}

export async function requestCorrection(_: FormState, fd: FormData): Promise<FormState> {
  const { session, patient } = await requirePatient();
  const details = str(fd, "details");
  if (!details) return { error: "Please describe what needs correcting." };
  await notify({ channel: "IN_APP", subject: `Data correction request – ${patient.patientCode}`, message: details.slice(0, 1000) });
  await audit(session, "DATA_CORRECTION_REQUEST", "Patient", patient.id);
  return { message: "Your correction request has been sent to the clinic. We will respond within the period required by law." };
}

/** Account deletion request: staff are told by reference only (no reason text is required), and the request is audited. */
export async function requestDeletion(_: FormState, fd: FormData): Promise<FormState> {
  const { session, patient } = await requirePatient();
  if (fd.get("confirm") !== "on") return { error: "Please tick the box to confirm you want your account deleted." };
  await notify({ channel: "IN_APP", subject: `Account deletion request – ${patient.patientCode}`, message: "The patient asked for their account and personal data to be deleted. Check for records that must be kept by law (for example invoices), then delete the rest and reply." });
  await audit(session, "DATA_DELETION_REQUEST", "Patient", patient.id);
  return { message: "Your deletion request has been sent. Our team will reply by email, and tell you about any records we must keep by law." };
}

export async function saveAddress(fd: FormData) {
  const { session } = await requirePatient();
  const pin = str(fd, "pinCode");
  if (!/^\d{6}$/.test(pin) || !str(fd, "line1")) return;
  const isDefault = fd.get("isDefault") === "on";
  if (isDefault) await db.address.updateMany({ where: { userId: session.uid }, data: { isDefault: false } });
  await db.address.create({
    data: { userId: session.uid, label: str(fd, "label") || "Home", name: str(fd, "name"), mobile: str(fd, "mobile"), line1: str(fd, "line1"), line2: optStr(fd, "line2"), city: str(fd, "city"), state: str(fd, "state"), pinCode: pin, isDefault },
  });
  revalidatePath("/dashboard/profile");
}

export async function deleteAddress(fd: FormData) {
  const { session } = await requirePatient();
  await db.address.deleteMany({ where: { id: str(fd, "id"), userId: session.uid } });
  revalidatePath("/dashboard/profile");
}

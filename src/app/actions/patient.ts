"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { CONSENT_TYPES } from "@/lib/constants";
import { notify } from "@/lib/notify";
import { optStr, str } from "@/lib/format";
import type { FormState } from "./auth";
import { getT } from "@/i18n/server";

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const { session, patient } = await requirePatient();
  const t = await getT();
  const firstName = str(fd, "firstName");
  if (!firstName) return { error: t("auth.msg.firstNameRequired") };
  const pin = optStr(fd, "pinCode");
  if (pin && !/^\d{6}$/.test(pin)) return { error: t("account.pinInvalid") };
  await db.patient.update({
    where: { id: patient.id },
    data: {
      firstName, lastName: str(fd, "lastName"), dob: optStr(fd, "dob"), sex: optStr(fd, "sex"), genderIdentity: optStr(fd, "genderIdentity"),
      whatsapp: optStr(fd, "whatsapp"), language: optStr(fd, "language"),
      // The residential address and emergency contacts now have their own encrypted pages (Emergency Services SRS);
      // the older plain fields are only changed when a form still sends them, so nothing stored is wiped.
      ...(fd.has("address") ? { address: optStr(fd, "address") } : {}), ...(fd.has("city") ? { city: optStr(fd, "city") } : {}),
      ...(fd.has("state") ? { state: optStr(fd, "state") } : {}), ...(fd.has("pinCode") ? { pinCode: pin } : {}),
      ...(fd.has("emergencyContact") ? { emergencyContact: optStr(fd, "emergencyContact") } : {}),
      occupation: optStr(fd, "occupation"), gpDetails: optStr(fd, "gpDetails"),
    },
  });
  await db.user.update({ where: { id: session.uid }, data: { name: `${firstName} ${str(fd, "lastName")}`.trim() } });
  await audit(session, "PATIENT_PROFILE_UPDATE", "Patient", patient.id);
  revalidatePath("/account");
  return { message: t("account.profileSaved") };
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
  revalidatePath("/account/orders");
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
  revalidatePath("/account/privacy");
  return { message: (await getT())("account.consentUpdated") };
}

export async function requestCorrection(_: FormState, fd: FormData): Promise<FormState> {
  const { session, patient } = await requirePatient();
  const t = await getT();
  const details = str(fd, "details");
  if (!details) return { error: t("account.correctionMissing") };
  await notify({ channel: "IN_APP", subject: `Data correction request – ${patient.patientCode}`, message: details.slice(0, 1000) });
  await audit(session, "DATA_CORRECTION_REQUEST", "Patient", patient.id);
  return { message: t("account.correctionSent") };
}

/** Account deletion request: staff are told by reference only (no reason text is required), and the request is audited. */
export async function requestDeletion(_: FormState, fd: FormData): Promise<FormState> {
  const { session, patient } = await requirePatient();
  const t = await getT();
  if (fd.get("confirm") !== "on") return { error: t("account.deletionConfirm") };
  await notify({ channel: "IN_APP", subject: `Account deletion request – ${patient.patientCode}`, message: "The patient asked for their account and personal data to be deleted. Check for records that must be kept by law (for example invoices), then delete the rest and reply." });
  await audit(session, "DATA_DELETION_REQUEST", "Patient", patient.id);
  return { message: t("account.deletionSent") };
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
  revalidatePath("/account/profile");
}

export async function deleteAddress(fd: FormData) {
  const { session } = await requirePatient();
  await db.address.deleteMany({ where: { id: str(fd, "id"), userId: session.uid } });
  revalidatePath("/account/profile");
}

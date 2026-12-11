"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { getT } from "@/i18n/server";
import { healthDataReady, sealText } from "@/lib/secure-data";
import { readAddressForm, readMobile, storeAddress } from "@/lib/user-address";
import { BLOOD_GROUPS } from "@/lib/emergency-rules";

type State = { error?: string; message?: string } | null;
const str = (fd: FormData, k: string, max = 200) => String(fd.get(k) ?? "").trim().slice(0, max);

/** Residential address (SRS §3.2.6). A change of country asks the member to confirm their emergency location. */
export async function saveMyAddress(_: State, fd: FormData): Promise<State> {
  const { session } = await requirePatient();
  const t = await getT();
  const r = await readAddressForm(fd);
  if ("problem" in r) return { error: t(`emergency.reg.err.${r.problem}`) };
  const { changed } = await storeAddress(session.uid, r.value);
  const country = await db.country.findUnique({ where: { code: r.value.country }, select: { name: true } });
  if (country) await db.patient.updateMany({ where: { userId: session.uid }, data: { country: country.name } });
  await audit(session, "ADDRESS_UPDATE", "User", session.uid); // never the address itself
  revalidatePath("/account", "layout");
  return { message: changed ? t("emergency.address.savedCountryChanged") : t("emergency.address.saved") };
}

/** Trusted emergency contact (SRS §9.1). Explicit permission is required; nobody is ever contacted automatically. */
export async function saveEmergencyContact(_: State, fd: FormData): Promise<State> {
  const { session } = await requirePatient();
  const t = await getT();
  if (!healthDataReady()) return { error: t("emergency.reg.err.notReady") };
  const name = str(fd, "name", 80), relationship = str(fd, "relationship", 40), email = str(fd, "email", 120).toLowerCase();
  const phone = readMobile(str(fd, "dialCode", 4), str(fd, "phone", 20));
  if (name.length < 2) return { error: t("emergency.contacts.err.name") };
  if (!relationship) return { error: t("emergency.contacts.err.relationship") };
  if (!phone) return { error: t("emergency.contacts.err.phone") };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: t("emergency.contacts.err.email") };
  if (fd.get("permission") !== "on") return { error: t("emergency.contacts.err.permission") };
  const id = str(fd, "id", 40);
  const data = { nameEnc: sealText(name), relationship, phoneEnc: sealText(phone.e164), emailEnc: sealText(email), permission: true };
  if (id) {
    const n = await db.emergencyContact.updateMany({ where: { id, userId: session.uid }, data });
    if (!n.count) return { error: t("emergency.contacts.err.notFound") };
  } else {
    if ((await db.emergencyContact.count({ where: { userId: session.uid } })) >= 10) return { error: t("emergency.contacts.err.tooMany") };
    await db.emergencyContact.create({ data: { userId: session.uid, ...data } });
  }
  await audit(session, id ? "EMERGENCY_CONTACT_UPDATE" : "EMERGENCY_CONTACT_ADD", "User", session.uid);
  revalidatePath("/account/emergency-contacts");
  return { message: t("emergency.contacts.saved") };
}

export async function deleteEmergencyContact(fd: FormData) {
  const { session } = await requirePatient();
  const id = String(fd.get("id") ?? "");
  const n = await db.emergencyContact.deleteMany({ where: { id, userId: session.uid } });
  if (n.count) await audit(session, "EMERGENCY_CONTACT_DELETE", "User", session.uid);
  revalidatePath("/account/emergency-contacts");
}

/** Self-reported medical information card (SRS §9.2). Everything optional, encrypted, private to the member. */
export async function saveMedicalCard(_: State, fd: FormData): Promise<State> {
  const { session } = await requirePatient();
  const t = await getT();
  if (!healthDataReady()) return { error: t("emergency.reg.err.notReady") };
  const bloodGroup = str(fd, "bloodGroup", 8);
  if (!(BLOOD_GROUPS as readonly string[]).includes(bloodGroup)) return { error: t("emergency.card.err.blood") };
  const card = { bloodGroup, allergies: str(fd, "allergies", 1000), conditions: str(fd, "conditions", 1000), medications: str(fd, "medications", 1000), notes: str(fd, "notes", 1000) };
  if (!Object.values(card).some(Boolean)) {
    await db.medicalCard.deleteMany({ where: { userId: session.uid } });
    revalidatePath("/account/medical-card");
    return { message: t("emergency.card.cleared") };
  }
  const dataEnc = sealText(JSON.stringify(card));
  await db.medicalCard.upsert({ where: { userId: session.uid }, update: { dataEnc }, create: { userId: session.uid, dataEnc } });
  await audit(session, "MEDICAL_CARD_SAVE", "User", session.uid);
  revalidatePath("/account/medical-card");
  return { message: t("emergency.card.saved") };
}

export async function deleteMedicalCard() {
  const { session } = await requirePatient();
  await db.medicalCard.deleteMany({ where: { userId: session.uid } });
  await audit(session, "MEDICAL_CARD_DELETE", "User", session.uid);
  revalidatePath("/account/medical-card");
}

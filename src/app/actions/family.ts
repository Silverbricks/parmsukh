"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { familyMemberProblem, MAX_FAMILY_MEMBERS } from "@/lib/practitioners";
import { istNow, str } from "@/lib/format";
import type { FormState } from "./auth";
import { getT } from "@/i18n/server";
import { translateMessage } from "@/lib/messages-i18n";

/**
 * My Family (SRS v1.2 §5, v1.3 P2): people an account holder books appointments for. Only name, date of birth and
 * relationship are kept; no health information. Every action is limited to the signed-in account's own members.
 */
export async function saveFamilyMember(_: FormState, fd: FormData): Promise<FormState> {
  const { session, patient } = await requirePatient();
  const t = await getT();
  const data = { firstName: str(fd, "firstName").slice(0, 80), lastName: str(fd, "lastName").slice(0, 80), dob: str(fd, "dob"), relationship: str(fd, "relationship") };
  const problem = familyMemberProblem(data, istNow().date);
  if (problem) return { error: translateMessage(await getT(), problem) };
  const id = str(fd, "id");
  if (id) {
    const r = await db.familyMember.updateMany({ where: { id, patientId: patient.id, active: true }, data });
    if (!r.count) return { error: t("account.familyNotFound") };
    await audit(session, "FAMILY_MEMBER_UPDATED", "FamilyMember", id);
  } else {
    if ((await db.familyMember.count({ where: { patientId: patient.id, active: true } })) >= MAX_FAMILY_MEMBERS) return { error: t("account.familyMax", { max: MAX_FAMILY_MEMBERS }) };
    const m = await db.familyMember.create({ data: { ...data, patientId: patient.id } });
    await audit(session, "FAMILY_MEMBER_ADDED", "FamilyMember", m.id);
  }
  revalidatePath("/dashboard/family");
  return { message: t("account.saved") };
}

/** Removing a member hides them from booking. Past bookings keep their link so the booking history stays accurate. */
export async function removeFamilyMember(_: FormState, fd: FormData): Promise<FormState> {
  const { session, patient } = await requirePatient();
  const t = await getT();
  const id = str(fd, "id");
  const upcoming = await db.appointment.count({ where: { familyMemberId: id, patientId: patient.id, status: { in: ["REQUESTED", "CONFIRMED"] }, date: { gte: istNow().date } } });
  if (upcoming) return { error: t("account.familyUpcoming") };
  const r = await db.familyMember.updateMany({ where: { id, patientId: patient.id, active: true }, data: { active: false } });
  if (!r.count) return { error: t("account.familyNotFound") };
  await audit(session, "FAMILY_MEMBER_REMOVED", "FamilyMember", id);
  revalidatePath("/dashboard/family");
  return { message: t("account.removed") };
}

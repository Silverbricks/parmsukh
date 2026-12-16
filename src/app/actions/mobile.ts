"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { limited } from "@/lib/rate-limit";
import { confirmMobileCode, MOBILE_CODE_TTL_MIN, sendMobileCode } from "@/lib/mobile-verify";
import { getT } from "@/i18n/server";

/** Signed-in patients confirm their own mobile number with an SMS code (Commercial Launch SRS §2). */
export type MobileState = { error?: string; message?: string; sent?: boolean; devCode?: string } | null;

export async function requestMobileCode(_: MobileState, __: FormData): Promise<MobileState> {
  const { session } = await requirePatient();
  const t = await getT();
  const wait = await limited("otp");
  if (wait) return { error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const u = await db.user.findUniqueOrThrow({ where: { id: session.uid }, select: { mobile: true, mobileVerifiedAt: true } });
  if (!u.mobile) return { error: t("mobileVerify.noMobile") };
  if (u.mobileVerifiedAt) return { message: t("mobileVerify.already") };
  const r = await sendMobileCode(session.uid, u.mobile);
  if (!r.ok) return { error: t(`mobileVerify.err.${r.error}`, { seconds: r.seconds ?? 60 }), sent: r.error === "wait" };
  return { sent: true, message: t("mobileVerify.sent", { minutes: MOBILE_CODE_TTL_MIN }), devCode: r.devCode };
}

export async function confirmMobile(_: MobileState, fd: FormData): Promise<MobileState> {
  const { session } = await requirePatient();
  const t = await getT();
  const wait = await limited("codeCheck");
  if (wait) return { sent: true, error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const u = await db.user.findUniqueOrThrow({ where: { id: session.uid }, select: { mobile: true } });
  if (!u.mobile) return { error: t("mobileVerify.noMobile") };
  const r = await confirmMobileCode(session.uid, u.mobile, String(fd.get("code") ?? "").slice(0, 12));
  if (!r.ok) return { sent: true, error: t(`mobileVerify.check.${r.error}`) };
  revalidatePath("/account");
  revalidatePath("/account/profile");
  return { message: t("mobileVerify.done") };
}

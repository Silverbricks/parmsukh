"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { str } from "@/lib/format";
import { consumeOtpToken, sendOtp, verifyOtp } from "@/lib/otp";
import { STEP_UP_PURPOSE, grantStepUp, stepUpEnforced, stepUpNext } from "@/lib/step-up";
import { translateMessage } from "@/lib/messages-i18n";
import { getT } from "@/i18n/server";
import type { FormState } from "./auth";

/** Fresh email verification before a high-risk admin action (see lib/step-up.ts). The code goes to the staff member's own address. */
export async function sendStepUpCode(_: FormState, _fd: FormData): Promise<FormState> {
  const s = await requirePermission("admin:access");
  const t = await getT();
  if (!stepUpEnforced()) return { error: t("admin.stepUp.notNeeded") };
  const u = await db.user.findUnique({ where: { id: s.uid }, select: { email: true } });
  if (!u?.email) return { error: t("auth.staff.noEmail") };
  const r = await sendOtp(u.email, STEP_UP_PURPOSE);
  if (!r.ok) return { error: translateMessage(t, r.error) };
  await audit(s, "STEP_UP_CODE_SENT", "User", s.uid);
  return { message: t("admin.stepUp.sent") };
}

export async function confirmStepUp(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("admin:access");
  const t = await getT();
  if (!stepUpEnforced()) return { error: t("admin.stepUp.notNeeded") };
  const u = await db.user.findUnique({ where: { id: s.uid }, select: { email: true } });
  if (!u?.email) return { error: t("auth.staff.noEmail") };
  const v = await verifyOtp(u.email, STEP_UP_PURPOSE, str(fd, "code").replace(/\s/g, "").slice(0, 6));
  if (!v.ok) {
    await audit(s, "STEP_UP_FAILED", "User", s.uid);
    return { error: translateMessage(t, v.error) };
  }
  if (!(await consumeOtpToken(v.token, [STEP_UP_PURPOSE]))) return { error: t("admin.stepUp.failed") };
  await grantStepUp(s);
  await audit(s, "STEP_UP_VERIFIED", "User", s.uid);
  redirect(stepUpNext(str(fd, "next")));
}

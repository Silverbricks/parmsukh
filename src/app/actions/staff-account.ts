"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission, startSession } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { MIN_PASSWORD } from "@/lib/constants";
import { passwordIssue } from "@/lib/password-rules";
import { stepUpRefusal } from "@/lib/step-up";
import { getT } from "@/i18n/server";
import type { FormState } from "./auth";

/**
 * A staff member's own account (owner full-rollout command, 20 Dec 2026): change their own password and sign out on
 * every device. Changing the password always needs the current password and, when staff sign in with emailed codes,
 * a fresh code as well (lib/step-up.ts). Both are audited; a password change is also sent to the security alerts.
 */
export async function changeOwnStaffPassword(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("admin:access");
  const t = await getT();
  const u = await db.user.findUnique({ where: { id: s.uid } });
  if (!u || u.role === "PATIENT") return { error: t("admin.msg.notAllowed") };
  const step = await stepUpRefusal(s);
  if (step) return step;
  const current = String(fd.get("currentPassword") ?? ""), password = String(fd.get("password") ?? ""), confirm = String(fd.get("confirmPassword") ?? "");
  if (!u.passwordHash || !(await bcrypt.compare(current, u.passwordHash))) {
    await audit(s, "PASSWORD_CHANGE_FAILED", "User", u.id);
    return { error: t("auth.msg.currentWrong") };
  }
  const p = passwordIssue(password, { min: MIN_PASSWORD, email: u.email });
  if (p) return { error: t(`auth.msg.${p}`, { min: MIN_PASSWORD }) };
  if (password !== confirm) return { error: t("auth.msg.newMismatch") };
  // Every other device is signed out; this one stays signed in.
  const updated = await db.user.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(password, 12), sessionVersion: { increment: 1 } } });
  await startSession(updated);
  await audit(s, "PASSWORD_CHANGED", "User", u.id);
  await (await import("@/lib/security-alerts")).securityAlert("staff password changed", `${u.name} (${u.role}) changed their own password.`);
  return { message: t("auth.msg.pwChanged") };
}

export async function signOutOwnEverywhere(_: FormState, _fd: FormData): Promise<FormState> {
  const s = await requirePermission("admin:access");
  await db.user.update({ where: { id: s.uid }, data: { sessionVersion: { increment: 1 } } });
  await audit(s, "USER_SIGNED_OUT_EVERYWHERE", "User", s.uid, { own: true });
  redirect("/staff-login");
}

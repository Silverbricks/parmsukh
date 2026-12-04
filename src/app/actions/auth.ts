"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { endSession, getSession, startSession } from "@/lib/auth";
import { normaliseEmail, sendOtp } from "@/lib/otp";
import { audit } from "@/lib/audit";
import { str } from "@/lib/format";

// Email codes are for guests only (no account). Patient accounts use email + password (see account.ts).
const PURPOSES = ["GUEST_BOOKING", "GUEST_ORDER"];

export async function requestOtp(emailRaw: string, purpose: string) {
  const email = normaliseEmail(emailRaw);
  if (!email) return { ok: false, error: "Enter a valid email address." };
  if (!PURPOSES.includes(purpose)) return { ok: false, error: "Invalid request." };
  const r = await sendOtp(email, purpose);
  return r.ok ? { ok: true, devOtp: r.devOtp } : { ok: false, error: r.error };
}

export type FormState = { error?: string; ok?: boolean; message?: string } | null;

export async function staffLogin(_: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, "email").toLowerCase();
  const user = await db.user.findUnique({ where: { email } });
  const ok = user?.passwordHash && (await bcrypt.compare(str(fd, "password"), user.passwordHash));
  if (!user || !ok || user.role === "PATIENT") {
    await audit(null, "LOGIN_FAILED", "User", undefined, { email });
    return { error: "Invalid email or password." };
  }
  if (!user.active) return { error: "This account has been deactivated." };
  if (user.role === "DOCTOR" && !user.emailVerifiedAt && (await db.doctor.findUnique({ where: { userId: user.id }, select: { selfRegistered: true } }))?.selfRegistered)
    return { error: "Please confirm your email address first, using the link we sent when you registered." };
  await startSession(user);
  await audit({ uid: user.id, role: user.role as never }, "LOGIN", "User", user.id);
  const next = str(fd, "next");
  if (/^\/practitioner(\/|$)/.test(next) && user.role === "DOCTOR") redirect(next);
  if (/^\/admin(\/|$)/.test(next) && user.role !== "DOCTOR") redirect(next);
  redirect(user.role === "DOCTOR" ? "/practitioner" : "/admin");
}

export async function logout() {
  const s = await getSession();
  if (s) await audit(s, "LOGOUT", "User", s.uid);
  await endSession();
  redirect(s && s.role !== "PATIENT" ? "/staff-login" : "/");
}

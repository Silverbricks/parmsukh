"use server";
import { limited } from "@/lib/rate-limit";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { endSession, getSession, startSession } from "@/lib/auth";
import { consumeOtpToken, normaliseEmail, sendOtp, verifyOtp } from "@/lib/otp";
import { MFA_PURPOSE, endMfa, pendingMfa, staffMfaEnabled, startMfa } from "@/lib/staff-mfa";
import { createHash } from "crypto";
import { audit } from "@/lib/audit";
import { str } from "@/lib/format";
import { getT } from "@/i18n/server";
import { translateMessage } from "@/lib/messages-i18n";

// Email codes are for guests only (no account). Patient accounts use email + password (see account.ts).
const PURPOSES = ["GUEST_BOOKING", "GUEST_ORDER"];

export async function requestOtp(emailRaw: string, purpose: string) {
  const t = await getT();
  const email = normaliseEmail(emailRaw);
  if (!email) return { ok: false, error: t("auth.msg.emailInvalid") };
  if (!PURPOSES.includes(purpose)) return { ok: false, error: t("auth.msg.invalidRequest") };
  const wait = await limited("otp");
  if (wait) return { ok: false, error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const r = await sendOtp(email, purpose);
  return r.ok ? { ok: true, devOtp: r.devOtp } : { ok: false, error: translateMessage(t, r.error) };
}

export type FormState = { error?: string; ok?: boolean; message?: string } | null;

export type StaffLoginState = { error?: string; message?: string; mfa?: boolean; devOtp?: string } | null;

const STAFF_FAILS = { max: 8, windowMin: 15 };
const staffKey = (email: string) => createHash("sha256").update(`staff-login:${email}`).digest("hex").slice(0, 32);
let dummyHash: string | undefined;
/** Always runs bcrypt, so response time does not reveal which emails are staff accounts. */
async function staffPasswordOk(hash: string | null | undefined, password: string) {
  dummyHash ??= await bcrypt.hash("parmsukh-staff-timing-equaliser", 12);
  const ok = await bcrypt.compare(password, hash ?? dummyHash);
  return ok && !!hash;
}
async function staffThrottled(email: string) {
  const n = await db.auditLog.count({
    where: { action: "LOGIN_FAILED", entity: "EmailHash", entityId: staffKey(email), createdAt: { gt: new Date(Date.now() - STAFF_FAILS.windowMin * 60_000) } },
  });
  return n >= STAFF_FAILS.max;
}

/** Where a staff member lands after signing in (only inside their own portal). */
function staffDestination(role: string, next: string) {
  if (/^\/practitioner(\/[\w\-/?=&.%]*)?$/.test(next) && role === "DOCTOR") return next;
  if (/^\/admin(\/[\w\-/?=&.%]*)?$/.test(next) && role !== "DOCTOR") return next;
  return role === "DOCTOR" ? "/practitioner" : "/admin";
}

/**
 * Staff sign-in, step 1: email and password. Limits: per IP and (durably, via the audit log) per account; failures
 * are logged with a hash of the email, never the email itself. When two-step sign-in is on, a code is emailed and
 * the form asks for it (step 2, staffVerifyCode); otherwise the session starts here and the sign-in is audited as
 * password-only.
 */
export async function staffLogin(_: StaffLoginState, fd: FormData): Promise<StaffLoginState> {
  const t = await getT();
  // Practitioners may also sign in with their username (dr.firstname.lastname).
  const typed = str(fd, "email").trim().toLowerCase();
  const byUsername = typed && !typed.includes("@") && /^[a-z0-9.]{3,80}$/.test(typed)
    ? (await db.doctor.findUnique({ where: { username: typed }, select: { user: { select: { email: true } } } }))?.user.email ?? null : null;
  const email = byUsername ?? normaliseEmail(typed) ?? (typed.includes("@") ? "" : typed);
  const password = String(fd.get("password") ?? "");
  const wait = await limited("staffLogin");
  if (wait) return { error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  if (!email || !password || password.length > 200) return { error: t("auth.msg.staffInvalid") };
  if (await staffThrottled(email)) return { error: t("auth.msg.throttled", { minutes: STAFF_FAILS.windowMin }) };
  const user = await db.user.findUnique({ where: { email } });
  const staff = user && user.role !== "PATIENT" ? user : null;
  const ok = await staffPasswordOk(staff?.passwordHash, password);
  if (!staff || !ok || !staff.active) {
    await audit(null, "LOGIN_FAILED", "EmailHash", staffKey(email));
    return { error: t("auth.msg.staffInvalid") };
  }
  if (staff.role === "DOCTOR" && !staff.emailVerifiedAt && (await db.doctor.findUnique({ where: { userId: staff.id }, select: { selfRegistered: true } }))?.selfRegistered)
    return { error: t("auth.msg.staffConfirmFirst") };
  const next = staffDestination(staff.role, str(fd, "next"));
  if (staffMfaEnabled()) {
    const r = await sendOtp(email, MFA_PURPOSE);
    if (!r.ok) return { error: translateMessage(t, r.error) };
    await startMfa(staff.id, staff.sessionVersion);
    await audit({ uid: staff.id, role: staff.role as never }, "LOGIN_CODE_SENT", "User", staff.id);
    return { mfa: true, message: t("auth.staff.codeSent"), devOtp: r.devOtp };
  }
  await startSession(staff);
  await audit({ uid: staff.id, role: staff.role as never }, "LOGIN", "User", staff.id, { twoStep: false });
  redirect(next);
}

/** Staff sign-in, step 2: the emailed code. Five wrong codes cancel it; the code works once, for 10 minutes. */
export async function staffVerifyCode(_: StaffLoginState, fd: FormData): Promise<StaffLoginState> {
  const t = await getT();
  const wait = await limited("staffLogin");
  if (wait) return { mfa: true, error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const pending = await pendingMfa();
  if (!pending) return { error: t("auth.staff.codeExpired") };
  const user = await db.user.findUnique({ where: { id: pending.uid } });
  if (!user || !user.email || user.role === "PATIENT" || !user.active || user.sessionVersion !== pending.sv) {
    await endMfa();
    return { error: t("auth.staff.codeExpired") };
  }
  const v = await verifyOtp(user.email, MFA_PURPOSE, String(fd.get("code") ?? "").replace(/\s/g, "").slice(0, 6));
  if (!v.ok) {
    await audit({ uid: user.id, role: user.role as never }, "LOGIN_CODE_FAILED", "User", user.id);
    return { mfa: true, error: translateMessage(t, v.error) };
  }
  await consumeOtpToken(v.token, [MFA_PURPOSE]);
  await endMfa();
  await startSession(user);
  await audit({ uid: user.id, role: user.role as never }, "LOGIN", "User", user.id, { twoStep: true });
  redirect(staffDestination(user.role, str(fd, "next")));
}

export async function logout() {
  const s = await getSession();
  if (s) await audit(s, "LOGOUT", "User", s.uid);
  await endSession();
  redirect(s && s.role !== "PATIENT" ? "/staff-login" : "/");
}

/** The staff sign-in form posts here: step "code" checks the emailed code, anything else is the password step. */
export async function staffSignIn(prev: StaffLoginState, fd: FormData): Promise<StaffLoginState> {
  return fd.get("step") === "code" ? staffVerifyCode(prev, fd) : staffLogin(prev, fd);
}

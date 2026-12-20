"use server";
import { limited } from "@/lib/rate-limit";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { endSession, getSession, startSession } from "@/lib/auth";
import { consumeOtpToken, normaliseEmail, sendOtp, verifyOtp } from "@/lib/otp";
import { MFA_PURPOSE, TOTP_FAILS, endMfa, pendingMfa, staffMfaEnabled, staffMode, startMfa, totpRequired } from "@/lib/staff-mfa";
import { groupSecret, hashRecoveryCode, isRecoveryFormat, newRecoveryCodes, newTotpSecret, otpauthUri, spendRecoveryCode, verifyTotp } from "@/lib/totp";
import { healthDataReady, openText, sealText } from "@/lib/secure-data";
import { securityAlert } from "@/lib/security-alerts";
import { createHash } from "crypto";
import { audit } from "@/lib/audit";
import { label, str } from "@/lib/format";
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

export type StaffLoginState = {
  error?: string; message?: string; devOtp?: string;
  /** Step due next: the emailed code, the authenticator code, or setting the authenticator up. */
  mfa?: boolean; totp?: boolean;
  enrol?: { secret: string; uri: string; account: string };
  /** Shown once after the authenticator is set up; `done` is where to continue. */
  recovery?: string[]; done?: string;
  /** Email mode (staff-mfa.ts): the code step also accepts a recovery code; `issued` = codes given at an email-code sign-in. */
  emailMode?: boolean; issued?: boolean;
} | null;

const STAFF_FAILS = { max: 8, windowMin: 15 };
const staffKey = (email: string) => createHash("sha256").update(`staff-login:${email}`).digest("hex").slice(0, 32);
let dummyHash: string | undefined;
/** Always runs bcrypt, so response time does not reveal which emails are staff accounts. */
async function staffPasswordOk(hash: string | null | undefined, password: string) {
  dummyHash ??= await bcrypt.hash("parmsukh-staff-timing-equaliser", 12);
  const ok = await bcrypt.compare(password, hash ?? dummyHash);
  return ok && !!hash;
}
async function staffFailures(email: string) {
  return db.auditLog.count({
    where: { action: "LOGIN_FAILED", entity: "EmailHash", entityId: staffKey(email), createdAt: { gt: new Date(Date.now() - STAFF_FAILS.windowMin * 60_000) } },
  });
}
async function totpFailures(uid: string) {
  return db.auditLog.count({ where: { action: "LOGIN_TOTP_FAILED", entityId: uid, createdAt: { gt: new Date(Date.now() - TOTP_FAILS.windowMin * 60_000) } } });
}
const who = (u: { name: string; role: string }) => `${u.name} (${label(u.role)})`;

/** Where a staff member lands after signing in (only inside their own portal). */
function staffDestination(role: string, next: string) {
  if (/^\/practitioner(\/[\w\-/?=&.%]*)?$/.test(next) && role === "DOCTOR") return next;
  if (/^\/admin(\/[\w\-/?=&.%]*)?$/.test(next) && role !== "DOCTOR") return next;
  return role === "DOCTOR" ? "/practitioner" : "/admin";
}

type StaffUser = { id: string; role: string; name: string; email: string | null; sessionVersion: number; totpEnabledAt: Date | null; totpSecretEnc: string | null };

/** Starts authenticator set-up: a new secret is kept (encrypted) on the account until its first code is confirmed. */
async function beginEnrol(t: Awaited<ReturnType<typeof getT>>, u: StaffUser): Promise<StaffLoginState> {
  if (!healthDataReady()) return { error: t("auth.staff.totpUnavailable") };
  const secret = newTotpSecret();
  await db.user.update({ where: { id: u.id }, data: { totpPendingEnc: sealText(secret) } });
  await startMfa(u.id, u.sessionVersion, "enrol");
  const account = u.email ?? u.name;
  return { enrol: { secret: groupSecret(secret), uri: otpauthUri("PARMSUKH", account, secret), account } };
}

/**
 * After the password. Email mode (staff-mfa.ts): always the emailed code first. Otherwise: the authenticator code,
 * else the emailed code (when email works), else authenticator set-up.
 */
async function secondStep(t: Awaited<ReturnType<typeof getT>>, u: StaffUser, next: string): Promise<StaffLoginState> {
  // Email mode never lets an account without an address in: there would be no second step.
  if (staffMode() === "email" && !u.email) return { error: t("auth.staff.noEmail") };
  if (u.totpEnabledAt && u.totpSecretEnc && staffMode() === "authenticator") {
    await startMfa(u.id, u.sessionVersion, "totp");
    return { totp: true };
  }
  if (staffMfaEnabled() && u.email) {
    const r = await sendOtp(u.email, MFA_PURPOSE);
    if (!r.ok) return { error: translateMessage(t, r.error) };
    await startMfa(u.id, u.sessionVersion, "email");
    await audit({ uid: u.id, role: u.role as never }, "LOGIN_CODE_SENT", "User", u.id);
    return { mfa: true, message: t("auth.staff.codeSent"), devOtp: r.devOtp, emailMode: staffMode() === "email" };
  }
  if (totpRequired(u.role)) return beginEnrol(t, u);
  await startSession(u);
  await audit({ uid: u.id, role: u.role as never }, "LOGIN", "User", u.id, { twoStep: false });
  redirect(next);
}

/**
 * Staff sign-in, step 1: email and password. Limits: per IP and (durably, via the audit log) per account; failures
 * are logged with a hash of the email, never the email itself. Then the second step (see staff-mfa.ts).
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
  if ((await staffFailures(email)) >= STAFF_FAILS.max) return { error: t("auth.msg.throttled", { minutes: STAFF_FAILS.windowMin }) };
  const user = await db.user.findUnique({ where: { email } });
  const staff = user && user.role !== "PATIENT" ? user : null;
  const ok = await staffPasswordOk(staff?.passwordHash, password);
  if (!staff || !ok || !staff.active) {
    await audit(null, "LOGIN_FAILED", "EmailHash", staffKey(email));
    // Alert once, when a real staff account reaches the lockout.
    if (staff && (await staffFailures(email)) === STAFF_FAILS.max)
      await securityAlert("staff sign-in locked", `Repeated wrong passwords locked sign-in for the staff account ${who(staff)} for ${STAFF_FAILS.windowMin} minutes.`);
    return { error: t("auth.msg.staffInvalid") };
  }
  if (staff.role === "DOCTOR" && !staff.emailVerifiedAt && (await db.doctor.findUnique({ where: { userId: staff.id }, select: { selfRegistered: true } }))?.selfRegistered)
    return { error: t("auth.msg.staffConfirmFirst") };
  return secondStep(t, staff, staffDestination(staff.role, str(fd, "next")));
}

/** Loads the account named by the pending second-step cookie, if it is still valid for that step. */
async function pendingUser(stage: "email" | "totp" | "enrol") {
  const pending = await pendingMfa();
  if (!pending || pending.stage !== stage) return null;
  const user = await db.user.findUnique({ where: { id: pending.uid } });
  if (!user || user.role === "PATIENT" || !user.active || user.sessionVersion !== pending.sv) {
    await endMfa();
    return null;
  }
  return user;
}

/** Staff sign-in, emailed code. Five wrong codes cancel it; the code works once, for 10 minutes. */
export async function staffVerifyCode(_: StaffLoginState, fd: FormData): Promise<StaffLoginState> {
  const t = await getT();
  const wait = await limited("staffLogin");
  if (wait) return { mfa: true, error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const user = await pendingUser("email");
  if (!user || !user.email) return { error: t("auth.staff.codeExpired") };
  const dest = staffDestination(user.role, str(fd, "next"));
  const typed = String(fd.get("code") ?? "").trim().toLowerCase().slice(0, 20);
  // Email mode: a recovery code may stand in for the emailed code (for when email cannot be delivered).
  if (staffMode() === "email" && isRecoveryFormat(typed)) {
    if ((await totpFailures(user.id)) >= TOTP_FAILS.max) {
      await endMfa();
      return { error: t("auth.msg.throttled", { minutes: TOTP_FAILS.windowMin }) };
    }
    const left = spendRecoveryCode(JSON.parse(user.totpRecovery ?? "[]") as string[], typed);
    const saved = left && (await db.user.updateMany({ where: { id: user.id, totpRecovery: user.totpRecovery }, data: { totpRecovery: JSON.stringify(left) } })).count === 1;
    if (!left || !saved) return (await totpFailed(user)) ? { error: t("auth.msg.throttled", { minutes: TOTP_FAILS.windowMin }) } : { mfa: true, emailMode: true, error: t("auth.staff.recoveryWrong") };
    await endMfa();
    await startSession(user);
    await audit({ uid: user.id, role: user.role as never }, "LOGIN", "User", user.id, { twoStep: "recovery-code", recoveryCodesLeft: left.length });
    await securityAlert("recovery code used", `A recovery code was used to sign in to the staff account ${who(user)} (${left.length} left).`);
    redirect(dest);
  }
  const v = await verifyOtp(user.email, MFA_PURPOSE, typed.replace(/\s/g, "").slice(0, 6));
  if (!v.ok) {
    await audit({ uid: user.id, role: user.role as never }, "LOGIN_CODE_FAILED", "User", user.id);
    return { mfa: true, emailMode: staffMode() === "email", error: translateMessage(t, v.error) };
  }
  await consumeOtpToken(v.token, [MFA_PURPOSE]);
  await endMfa();
  if (staffMode() === "email") {
    // An account that has an authenticator app is asked for it as well.
    if (user.totpEnabledAt && user.totpSecretEnc) {
      await startMfa(user.id, user.sessionVersion, "totp");
      return { totp: true };
    }
    // A Super Admin without recovery codes gets them now, shown once.
    if (user.role === "SUPER_ADMIN" && !JSON.parse(user.totpRecovery ?? "[]").length) {
      const codes = newRecoveryCodes();
      await db.user.update({ where: { id: user.id }, data: { totpRecovery: JSON.stringify(codes.map(hashRecoveryCode)) } });
      await startSession(user);
      await audit({ uid: user.id, role: user.role as never }, "STAFF_RECOVERY_CODES_ISSUED", "User", user.id);
      await audit({ uid: user.id, role: user.role as never }, "LOGIN", "User", user.id, { twoStep: "email-code" });
      return { recovery: codes, done: dest, issued: true };
    }
    await startSession(user);
    await audit({ uid: user.id, role: user.role as never }, "LOGIN", "User", user.id, { twoStep: "email-code" });
    redirect(dest);
  }
  if (totpRequired(user.role)) return beginEnrol(t, user);
  await startSession(user);
  await audit({ uid: user.id, role: user.role as never }, "LOGIN", "User", user.id, { twoStep: true });
  redirect(dest);
}

/** Counts a wrong authenticator code; at the limit the pending sign-in is cancelled and the admins are alerted. */
async function totpFailed(user: { id: string; role: string; name: string }) {
  await audit({ uid: user.id, role: user.role as never }, "LOGIN_TOTP_FAILED", "User", user.id);
  if ((await totpFailures(user.id)) >= TOTP_FAILS.max) {
    await endMfa();
    await securityAlert("authenticator codes failing", `Repeated wrong authenticator codes after a correct password for the staff account ${who(user)}. Sign-in for it was stopped for ${TOTP_FAILS.windowMin} minutes. The password may be known to someone else.`);
    return true;
  }
  return false;
}

/** Staff sign-in, authenticator code (or a single-use recovery code). */
export async function staffVerifyTotp(_: StaffLoginState, fd: FormData): Promise<StaffLoginState> {
  const t = await getT();
  const wait = await limited("staffLogin");
  if (wait) return { totp: true, error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const user = await pendingUser("totp");
  if (!user || !user.totpSecretEnc) return { error: t("auth.staff.codeExpired") };
  if ((await totpFailures(user.id)) >= TOTP_FAILS.max) {
    await endMfa();
    return { error: t("auth.msg.throttled", { minutes: TOTP_FAILS.windowMin }) };
  }
  const typed = String(fd.get("code") ?? "").trim().toLowerCase().slice(0, 20);
  if (isRecoveryFormat(typed)) {
    const left = spendRecoveryCode(JSON.parse(user.totpRecovery ?? "[]") as string[], typed);
    if (!left) return (await totpFailed(user)) ? { error: t("auth.msg.throttled", { minutes: TOTP_FAILS.windowMin }) } : { totp: true, error: t("auth.staff.totpWrong") };
    const saved = await db.user.updateMany({ where: { id: user.id, totpRecovery: user.totpRecovery }, data: { totpRecovery: JSON.stringify(left) } });
    if (saved.count !== 1) return { totp: true, error: t("auth.staff.totpWrong") };
    await endMfa();
    await startSession(user);
    await audit({ uid: user.id, role: user.role as never }, "LOGIN", "User", user.id, { twoStep: "recovery-code", recoveryCodesLeft: left.length });
    await securityAlert("recovery code used", `A recovery code was used to sign in to the staff account ${who(user)} (${left.length} left).`);
    redirect(staffDestination(user.role, str(fd, "next")));
  }
  const secret = openText(user.totpSecretEnc);
  const step = secret ? verifyTotp(secret, typed, user.totpLastStep) : null;
  // The step is claimed atomically, so one code cannot sign in twice even at the same moment.
  const claimed = step !== null && (await db.user.updateMany({ where: { id: user.id, totpLastStep: { lt: step } }, data: { totpLastStep: step } })).count === 1;
  if (!claimed) return (await totpFailed(user)) ? { error: t("auth.msg.throttled", { minutes: TOTP_FAILS.windowMin }) } : { totp: true, error: t("auth.staff.totpWrong") };
  await endMfa();
  await startSession(user);
  await audit({ uid: user.id, role: user.role as never }, "LOGIN", "User", user.id, { twoStep: "authenticator" });
  redirect(staffDestination(user.role, str(fd, "next")));
}

/** Authenticator set-up: confirms the first code, switches it on, signs in and shows the recovery codes once. */
export async function staffConfirmEnrol(_: StaffLoginState, fd: FormData): Promise<StaffLoginState> {
  const t = await getT();
  const wait = await limited("staffLogin");
  if (wait) return { error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const user = await pendingUser("enrol");
  const secret = user?.totpPendingEnc ? openText(user.totpPendingEnc) : null;
  if (!user || !secret) return { error: t("auth.staff.codeExpired") };
  const again = { enrol: { secret: groupSecret(secret), uri: otpauthUri("PARMSUKH", user.email ?? user.name, secret), account: user.email ?? user.name } };
  if ((await totpFailures(user.id)) >= TOTP_FAILS.max) {
    await endMfa();
    return { error: t("auth.msg.throttled", { minutes: TOTP_FAILS.windowMin }) };
  }
  const step = verifyTotp(secret, String(fd.get("code") ?? ""), 0);
  if (step === null) return (await totpFailed(user)) ? { error: t("auth.msg.throttled", { minutes: TOTP_FAILS.windowMin }) } : { ...again, error: t("auth.staff.totpWrong") };
  const codes = newRecoveryCodes();
  const saved = await db.user.updateMany({
    where: { id: user.id, totpPendingEnc: user.totpPendingEnc },
    data: { totpSecretEnc: user.totpPendingEnc, totpPendingEnc: null, totpEnabledAt: new Date(), totpLastStep: step, totpRecovery: JSON.stringify(codes.map(hashRecoveryCode)) },
  });
  if (saved.count !== 1) return { error: t("auth.staff.codeExpired") };
  await endMfa();
  await startSession(user);
  await audit({ uid: user.id, role: user.role as never }, "STAFF_TOTP_ENROLLED", "User", user.id);
  await audit({ uid: user.id, role: user.role as never }, "LOGIN", "User", user.id, { twoStep: "authenticator-setup" });
  await securityAlert("authenticator set up", `An authenticator app was set up for the staff account ${who(user)}.`);
  return { recovery: codes, done: staffDestination(user.role, str(fd, "next")) };
}

export async function logout() {
  const s = await getSession();
  if (s) await audit(s, "LOGOUT", "User", s.uid);
  await endSession();
  redirect(s && s.role !== "PATIENT" ? "/staff-login" : "/");
}

/** The staff sign-in form posts here; `step` says which part of the sign-in this is. */
export async function staffSignIn(prev: StaffLoginState, fd: FormData): Promise<StaffLoginState> {
  switch (fd.get("step")) {
    case "code": return staffVerifyCode(prev, fd);
    case "totp": return staffVerifyTotp(prev, fd);
    case "enrol": return staffConfirmEnrol(prev, fd);
    default: return staffLogin(prev, fd);
  }
}

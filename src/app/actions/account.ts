"use server";
import bcrypt from "bcryptjs";
import { createHash } from "crypto";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession, requirePatient, startSession } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { findOrCreatePatientByMobile, linkGuestRecords } from "@/lib/clinical";
import { CONSENT_TYPES, MIN_PASSWORD } from "@/lib/constants";
import { emailConfigured, linkFor, maskEmail, sendLinkEmail, sendSecurityNotice, sendWelcomeEmail } from "@/lib/email";
import { str } from "@/lib/format";
import { normaliseEmail, normaliseMobile } from "@/lib/otp";
import { checkToken, consumeToken, findToken, issueToken, linkRateLimited, TOKEN_ERRORS, TOKEN_TTL_MIN, type TokenPurpose } from "@/lib/tokens";

/**
 * Patient accounts: email + password. The email must be confirmed through a single-use link before the
 * account can sign in. Mobile numbers are contact details only and never prove identity.
 * Responses never reveal whether an email has an account, except to its signed-in owner.
 */

export type AuthState = { error?: string; message?: string; devLink?: string; unverifiedEmail?: string; fields?: Record<string, string> } | null;

/** React clears a form after each submission: hand back what was typed (never passwords) so nothing is lost on an error. */
const keep = (fd: FormData, names: string[]) => Object.fromEntries(names.map((n) => [n, String(fd.get(n) ?? "").slice(0, 200)]));
const withFields = (r: AuthState, fd: FormData, names: string[]): AuthState => (r?.error ? { ...r, fields: keep(fd, names) } : r);

const BCRYPT_COST = 12;
const PENDING_MINUTES = TOKEN_TTL_MIN; // an unconfirmed registration holds its email/mobile this long
const LOGIN_FAILS = { max: 8, windowMin: 15 };
const RATE_NOTE = "You can request at most 3 links every 15 minutes.";

// Development only (never in production): show links on screen so the flows work without an email provider.
const devMode = () => process.env.DEV_SHOW_OTP === "true" && process.env.NODE_ENV !== "production";
const emailReady = () => emailConfigured() && (!!process.env.APP_URL?.trim() || process.env.NODE_ENV !== "production");
const NOT_READY = "We can't send emails right now. Please try again later or call the clinic.";

let dummyHash: string | undefined;
async function passwordMatches(hash: string | null | undefined, password: string) {
  // Compare against a dummy hash when there is none, so response time does not reveal which emails exist.
  dummyHash ??= await bcrypt.hash("parmsukh-timing-equaliser", BCRYPT_COST);
  const ok = await bcrypt.compare(password, hash ?? dummyHash);
  return ok && !!hash;
}

const COMMON = new Set([
  "password123", "1234567890", "qwerty1234", "parmsukh123", "password@123", "iloveyou12", "welcome123", "abcd123456",
  "password", "password1", "password@1", "12345678", "123456789", "87654321", "qwerty12", "qwertyui", "abcd1234", "abc12345",
  "iloveyou", "welcome1", "parmsukh", "parmsukh1", "parmsukh@1", "admin123", "admin@123", "india123", "india@123", "asdf1234", "sunshine",
]);
function passwordProblem(pw: string, email?: string | null) {
  if (pw.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters for your password.`;
  if (pw.length > 128) return "Use at most 128 characters for your password.";
  if (COMMON.has(pw.toLowerCase()) || /^(.)\1+$/.test(pw)) return "This password is too easy to guess. Please choose another.";
  if (email && pw.toLowerCase().includes(email.split("@")[0]) && email.split("@")[0].length >= 4) return "Your password should not contain your email address.";
  return null;
}

const emailKey = (email: string) => createHash("sha256").update(`login:${email}`).digest("hex").slice(0, 32);

async function loginThrottled(email: string) {
  const n = await db.auditLog.count({
    where: { action: "PATIENT_LOGIN_FAILED", entity: "EmailHash", entityId: emailKey(email), createdAt: { gt: new Date(Date.now() - LOGIN_FAILS.windowMin * 60_000) } },
  });
  return n >= LOGIN_FAILS.max;
}

const isPendingRegistration = async (u: { id: string; role: string; emailVerifiedAt: Date | null; passwordHash: string | null }) =>
  u.role === "PATIENT" && !u.emailVerifiedAt && !(await db.patient.findUnique({ where: { userId: u.id }, select: { id: true } }));
const isStale = (u: { createdAt: Date }) => u.createdAt.getTime() < Date.now() - PENDING_MINUTES * 60_000;

async function sendLink(userId: string, purpose: TokenPurpose, to: string, data?: unknown, opts: { expiredResend?: boolean } = {}) {
  const { token, id } = await issueToken(userId, purpose, to, data);
  let sent = false, providerMessageId: string | undefined;
  if (emailConfigured()) {
    const { firstName, practitioner } = (data as { firstName?: string; practitioner?: boolean } | undefined) ?? {};
    // One idempotency key per link: retries can never deliver the same email twice.
    const r = await sendLinkEmail(to, purpose, token, TOKEN_TTL_MIN, { idempotencyKey: `link-${id}`, firstName, expiredResend: opts.expiredResend, practitioner });
    sent = r.ok;
    if (r.ok) providerMessageId = r.id;
  }
  if (!sent && emailConfigured()) {
    // Not delivered: revoke the link so nothing unusable stays active.
    await db.authToken.update({ where: { id }, data: { usedAt: new Date() } });
  }
  // Outbox record without the link (the token must never be stored or logged in readable form).
  await db.notification.create({ data: { userId, email: to, channel: "EMAIL", subject: purpose, message: "Account link email (link not stored).", status: sent ? "SENT" : emailConfigured() ? "FAILED" : "QUEUED", providerMessageId } });
  return { sent, devLink: devMode() ? linkFor(purpose, token) : undefined };
}

// ───────────────────────── Registration & email confirmation ─────────────────────────

const REGISTER_FIELDS = ["firstName", "lastName", "dob", "mobile", "email", ...Object.keys(CONSENT_TYPES).map((k) => `consent_${k}`)];
export async function registerPatient(s: AuthState, fd: FormData): Promise<AuthState> {
  return withFields(await register(s, fd), fd, REGISTER_FIELDS);
}

async function register(_: AuthState, fd: FormData): Promise<AuthState> {
  const email = normaliseEmail(str(fd, "email"));
  const mobile = normaliseMobile(str(fd, "mobile"));
  const firstName = str(fd, "firstName").slice(0, 80), lastName = str(fd, "lastName").slice(0, 80);
  const dob = str(fd, "dob");
  const password = String(fd.get("password") ?? ""), confirm = String(fd.get("confirmPassword") ?? "");
  if (!firstName) return { error: "First name is required." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || new Date(dob) > new Date() || new Date(dob) < new Date("1900-01-01")) return { error: "Enter a valid date of birth." };
  if (!email) return { error: "Enter a valid email address." };
  if (!mobile) return { error: "Enter a valid 10-digit mobile number." };
  const pwErr = passwordProblem(password, email);
  if (pwErr) return { error: pwErr };
  if (password !== confirm) return { error: "The two passwords do not match." };
  if (fd.get("consent_PRIVACY_POLICY") !== "on" || fd.get("consent_HEALTH_DATA") !== "on")
    return { error: "Please accept the privacy policy and health-data consent to create an account." };
  if (!emailReady() && !devMode()) return { error: NOT_READY };

  const byEmail = await db.user.findUnique({ where: { email } });
  if (byEmail) {
    if (!(await isPendingRegistration(byEmail))) return { error: "An account already exists for this email. Please log in, or use “Forgot password”." };
    if (!isStale(byEmail)) return { error: "A registration for this email is waiting to be confirmed. Check your inbox (and spam folder), or resend the confirmation email from the login page.", unverifiedEmail: email };
    await db.user.delete({ where: { id: byEmail.id } }); // expired, never-confirmed registration: holds no data
  }
  const byMobile = await db.user.findUnique({ where: { mobile } });
  if (byMobile) {
    if (!(await isPendingRegistration(byMobile))) return { error: "This mobile number is already linked to another account. Log in with that account's email, or contact the clinic." };
    if (!isStale(byMobile)) return { error: `This mobile number has a registration waiting for email confirmation. Please try again in ${PENDING_MINUTES} minutes or contact the clinic.` };
    await db.user.delete({ where: { id: byMobile.id } });
  }
  // Never attach an account to a clinic record for this mobile unless the email on that record matches.
  const onFile = await db.patient.findUnique({ where: { mobile } });
  if (onFile && (onFile.userId || onFile.email?.trim().toLowerCase() !== email)) {
    await audit(null, "REGISTER_MOBILE_CONFLICT", "Patient", onFile.id);
    return { error: "This mobile number is already on file at the clinic with different details. Please contact the clinic to set up your account." };
  }

  const consents = Object.fromEntries(Object.keys(CONSENT_TYPES).map((k) => [k, fd.get(`consent_${k}`) === "on"]));
  const user = await db.user.create({
    data: { role: "PATIENT", name: `${firstName} ${lastName}`.trim(), email, mobile, passwordHash: await bcrypt.hash(password, BCRYPT_COST) },
  });
  const r = await sendLink(user.id, "VERIFY_EMAIL", email, { firstName, lastName, dob, consents });
  if (!r.sent && !devMode()) {
    await db.user.delete({ where: { id: user.id } });
    return { error: "We couldn't send the confirmation email. Please check the address and try again." };
  }
  await audit(null, "REGISTER_PENDING", "User", user.id);
  return { message: `We've sent a confirmation link to ${email}. Open it within ${TOKEN_TTL_MIN} minutes to activate your account (check your spam folder too).`, devLink: r.devLink, unverifiedEmail: email };
}

export async function resendVerification(_: AuthState, fd: FormData): Promise<AuthState> {
  const email = normaliseEmail(str(fd, "email"));
  if (!email) return { error: "Enter a valid email address." };
  if (!emailReady() && !devMode()) return { error: NOT_READY };
  const generic = `If there is an unconfirmed account for ${email}, we've sent a new confirmation link. It expires in ${TOKEN_TTL_MIN} minutes. ${RATE_NOTE}`;
  const u = await db.user.findUnique({ where: { email } });
  if (!u || u.role !== "PATIENT" || u.emailVerifiedAt || !u.active) return { message: generic };
  if (await linkRateLimited(u.id, "VERIFY_EMAIL")) return { message: generic };
  const last = await db.authToken.findFirst({ where: { userId: u.id, purpose: "VERIFY_EMAIL" }, orderBy: { createdAt: "desc" } });
  const r = await sendLink(u.id, "VERIFY_EMAIL", email, last?.data ? JSON.parse(last.data) : undefined);
  await audit(null, "VERIFY_EMAIL_RESENT", "User", u.id);
  return { message: generic, devLink: r.devLink };
}

export async function confirmEmailVerification(_: AuthState, fd: FormData): Promise<AuthState> {
  const raw = str(fd, "token");
  const c = await checkToken(raw, "VERIFY_EMAIL");
  if (!c.ok) return { error: TOKEN_ERRORS[c.reason] };
  const u = c.token.user;
  if (u.role === "DOCTOR" && u.email === c.token.email) return confirmPractitionerEmail(raw, u.id);
  if (u.role !== "PATIENT" || u.email !== c.token.email) return { error: TOKEN_ERRORS.invalid };
  if (u.emailVerifiedAt) { await consumeToken(raw, "VERIFY_EMAIL"); redirect("/login?verified=1"); }

  const reg = (c.token.data ? JSON.parse(c.token.data) : {}) as { firstName?: string; lastName?: string; dob?: string; consents?: Record<string, boolean> };
  let patient = await db.patient.findUnique({ where: { userId: u.id } });
  if (!patient) {
    if (!u.mobile) return { error: "Your account is missing a mobile number. Please contact the clinic." };
    const found = await findOrCreatePatientByMobile(u.mobile, { verifiedEmail: u.email }, { firstName: reg.firstName ?? u.name, lastName: reg.lastName, email: u.email, dob: reg.dob });
    if (found.conflict || (found.patient.userId && found.patient.userId !== u.id)) {
      await audit(null, "REGISTER_MOBILE_CONFLICT", "User", u.id);
      return { error: "This mobile number is already on file at the clinic with different details. Please contact the clinic to set up your account." };
    }
    patient = found.patient;
  }
  const used = await consumeToken(raw, "VERIFY_EMAIL");
  if (!used.ok) return { error: TOKEN_ERRORS[used.reason] };

  const isNewLink = !patient.userId;
  await db.$transaction([
    db.user.update({ where: { id: u.id }, data: { emailVerifiedAt: new Date() } }),
    db.patient.update({ where: { id: patient.id }, data: { userId: u.id, email: u.email, dob: patient.dob ?? reg.dob ?? null } }),
    ...(isNewLink && reg.consents
      ? Object.keys(CONSENT_TYPES).map((type) => db.consent.create({ data: { patientId: patient.id, mobile: patient.mobile, type, granted: !!reg.consents![type], source: "REGISTRATION" } }))
      : []),
  ]);
  await linkGuestRecords(patient.id, u.id, u.email!);
  await audit({ uid: u.id, role: "PATIENT" }, "EMAIL_VERIFIED", "Patient", patient.id);
  if (emailConfigured() && isNewLink) await sendWelcomeEmail(u.email!, reg.firstName ?? patient.firstName, patient.patientCode, `welcome-${u.id}`);
  redirect("/login?verified=1");
}

/** From an expired (or already replaced) verification link: email a fresh one. Same answer in every case. */
export async function resendExpiredVerification(_: AuthState, fd: FormData): Promise<AuthState> {
  const generic = `If this account still needs confirming, we've emailed a new link. It expires in ${TOKEN_TTL_MIN} minutes. ${RATE_NOTE}`;
  if (!emailReady() && !devMode()) return { error: NOT_READY };
  const t = await findToken(str(fd, "token"));
  const u = t?.user;
  if (!t || t.purpose !== "VERIFY_EMAIL" || !u || u.role !== "PATIENT" || u.emailVerifiedAt || !u.active || u.email !== t.email) return { message: generic };
  if (await linkRateLimited(u.id, "VERIFY_EMAIL")) return { message: generic };
  const r = await sendLink(u.id, "VERIFY_EMAIL", u.email!, t.data ? JSON.parse(t.data) : undefined, { expiredResend: true });
  await audit(null, "VERIFY_EMAIL_RESENT", "User", u.id, { from: "expired_link" });
  return { message: generic, devLink: r.devLink };
}

// ───────────────────────── Login ─────────────────────────

export async function loginPatient(s: AuthState, fd: FormData): Promise<AuthState> {
  return withFields(await login(s, fd), fd, ["email"]);
}

async function login(_: AuthState, fd: FormData): Promise<AuthState> {
  const email = normaliseEmail(str(fd, "email"));
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email address and password." };
  if (await loginThrottled(email)) return { error: `Too many failed attempts. Please wait ${LOGIN_FAILS.windowMin} minutes or reset your password.` };
  const u = await db.user.findUnique({ where: { email } });
  const ok = await passwordMatches(u?.role === "PATIENT" ? u.passwordHash : null, password);
  if (!u || u.role !== "PATIENT" || !ok) {
    await audit(null, "PATIENT_LOGIN_FAILED", "EmailHash", emailKey(email));
    return { error: "Incorrect email or password. If you have never set a password (for example, you used to log in with a code), use “Forgot password” to set one." };
  }
  if (!u.active) return { error: "This account has been deactivated. Please contact the clinic." };
  if (!u.emailVerifiedAt) return { error: "Please confirm your email address before logging in. We can send you a new confirmation link.", unverifiedEmail: email };
  const patient = await db.patient.findUnique({ where: { userId: u.id } });
  if (!patient) return { error: "Your patient record is not set up yet. Please contact the clinic." };
  await startSession(u);
  await linkGuestRecords(patient.id, u.id, email);
  await audit({ uid: u.id, role: "PATIENT" }, "LOGIN", "User", u.id);
  const next = str(fd, "next");
  redirect(next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/dashboard");
}

// ───────────────────────── Forgot / reset / change password ─────────────────────────

export async function requestPasswordReset(_: AuthState, fd: FormData): Promise<AuthState> {
  const email = normaliseEmail(str(fd, "email"));
  if (!email) return { error: "Enter a valid email address." };
  if (!emailReady() && !devMode()) return { error: NOT_READY };
  const generic = `If a patient account exists for ${email}, we've sent a link to reset your password. It expires in ${TOKEN_TTL_MIN} minutes. ${RATE_NOTE}`;
  const u = await db.user.findUnique({ where: { email } });
  if (!u || u.role !== "PATIENT" || !u.active) return { message: generic };
  if (await linkRateLimited(u.id, "RESET_PASSWORD")) return { message: generic };
  const r = await sendLink(u.id, "RESET_PASSWORD", email);
  await audit(null, "PASSWORD_RESET_REQUESTED", "User", u.id);
  return { message: generic, devLink: r.devLink };
}

export async function resetPassword(_: AuthState, fd: FormData): Promise<AuthState> {
  const raw = str(fd, "token");
  const password = String(fd.get("password") ?? ""), confirm = String(fd.get("confirmPassword") ?? "");
  const c = await checkToken(raw, "RESET_PASSWORD");
  if (!c.ok) return { error: TOKEN_ERRORS[c.reason] };
  const u = c.token.user;
  if (u.role !== "PATIENT" || !u.active || u.email !== c.token.email) return { error: TOKEN_ERRORS.invalid };
  const pwErr = passwordProblem(password, u.email);
  if (pwErr) return { error: pwErr };
  if (password !== confirm) return { error: "The two passwords do not match." };
  const used = await consumeToken(raw, "RESET_PASSWORD");
  if (!used.ok) return { error: TOKEN_ERRORS[used.reason] };

  // The link proves the person controls this email, so an existing patient whose email was never
  // confirmed (accounts from before email verification) is confirmed too.
  const hasPatient = !!(await db.patient.findUnique({ where: { userId: u.id }, select: { id: true } }));
  await db.user.update({
    where: { id: u.id },
    data: {
      passwordHash: await bcrypt.hash(password, BCRYPT_COST),
      sessionVersion: { increment: 1 }, // signs out every device
      ...(hasPatient && !u.emailVerifiedAt ? { emailVerifiedAt: new Date() } : {}),
    },
  });
  await db.authToken.updateMany({ where: { userId: u.id, purpose: "RESET_PASSWORD", usedAt: null }, data: { usedAt: new Date() } });
  await audit({ uid: u.id, role: "PATIENT" }, "PASSWORD_RESET", "User", u.id);
  if (emailConfigured()) await sendSecurityNotice(u.email!, "password changed", "The password for your PARMSUKH patient account was just reset, and all devices were signed out.");
  redirect(hasPatient ? "/login?reset=1" : "/login?reset=1&confirm=1");
}

export async function changePassword(_: AuthState, fd: FormData): Promise<AuthState> {
  const { session } = await requirePatient();
  const u = await db.user.findUniqueOrThrow({ where: { id: session.uid } });
  const current = String(fd.get("currentPassword") ?? ""), password = String(fd.get("password") ?? ""), confirm = String(fd.get("confirmPassword") ?? "");
  if (!(await passwordMatches(u.passwordHash, current))) {
    await audit(session, "PASSWORD_CHANGE_FAILED", "User", u.id);
    return { error: "Your current password is incorrect." };
  }
  const pwErr = passwordProblem(password, u.email);
  if (pwErr) return { error: pwErr };
  if (password !== confirm) return { error: "The two new passwords do not match." };
  const updated = await db.user.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(password, BCRYPT_COST), sessionVersion: { increment: 1 } } });
  await startSession(updated); // keep this device signed in; all others are signed out
  await audit(session, "PASSWORD_CHANGED", "User", u.id);
  if (emailConfigured() && u.email) await sendSecurityNotice(u.email, "password changed", "The password for your PARMSUKH patient account was changed, and other devices were signed out.");
  return { message: "Password changed. Other devices have been signed out." };
}

// ───────────────────────── Change email ─────────────────────────

export async function requestEmailChange(s: AuthState, fd: FormData): Promise<AuthState> {
  return withFields(await emailChangeRequest(s, fd), fd, ["newEmail"]);
}

async function emailChangeRequest(_: AuthState, fd: FormData): Promise<AuthState> {
  const { session } = await requirePatient();
  const u = await db.user.findUniqueOrThrow({ where: { id: session.uid } });
  const newEmail = normaliseEmail(str(fd, "newEmail"));
  if (!newEmail) return { error: "Enter a valid new email address." };
  if (newEmail === u.email) return { error: "That is already your email address." };
  if (!(await passwordMatches(u.passwordHash, String(fd.get("password") ?? "")))) {
    await audit(session, "EMAIL_CHANGE_FAILED", "User", u.id);
    return { error: "Your password is incorrect." };
  }
  if (!emailReady() && !devMode()) return { error: NOT_READY };
  if (await db.user.findUnique({ where: { email: newEmail }, select: { id: true } })) return { error: "That email address is already used by another account." };
  if (await linkRateLimited(u.id, "CHANGE_EMAIL")) return { error: `Please wait before requesting another link. ${RATE_NOTE}` };
  const r = await sendLink(u.id, "CHANGE_EMAIL", newEmail);
  if (!r.sent && !devMode()) return { error: "We couldn't send an email to that address. Please check it and try again." };
  if (emailConfigured() && u.email) await sendSecurityNotice(u.email, "email change requested", `A request was made to change the email address of your PARMSUKH patient account to ${maskEmail(newEmail)}. Nothing changes until the new address is confirmed.`);
  await audit(session, "EMAIL_CHANGE_REQUESTED", "User", u.id);
  return { message: `We've sent a confirmation link to ${newEmail}. Your email will change once you open it (within ${TOKEN_TTL_MIN} minutes).`, devLink: r.devLink };
}

export async function confirmEmailChange(_: AuthState, fd: FormData): Promise<AuthState> {
  const raw = str(fd, "token");
  const c = await checkToken(raw, "CHANGE_EMAIL");
  if (!c.ok) return { error: TOKEN_ERRORS[c.reason] };
  const u = c.token.user, newEmail = c.token.email;
  if (u.role !== "PATIENT" || !u.active) return { error: TOKEN_ERRORS.invalid };
  if (await db.user.findFirst({ where: { email: newEmail, id: { not: u.id } }, select: { id: true } })) return { error: "That email address is now used by another account." };
  const used = await consumeToken(raw, "CHANGE_EMAIL");
  if (!used.ok) return { error: TOKEN_ERRORS[used.reason] };
  const oldEmail = u.email;
  await db.$transaction([
    db.user.update({ where: { id: u.id }, data: { email: newEmail, emailVerifiedAt: new Date() } }),
    db.patient.updateMany({ where: { userId: u.id }, data: { email: newEmail } }),
    db.authToken.updateMany({ where: { userId: u.id, usedAt: null, purpose: { in: ["RESET_PASSWORD", "VERIFY_EMAIL"] } }, data: { usedAt: new Date() } }),
  ]);
  await audit({ uid: u.id, role: "PATIENT" }, "EMAIL_CHANGED", "User", u.id);
  if (emailConfigured() && oldEmail) await sendSecurityNotice(oldEmail, "email address changed", `The email address of your PARMSUKH patient account was changed to ${maskEmail(newEmail)}.`);
  const s = await getSession();
  redirect(s?.uid === u.id ? "/dashboard/profile?email=changed" : "/login?emailChanged=1");
}

// ───────────────────────── Practitioner self-registration (SRS v1.3 §8) ─────────────────────────

const PRACTITIONER_FIELDS = ["practiceType", "name", "email", "mobile"];
export async function registerPractitioner(s: AuthState, fd: FormData): Promise<AuthState> {
  return withFields(await registerPractitionerInner(s, fd), fd, PRACTITIONER_FIELDS);
}

/**
 * Creates a practitioner account in DRAFT. The practitioner confirms their email, signs in, completes their profile,
 * uploads documents and submits for verification. Nobody can book them until an administrator approves them.
 */
async function registerPractitionerInner(_: AuthState, fd: FormData): Promise<AuthState> {
  const practiceType = str(fd, "practiceType");
  const name = str(fd, "name").slice(0, 120);
  const email = normaliseEmail(str(fd, "email"));
  const mobile = normaliseMobile(str(fd, "mobile"));
  const password = String(fd.get("password") ?? ""), confirm = String(fd.get("confirmPassword") ?? "");
  if (practiceType !== "NATURAL" && practiceType !== "PHYSIOTHERAPY") return { error: "Choose whether you are a natural healthcare practitioner or a physiotherapist." };
  if (!name) return { error: "Enter your name as it should appear to patients." };
  if (!email) return { error: "Enter a valid email address." };
  if (!mobile) return { error: "Enter a valid 10-digit mobile number." };
  const pwErr = passwordProblem(password, email);
  if (pwErr) return { error: pwErr };
  if (password !== confirm) return { error: "The two passwords do not match." };
  if (fd.get("declaration") !== "on") return { error: "Please confirm the declaration." };
  if (fd.get("consent_PRIVACY_POLICY") !== "on") return { error: "Please accept the privacy policy." };
  if (!emailReady() && !devMode()) return { error: NOT_READY };

  for (const existing of [await db.user.findUnique({ where: { email } }), await db.user.findUnique({ where: { mobile } })]) {
    if (!existing) continue;
    const pending = existing.role === "DOCTOR" && !existing.emailVerifiedAt && (await db.doctor.findUnique({ where: { userId: existing.id } }))?.selfRegistered;
    if (!pending || !isStale(existing)) return { error: "An account already exists for this email or mobile number. Please sign in, or contact PARMSUKH." };
    // An expired, never-confirmed practitioner registration holds no bookings: remove it.
    await db.doctor.deleteMany({ where: { userId: existing.id } });
    await db.user.delete({ where: { id: existing.id } });
  }

  const { nextDoctorCode } = await import("@/lib/ids");
  const slug = `${name.toLowerCase().replace(/^dr\.?\s+/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "practitioner"}-${Math.random().toString(36).slice(2, 6)}`;
  const user = await db.user.create({ data: { role: "DOCTOR", name, email, mobile, passwordHash: await bcrypt.hash(password, BCRYPT_COST) } });
  const doctor = await db.doctor.create({
    data: {
      userId: user.id, code: await nextDoctorCode(), slug, title: "", qualifications: "", specialisations: "", fee: 0, followUpFee: 0, slotMinutes: 30,
      systems: practiceType === "PHYSIOTHERAPY" ? "PHYSIOTHERAPY" : "", practiceType, status: "DRAFT", verified: false, selfRegistered: true,
      bookingMode: practiceType === "PHYSIOTHERAPY" ? "REQUEST" : "INSTANT", languages: "English, Hindi", clinicLocation: "",
      onlineAvailable: false, phoneAvailable: false, inPersonAvailable: true,
    },
  });
  const r = await sendLink(user.id, "VERIFY_EMAIL", email, { firstName: name, practitioner: true });
  if (!r.sent && !devMode()) {
    await db.doctor.delete({ where: { id: doctor.id } });
    await db.user.delete({ where: { id: user.id } });
    return { error: "We couldn't send the confirmation email. Please check the address and try again." };
  }
  await audit(null, "PRACTITIONER_REGISTERED", "Doctor", doctor.id, { practiceType });
  return { message: `We've sent a confirmation link to ${email}. Open it within ${TOKEN_TTL_MIN} minutes, then sign in to complete your profile (check your spam folder too).`, devLink: r.devLink };
}

async function confirmPractitionerEmail(raw: string, userId: string): Promise<AuthState> {
  const used = await consumeToken(raw, "VERIFY_EMAIL");
  if (!used.ok) return { error: TOKEN_ERRORS[used.reason] };
  await db.user.update({ where: { id: userId }, data: { emailVerifiedAt: new Date() } });
  await audit({ uid: userId, role: "DOCTOR" }, "EMAIL_VERIFIED", "User", userId);
  redirect("/staff-login?verified=1");
}

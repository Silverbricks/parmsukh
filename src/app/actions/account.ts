"use server";
import { limited } from "@/lib/rate-limit";
import bcrypt from "bcryptjs";
import { createHash } from "crypto";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession, requirePatient, startSession } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { publicRegistrationOpen } from "@/lib/registration";
import { findOrCreatePatientByMobile, linkGuestRecords } from "@/lib/clinical";
import { CONSENT_TYPES, MIN_PASSWORD, PATIENT_MIN_PASSWORD } from "@/lib/constants";
import { passwordIssue } from "@/lib/password-rules";
import { emailConfigured, emailLang, maskEmail, sendCodeEmail, sendSecurityNotice, sendWelcomeEmail } from "@/lib/email";
import { str } from "@/lib/format";
import { normaliseEmail, normaliseMobile } from "@/lib/otp";
import { openAddress, readAddressForm, readMobile, sealAddress, storeAddress } from "@/lib/user-address";
import { POLICY_VERSIONS, isGender, isTitle, readConcerns } from "@/lib/registry-rules";
import { sealText } from "@/lib/secure-data";
import {
  CODE_TTL_MIN, PENDING_REGISTRATION_MIN, checkCode, codeWait, consumeCode, issueCode, lastCodeData, revokeCodes,
  type CodeProblem, type TokenPurpose,
} from "@/lib/tokens";
import { getLocale, getT } from "@/i18n/server";
import type { T, Vars } from "@/i18n/format";

/**
 * Patient accounts: email + password. The email is confirmed with a 6-digit code before the account can sign in
 * (Commercial Launch SRS, 16 Dec 2026: codes replaced the emailed links for confirming an email, resetting a password
 * and changing the email). Mobile numbers are confirmed separately by SMS code (actions/mobile.ts).
 * Responses never reveal whether an email has an account, except to its signed-in owner.
 */

/** step "code": the form now asks for the code sent to `unverifiedEmail` (or, for an email change, the new address). */
export type AuthState = {
  error?: string; message?: string; devCode?: string; unverifiedEmail?: string; step?: "code"; practitioner?: boolean;
  fields?: Record<string, string>;
} | null;

/** React clears a form after each submission: hand back what was typed (never passwords) so nothing is lost on an error. */
const keep = (fd: FormData, names: string[]) => Object.fromEntries(names.map((n) => [n, String(fd.get(n) ?? "").slice(0, 200)]));
const withFields = (r: AuthState, fd: FormData, names: string[]): AuthState => (r?.error ? { ...r, fields: keep(fd, names) } : r);

const BCRYPT_COST = 12;
const LOGIN_FAILS = { max: 8, windowMin: 15 };
/** Where a sign-in may return to: a plain path on this site (no "//", backslashes, tabs or other control characters). */
const SAFE_NEXT = /^\/(?![/\\])[\w\-/?=&.%~+,]*$/;

// Development only (never in production): show codes on screen so the flows work without an email provider.
const devMode = () => process.env.DEV_SHOW_OTP === "true" && process.env.NODE_ENV !== "production";
const emailReady = () => emailConfigured() && (!!process.env.APP_URL?.trim() || process.env.NODE_ENV !== "production");
const codeError = (t: T, reason: CodeProblem) => t(`auth.code.${reason}`);
const slowDown = (t: T, wait: number) => ({ error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) });

let dummyHash: string | undefined;
async function passwordMatches(hash: string | null | undefined, password: string) {
  // Compare against a dummy hash when there is none, so response time does not reveal which emails exist.
  dummyHash ??= await bcrypt.hash("parmsukh-timing-equaliser", BCRYPT_COST);
  const ok = await bcrypt.compare(password, hash ?? dummyHash);
  return ok && !!hash;
}

/** Patients need 6+ characters, staff and practitioners 8+ (owner decision 2026-12-20); see lib/password-rules.ts. */
function passwordProblem(t: T, pw: string, email?: string | null, min: number = MIN_PASSWORD) {
  const p = passwordIssue(pw, { min, email });
  return p ? t(`auth.msg.${p}`, { min }) : null;
}
const patientPasswordProblem = (t: T, pw: string, email?: string | null) => passwordProblem(t, pw, email, PATIENT_MIN_PASSWORD);

const emailKey = (email: string) => createHash("sha256").update(`login:${email}`).digest("hex").slice(0, 32);

async function loginThrottled(email: string) {
  const n = await db.auditLog.count({
    where: { action: "PATIENT_LOGIN_FAILED", entity: "EmailHash", entityId: emailKey(email), createdAt: { gt: new Date(Date.now() - LOGIN_FAILS.windowMin * 60_000) } },
  });
  return n >= LOGIN_FAILS.max;
}

const isPendingRegistration = async (u: { id: string; role: string; emailVerifiedAt: Date | null; passwordHash: string | null }) =>
  u.role === "PATIENT" && !u.emailVerifiedAt && !(await db.patient.findUnique({ where: { userId: u.id }, select: { id: true } }));
const isStale = (u: { createdAt: Date }) => u.createdAt.getTime() < Date.now() - PENDING_REGISTRATION_MIN * 60_000;

/** Security notice in the account holder's language (titles and bodies from emails.security.*). */
async function notice(to: string, locale: string | null | undefined, title: string, body: string, vars?: Vars) {
  const { t } = await emailLang(locale);
  await sendSecurityNotice(to, t(`emails.security.${title}`), t(`emails.security.${body}`, vars), locale);
}

/** Every code check is audited by a hash of the address only (never the address or the code). */
const auditCode = (purpose: TokenPurpose, email: string, ok: boolean, why?: string) =>
  audit(null, ok ? "CODE_ACCEPTED" : "CODE_REJECTED", "EmailHash", emailKey(email), { purpose, ...(why ? { why } : {}) });

/** opts.locale: the recipient's language for the email (their saved User.locale, or the current page language for a new registration). */
async function sendCode(userId: string, purpose: TokenPurpose, to: string, data?: unknown, opts: { locale?: string | null } = {}) {
  const { code, id } = await issueCode(userId, purpose, to, data);
  let sent = false, providerMessageId: string | undefined;
  const { firstName, practitioner } = (data as { firstName?: string; practitioner?: boolean } | undefined) ?? {};
  if (emailConfigured()) {
    // One idempotency key per code: retries can never deliver the same email twice.
    const r = await sendCodeEmail(to, purpose, code, CODE_TTL_MIN, { idempotencyKey: `code-${id}`, firstName, practitioner, locale: opts.locale });
    sent = r.ok;
    if (r.ok) providerMessageId = r.id;
  }
  // Not delivered: revoke the code so nothing unusable stays active.
  if (!sent && emailConfigured()) await db.authToken.update({ where: { id }, data: { usedAt: new Date() } });
  // Outbox record without the code (codes are never stored or logged in readable form).
  await db.notification.create({ data: { userId, email: to, channel: "EMAIL", subject: purpose, message: "Account code email (code not stored).", status: sent ? "SENT" : emailConfigured() ? "FAILED" : "QUEUED", providerMessageId } });
  return { sent, devCode: devMode() ? code : undefined };
}

/** Per IP (and per device, see rate-limit.ts): how many codes may be typed in. Each code also allows only 5 tries. */
async function codeCheckLimited(t: T) {
  const wait = await limited("codeCheck");
  return wait ? slowDown(t, wait) : null;
}

// ───────────────────────── Registration & email confirmation ─────────────────────────

const REGISTER_FIELDS = ["title", "gender", "firstName", "middleName", "lastName", "otherConcern", "comments", "consent_TERMS_PRIVACY", "dob", "mobile", "dialCode", "email", "country", "region", "city", "street", "postcode", ...Object.keys(CONSENT_TYPES).map((k) => `consent_${k}`)];
export async function registerPatient(s: AuthState, fd: FormData): Promise<AuthState> {
  return withFields(await register(s, fd), fd, REGISTER_FIELDS);
}

async function register(_: AuthState, fd: FormData): Promise<AuthState> {
  const t = await getT();
  // Owner decision R-D6 (31 Dec 2026): closed registration. Checked on the server, before anything is read or stored.
  if (!publicRegistrationOpen()) return { error: t("auth.closed.action") };
  const wait = await limited("register");
  if (wait) return slowDown(t, wait);
  const email = normaliseEmail(str(fd, "email"));
  // Mobile with its country code: stored as E.164, Indian numbers keep the 10-digit key.
  const phone = readMobile(str(fd, "dialCode"), str(fd, "mobile"));
  const mobile = phone?.key ?? null;
  const firstName = str(fd, "firstName").slice(0, 80), lastName = str(fd, "lastName").slice(0, 80), middleName = str(fd, "middleName").slice(0, 80);
  const title = str(fd, "title"), gender = str(fd, "gender");
  const dob = str(fd, "dob");
  // Patient Registry SRS: the whole address is optional. When any part is filled in, it is checked as a whole.
  const anyAddress = ["city", "street", "postcode"].some((k) => str(fd, k));
  const addr = anyAddress ? await readAddressForm(fd) : null;
  if (addr && "problem" in addr) return { error: t(`address.reg.err.${addr.problem}`) };
  const password = String(fd.get("password") ?? ""), confirm = String(fd.get("confirmPassword") ?? "");
  if (!isTitle(title)) return { error: t("registry.err.title") };
  if (!firstName) return { error: t("auth.msg.firstNameRequired") };
  if (!lastName) return { error: t("registry.err.lastName") };
  if (!isGender(gender)) return { error: t("registry.err.gender") };
  if (dob && (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || new Date(dob) > new Date() || new Date(dob) < new Date("1900-01-01"))) return { error: t("auth.msg.dobInvalid") };
  const concerns = readConcerns(fd.getAll("concerns").map(String), fd.get("otherConcern"), fd.get("comments"));
  if (concerns.concerns.includes("OTHER") && !concerns.other) return { error: t("registry.err.other") };
  if (!email) return { error: t("auth.msg.emailInvalid") };
  if (!mobile) return { error: t("auth.msg.mobileInvalid") };
  // The password is optional (owner decision 2026-12-20): without one, the patient signs in with an emailed code and
  // may create a password later. When one is given, it must meet the patient rules and be typed the same twice.
  if (password || confirm) {
    const pwErr = patientPasswordProblem(t, password, email);
    if (pwErr) return { error: pwErr };
    if (password !== confirm) return { error: t("auth.msg.pwMismatch") };
  }
  if (fd.get("consent_TERMS_PRIVACY") !== "on") return { error: t("registry.err.consent") };
  if (!emailReady() && !devMode()) return { error: t("auth.msg.notReady") };

  // Security audit 2026-12-12: the page never reveals whether an email or mobile is already registered. Every outcome
  // below shows the same "enter the code" reply; what actually happened is explained only in an email to the inbox.
  const sameReply: AuthState = { message: t("auth.msg.registered", { email, minutes: CODE_TTL_MIN }), unverifiedEmail: email, step: "code" };
  const blocked = async (why: string) => {
    await audit(null, "REGISTER_BLOCKED", "EmailHash", emailKey(email), { why });
    if (emailConfigured()) await notice(email, await getLocale(), "registerBlockedTitle", "registerBlockedBody");
    return sameReply;
  };
  const byEmail = await db.user.findUnique({ where: { email } });
  if (byEmail) {
    if (!(await isPendingRegistration(byEmail))) {
      await audit(null, "REGISTER_EXISTING_EMAIL", "User", byEmail.id);
      if (emailConfigured()) await notice(email, byEmail.locale, "registerAttemptTitle", "registerAttemptBody");
      return sameReply;
    }
    if (!isStale(byEmail)) return sameReply; // an unconfirmed registration is waiting; "send a new code" is offered

    await db.user.delete({ where: { id: byEmail.id } }); // expired, never-confirmed registration: holds no data
  }
  const byMobile = await db.user.findUnique({ where: { mobile } });
  if (byMobile) {
    if (!(await isPendingRegistration(byMobile))) return blocked("mobile");
    if (!isStale(byMobile)) return blocked("mobilePending");
    await db.user.delete({ where: { id: byMobile.id } });
  }
  // Never attach an account to a clinic record for this mobile unless the email on that record matches.
  const onFile = await db.patient.findUnique({ where: { mobile } });
  if (onFile && (onFile.userId || onFile.email?.trim().toLowerCase() !== email)) {
    await audit(null, "REGISTER_MOBILE_CONFLICT", "Patient", onFile.id);
    return blocked("clinicRecord");
  }

  // One required box covers the Terms and the Privacy Policy (recorded as two consents, each with its version).
  const consents = Object.fromEntries(Object.keys(CONSENT_TYPES).map((k) => [k, k === "TERMS" || k === "PRIVACY_POLICY" ? true : fd.get(`consent_${k}`) === "on"]));
  const locale = await getLocale(); // the language they registered in becomes their saved language (emails use it)
  const user = await db.user.create({
    data: { role: "PATIENT", name: `${firstName} ${lastName}`.trim(), email, mobile, locale, passwordHash: password ? await bcrypt.hash(password, BCRYPT_COST) : null },
  });
  // The address waits, encrypted, with the code until the email address is confirmed.
  const r = await sendCode(user.id, "VERIFY_EMAIL", email, {
    firstName, lastName, middleName, title, gender, dob, consents, consentAt: new Date().toISOString(), versions: POLICY_VERSIONS,
    address: addr && "value" in addr ? sealAddress(addr.value) : null, phone: phone!.e164,
    concerns: concerns.concerns.length || concerns.comments ? sealText(JSON.stringify(concerns)) : "",
  }, { locale });
  if (!r.sent && !devMode()) {
    await db.user.delete({ where: { id: user.id } });
    return { error: t("auth.msg.sendFailed") };
  }
  await audit(null, "REGISTER_PENDING", "User", user.id);
  return { ...sameReply, devCode: r.devCode };
}

/** "Send a new code" for an unconfirmed account (patient or practitioner). Same answer whether or not the account exists. */
export async function resendVerification(_: AuthState, fd: FormData): Promise<AuthState> {
  const t = await getT();
  const wait = await limited("passwordReset");
  if (wait) return slowDown(t, wait);
  const email = normaliseEmail(str(fd, "email"));
  if (!email) return { error: t("auth.msg.emailInvalid") };
  if (!emailReady() && !devMode()) return { error: t("auth.msg.notReady") };
  const practitioner = fd.get("practitioner") === "1";
  const generic: AuthState = { message: t("auth.msg.resendGeneric", { email, minutes: CODE_TTL_MIN, rate: t("auth.msg.rateNote") }), unverifiedEmail: email, step: "code", practitioner };
  const u = await db.user.findUnique({ where: { email } });
  if (!u || (u.role !== "PATIENT" && u.role !== "DOCTOR") || u.emailVerifiedAt || !u.active) return generic;
  // Within the 60-second gap the answer stays generic (a "please wait" here would reveal that the account exists).
  if ((await codeWait(u.id, "VERIFY_EMAIL")) > 0) return generic;
  const r = await sendCode(u.id, "VERIFY_EMAIL", email, await lastCodeData(u.id, "VERIFY_EMAIL"), { locale: u.locale ?? (await getLocale()) });
  await audit(null, "VERIFY_EMAIL_RESENT", "User", u.id);
  return { ...generic, practitioner: u.role === "DOCTOR", devCode: r.devCode };
}

/** Confirms an account's email with the code that was sent to it. */
export async function confirmEmailVerification(_: AuthState, fd: FormData): Promise<AuthState> {
  const t = await getT();
  const email = normaliseEmail(str(fd, "email"));
  const back: AuthState = { unverifiedEmail: email ?? "", step: "code", practitioner: fd.get("practitioner") === "1" };
  const limitedNow = await codeCheckLimited(t);
  if (limitedNow) return { ...back, ...limitedNow };
  if (!email) return { ...back, error: t("auth.msg.emailInvalid") };
  const c = await checkCode("VERIFY_EMAIL", email, str(fd, "code"));
  await auditCode("VERIFY_EMAIL", email, c.ok, c.ok ? undefined : c.reason);
  if (!c.ok) return { ...back, error: codeError(t, c.reason) };
  const u = c.token.user;
  if (u.email !== c.token.email || !u.active) return { ...back, error: codeError(t, "wrong") };
  if (u.role === "DOCTOR") return confirmPractitionerEmail(c.token.id, u.id, t);
  if (u.role !== "PATIENT") return { ...back, error: codeError(t, "wrong") };
  if (u.emailVerifiedAt) { await consumeCode(c.token.id); redirect("/login?verified=1"); }

  const reg = (c.token.data ? JSON.parse(c.token.data) : {}) as {
    firstName?: string; lastName?: string; middleName?: string; title?: string; gender?: string; dob?: string; consents?: Record<string, boolean>;
    consentAt?: string; versions?: { terms: string; privacy: string }; address?: string | null; phone?: string; concerns?: string;
  };
  let patient = await db.patient.findUnique({ where: { userId: u.id } });
  if (!patient) {
    if (!u.mobile) return { ...back, error: t("auth.msg.noMobile") };
    const found = await findOrCreatePatientByMobile(u.mobile, { verifiedEmail: u.email }, { firstName: reg.firstName ?? u.name, lastName: reg.lastName, email: u.email, dob: reg.dob });
    if (found.conflict || (found.patient.userId && found.patient.userId !== u.id)) {
      await audit(null, "REGISTER_MOBILE_CONFLICT", "User", u.id);
      return { ...back, error: t("auth.msg.mobileConflict") };
    }
    patient = found.patient;
  }
  if (!(await consumeCode(c.token.id))) return { ...back, error: codeError(t, "wrong") };

  const isNewLink = !patient.userId;
  const address = reg.address ? openAddress(reg.address) : null;
  const consentAt = reg.consentAt ? new Date(reg.consentAt) : new Date();
  const version = (type: string) => (type === "TERMS" ? reg.versions?.terms : type === "PRIVACY_POLICY" ? reg.versions?.privacy : undefined) ?? null;
  // Exactly what was submitted, kept encrypted and never changed (later admin edits are logged separately).
  const original = sealText(JSON.stringify({
    method: patient.registrationMethod ?? "ONLINE", submittedAt: consentAt.toISOString(),
    title: reg.title ?? "", firstName: reg.firstName ?? "", middleName: reg.middleName ?? "", lastName: reg.lastName ?? "", gender: reg.gender ?? "", dob: reg.dob ?? "",
    email: u.email, mobile: reg.phone ?? u.mobile,
    address: address ? { city: address.city, region: address.region, country: address.country } : null,
    concerns: reg.concerns ?? "", consents: reg.consents ?? {}, versions: reg.versions ?? null,
  }));
  await db.$transaction([
    db.user.update({ where: { id: u.id }, data: { emailVerifiedAt: new Date() } }),
    db.patient.update({
      where: { id: patient.id },
      data: {
        userId: u.id, email: u.email, dob: patient.dob ?? (reg.dob || null),
        ...(isNewLink && reg.title ? {
          title: reg.title, middleName: reg.middleName || null, gender: reg.gender ?? null, lastName: reg.lastName || patient.lastName,
          registrationMethod: patient.registrationMethod ?? "ONLINE", concernsEnc: reg.concerns ?? "",
          originalEnc: patient.originalEnc || original, consentAt, termsVersion: reg.versions?.terms ?? null, privacyVersion: reg.versions?.privacy ?? null,
        } : {}),
      },
    }),
    ...(isNewLink && reg.consents
      ? Object.keys(CONSENT_TYPES).filter((type) => type in reg.consents!).map((type) => db.consent.create({ data: { patientId: patient.id, mobile: patient.mobile, type, granted: !!reg.consents![type], source: "REGISTRATION", version: version(type), createdAt: consentAt } }))
      : []),
  ]);
  await linkGuestRecords(patient.id, u.id, u.email!);
  if (address) {
    await storeAddress(u.id, address);
    const country = await db.country.findUnique({ where: { code: address.country }, select: { name: true } });
    if (country) await db.patient.update({ where: { id: patient.id }, data: { country: country.name } });
  }
  // Only an explicit yes at registration puts the person on the marketing list (registering is never consent).
  if (isNewLink && reg.consents?.MARKETING) await (await import("@/lib/marketing")).setPatientMarketing(u.id, true, "REGISTRATION");
  await audit({ uid: u.id, role: "PATIENT" }, "EMAIL_VERIFIED", "Patient", patient.id);
  if (emailConfigured() && isNewLink) await sendWelcomeEmail(u.email!, reg.firstName ?? patient.firstName, patient.patientCode, `welcome-${u.id}`, u.locale);
  redirect("/login?verified=1");
}

// ───────────────────────── Login ─────────────────────────

export async function loginPatient(s: AuthState, fd: FormData): Promise<AuthState> {
  return withFields(await login(s, fd), fd, ["email"]);
}

async function login(_: AuthState, fd: FormData): Promise<AuthState> {
  const t = await getT();
  const email = normaliseEmail(str(fd, "email"));
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: t("auth.msg.loginMissing") };
  const wait = await limited("patientLogin");
  if (wait) return slowDown(t, wait);
  if (await loginThrottled(email)) return { error: t("auth.msg.throttled", { minutes: LOGIN_FAILS.windowMin }) };
  const u = await db.user.findUnique({ where: { email } });
  const ok = await passwordMatches(u?.role === "PATIENT" ? u.passwordHash : null, password);
  if (!u || u.role !== "PATIENT" || !ok) {
    await audit(null, "PATIENT_LOGIN_FAILED", "EmailHash", emailKey(email));
    return { error: t("auth.msg.loginIncorrect") };
  }
  if (!u.active) return { error: t("auth.msg.deactivated") };
  if (!u.emailVerifiedAt) return { error: t("auth.msg.unverified"), unverifiedEmail: email };
  const patient = await db.patient.findUnique({ where: { userId: u.id } });
  if (!patient) return { error: t("auth.msg.noPatient") };
  await startSession(u);
  await linkGuestRecords(patient.id, u.id, email);
  await audit({ uid: u.id, role: "PATIENT" }, "LOGIN", "User", u.id);
  const next = str(fd, "next");
  redirect(SAFE_NEXT.test(next) ? next : "/account");
}

// ───────────────────────── Sign in with an emailed code ─────────────────────────

/**
 * Patients may sign in with a 6-digit code sent to their email instead of the password (owner "Easy Login" decision,
 * 20 Dec 2026). The reply is the same whether or not the address has an account. Only an active patient account with a
 * patient record gets a code: staff accounts, practitioners and unfinished registrations never do, so this path can
 * never open the staff area. Code rules as every account code (tokens.ts): 5 minutes, 5 tries, once, newest only.
 */
export async function requestSignInCode(_: AuthState, fd: FormData): Promise<AuthState> {
  const t = await getT();
  const wait = await limited("signInCode");
  if (wait) return slowDown(t, wait);
  const email = normaliseEmail(str(fd, "email"));
  if (!email) return { error: t("auth.msg.emailInvalid"), fields: keep(fd, ["email"]) };
  if (!emailReady() && !devMode()) return { error: t("auth.msg.notReady") };
  const generic: AuthState = { message: t("auth.signin.sent", { email, minutes: CODE_TTL_MIN }), unverifiedEmail: email, step: "code" };
  const u = await db.user.findUnique({ where: { email } });
  const patient = u?.role === "PATIENT" && u.active ? await db.patient.findUnique({ where: { userId: u.id }, select: { id: true } }) : null;
  if (!u || !patient) {
    await audit(null, "SIGNIN_CODE_REFUSED", "EmailHash", emailKey(email), { why: !u ? "none" : u.role !== "PATIENT" ? "notPatient" : !u.active ? "inactive" : "noRecord" });
    return generic;
  }
  // Within the 60-second gap the answer stays generic too.
  if ((await codeWait(u.id, "SIGN_IN")) > 0) return generic;
  const r = await sendCode(u.id, "SIGN_IN", email, undefined, { locale: u.locale ?? (await getLocale()) });
  await audit(null, "SIGNIN_CODE_SENT", "User", u.id);
  return { ...generic, devCode: r.devCode };
}

export async function signInWithCode(_: AuthState, fd: FormData): Promise<AuthState> {
  const t = await getT();
  const email = normaliseEmail(str(fd, "email"));
  const back: AuthState = { unverifiedEmail: email ?? "", step: "code" };
  const limitedNow = await codeCheckLimited(t);
  if (limitedNow) return { ...back, ...limitedNow };
  if (!email) return { ...back, error: t("auth.msg.emailInvalid") };
  const c = await checkCode("SIGN_IN", email, str(fd, "code"));
  await auditCode("SIGN_IN", email, c.ok, c.ok ? undefined : c.reason);
  if (!c.ok) return { ...back, error: codeError(t, c.reason) };
  const u = c.token.user;
  const patient = u.role === "PATIENT" && u.active && u.email === c.token.email
    ? await db.patient.findUnique({ where: { userId: u.id } }) : null;
  if (!patient || !(await consumeCode(c.token.id))) return { ...back, error: codeError(t, "wrong") };
  // The code proves the person controls this email (as a password reset does).
  if (!u.emailVerifiedAt) await db.user.update({ where: { id: u.id }, data: { emailVerifiedAt: new Date() } });
  await revokeCodes(u.id, ["SIGN_IN"]);
  await startSession(u);
  await linkGuestRecords(patient.id, u.id, email);
  await audit({ uid: u.id, role: "PATIENT" }, "LOGIN", "User", u.id, { method: "email-code" });
  const next = str(fd, "next");
  redirect(SAFE_NEXT.test(next) ? next : "/account");
}

// ───────────────────────── Forgot / reset / change password ─────────────────────────

export async function requestPasswordReset(_: AuthState, fd: FormData): Promise<AuthState> {
  const t = await getT();
  const wait = await limited("passwordReset");
  if (wait) return slowDown(t, wait);
  const email = normaliseEmail(str(fd, "email"));
  if (!email) return { error: t("auth.msg.emailInvalid") };
  if (!emailReady() && !devMode()) return { error: t("auth.msg.notReady") };
  const generic: AuthState = { message: t("auth.msg.resetGeneric", { email, minutes: CODE_TTL_MIN, rate: t("auth.msg.rateNote") }), unverifiedEmail: email, step: "code" };
  const u = await db.user.findUnique({ where: { email } });
  if (!u || u.role !== "PATIENT" || !u.active) return generic;
  // Within the 60-second gap the answer stays generic (it must not reveal that this address has an account).
  if ((await codeWait(u.id, "RESET_PASSWORD")) > 0) return generic;
  const r = await sendCode(u.id, "RESET_PASSWORD", email, undefined, { locale: u.locale ?? (await getLocale()) });
  await audit(null, "PASSWORD_RESET_REQUESTED", "User", u.id);
  return { ...generic, devCode: r.devCode };
}

export async function resetPassword(_: AuthState, fd: FormData): Promise<AuthState> {
  const t = await getT();
  const email = normaliseEmail(str(fd, "email"));
  const back: AuthState = { unverifiedEmail: email ?? "", step: "code" };
  const limitedNow = await codeCheckLimited(t);
  if (limitedNow) return { ...back, ...limitedNow };
  if (!email) return { ...back, error: t("auth.msg.emailInvalid") };
  const password = String(fd.get("password") ?? ""), confirm = String(fd.get("confirmPassword") ?? "");
  // The password is checked first: a weak or mismatched password must not use up a try of the code.
  const pwErr = patientPasswordProblem(t, password, email);
  if (pwErr) return { ...back, error: pwErr };
  if (password !== confirm) return { ...back, error: t("auth.msg.pwMismatch") };
  const c = await checkCode("RESET_PASSWORD", email, str(fd, "code"));
  await auditCode("RESET_PASSWORD", email, c.ok, c.ok ? undefined : c.reason);
  if (!c.ok) return { ...back, error: codeError(t, c.reason) };
  const u = c.token.user;
  if (u.role !== "PATIENT" || !u.active || u.email !== c.token.email) return { ...back, error: codeError(t, "wrong") };
  if (!(await consumeCode(c.token.id))) return { ...back, error: codeError(t, "wrong") };

  // The code proves the person controls this email, so an existing patient whose email was never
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
  await revokeCodes(u.id, ["RESET_PASSWORD"]);
  await audit({ uid: u.id, role: "PATIENT" }, "PASSWORD_RESET", "User", u.id);
  if (emailConfigured()) await notice(u.email!, u.locale, "passwordChangedTitle", "passwordResetBody");
  redirect(hasPatient ? "/login?reset=1" : "/login?reset=1&confirm=1");
}

export async function changePassword(_: AuthState, fd: FormData): Promise<AuthState> {
  const { session } = await requirePatient();
  const t = await getT();
  const u = await db.user.findUniqueOrThrow({ where: { id: session.uid } });
  const current = String(fd.get("currentPassword") ?? ""), password = String(fd.get("password") ?? ""), confirm = String(fd.get("confirmPassword") ?? "");
  // Always the current password. An account without one creates it through "Forgot password" (a code to its email).
  if (!(await passwordMatches(u.passwordHash, current))) {
    await audit(session, "PASSWORD_CHANGE_FAILED", "User", u.id);
    return { error: t("auth.msg.currentWrong") };
  }
  const pwErr = patientPasswordProblem(t, password, u.email);
  if (pwErr) return { error: pwErr };
  if (password !== confirm) return { error: t("auth.msg.newMismatch") };
  const updated = await db.user.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(password, BCRYPT_COST), sessionVersion: { increment: 1 } } });
  await startSession(updated); // keep this device signed in; all others are signed out
  await audit(session, "PASSWORD_CHANGED", "User", u.id);
  if (emailConfigured() && u.email) await notice(u.email, u.locale, "passwordChangedTitle", "passwordChangedBody");
  return { message: t("auth.msg.pwChanged") };
}

// ───────────────────────── Change email ─────────────────────────

export async function requestEmailChange(s: AuthState, fd: FormData): Promise<AuthState> {
  return withFields(await emailChangeRequest(s, fd), fd, ["newEmail"]);
}

async function emailChangeRequest(_: AuthState, fd: FormData): Promise<AuthState> {
  const { session } = await requirePatient();
  const t = await getT();
  const u = await db.user.findUniqueOrThrow({ where: { id: session.uid } });
  const newEmail = normaliseEmail(str(fd, "newEmail"));
  if (!newEmail) return { error: t("auth.msg.newEmailInvalid") };
  if (newEmail === u.email) return { error: t("auth.msg.sameEmail") };
  // Always needs the current password (an account without one creates it first), so a stolen session cannot move the account.
  if (!(await passwordMatches(u.passwordHash, String(fd.get("password") ?? "")))) {
    await audit(session, "EMAIL_CHANGE_FAILED", "User", u.id);
    return { error: t("auth.msg.pwWrong") };
  }
  if (!emailReady() && !devMode()) return { error: t("auth.msg.notReady") };
  if (await db.user.findUnique({ where: { email: newEmail }, select: { id: true } })) return { error: t("auth.msg.emailTaken") };
  const w = await codeWait(u.id, "CHANGE_EMAIL");
  if (w > 0) return { error: t("auth.code.wait", { seconds: w }) };
  const r = await sendCode(u.id, "CHANGE_EMAIL", newEmail, undefined, { locale: u.locale });
  if (!r.sent && !devMode()) return { error: t("auth.msg.emailSendFailed") };
  if (emailConfigured() && u.email) await notice(u.email, u.locale, "emailChangeRequestedTitle", "emailChangeRequestedBody", { email: maskEmail(newEmail) });
  await audit(session, "EMAIL_CHANGE_REQUESTED", "User", u.id);
  return { message: t("auth.msg.emailChangeSent", { email: newEmail, minutes: CODE_TTL_MIN }), devCode: r.devCode, unverifiedEmail: newEmail, step: "code" };
}

/** Signed in: the code sent to the new address changes the account's email. */
export async function confirmEmailChange(_: AuthState, fd: FormData): Promise<AuthState> {
  const { session } = await requirePatient();
  const t = await getT();
  const pending = await db.authToken.findFirst({ where: { userId: session.uid, purpose: "CHANGE_EMAIL", usedAt: null }, orderBy: { createdAt: "desc" }, select: { email: true } });
  const back: AuthState = { unverifiedEmail: pending?.email ?? "", step: "code" };
  const limitedNow = await codeCheckLimited(t);
  if (limitedNow) return { ...back, ...limitedNow };
  if (!pending) return { error: codeError(t, "wrong") };
  const c = await checkCode("CHANGE_EMAIL", pending.email, str(fd, "code"), session.uid);
  await auditCode("CHANGE_EMAIL", pending.email, c.ok, c.ok ? undefined : c.reason);
  if (!c.ok) return { ...back, error: codeError(t, c.reason) };
  const u = c.token.user, newEmail = c.token.email;
  if (u.role !== "PATIENT" || !u.active) return { ...back, error: codeError(t, "wrong") };
  if (await db.user.findFirst({ where: { email: newEmail, id: { not: u.id } }, select: { id: true } })) return { error: t("auth.msg.emailTakenNow") };
  if (!(await consumeCode(c.token.id))) return { ...back, error: codeError(t, "wrong") };
  const oldEmail = u.email;
  const here = await getSession();
  await db.$transaction([
    // A new sign-in email signs the account out on every other device.
    db.user.update({ where: { id: u.id }, data: { email: newEmail, emailVerifiedAt: new Date(), sessionVersion: { increment: 1 } } }),
    db.patient.updateMany({ where: { userId: u.id }, data: { email: newEmail } }),
    db.authToken.updateMany({ where: { userId: u.id, usedAt: null, purpose: { in: ["RESET_PASSWORD", "VERIFY_EMAIL"] } }, data: { usedAt: new Date() } }),
  ]);
  await audit({ uid: u.id, role: "PATIENT" }, "EMAIL_CHANGED", "User", u.id);
  if (emailConfigured() && oldEmail) await notice(oldEmail, u.locale, "emailChangedTitle", "emailChangedBody", { email: maskEmail(newEmail) });
  if (here?.uid === u.id) {
    const fresh = await db.user.findUnique({ where: { id: u.id } });
    if (fresh) await startSession(fresh);
  }
  redirect("/account/profile?email=changed");
}

// ───────────────────────── Practitioner self-registration (SRS v1.3 §8) ─────────────────────────

const PRACTITIONER_FIELDS = ["practiceType", "name", "email", "mobile"];
export async function registerPractitioner(s: AuthState, fd: FormData): Promise<AuthState> {
  return withFields(await registerPractitionerInner(s, fd), fd, PRACTITIONER_FIELDS);
}

/**
 * Creates a practitioner account in DRAFT. The practitioner confirms their email with a code, signs in, completes their
 * profile, uploads documents and submits for verification. Nobody can book them until an administrator approves them.
 */
async function registerPractitionerInner(_: AuthState, fd: FormData): Promise<AuthState> {
  const t = await getT();
  // Owner decision R-D6: no public practitioner sign-up (and so no public document uploads) while registration is closed.
  if (!publicRegistrationOpen()) return { error: t("auth.closed.pracAction") };
  const wait = await limited("register");
  if (wait) return slowDown(t, wait);
  const practiceType = str(fd, "practiceType");
  const name = str(fd, "name").slice(0, 120);
  const email = normaliseEmail(str(fd, "email"));
  const mobile = normaliseMobile(str(fd, "mobile"));
  const password = String(fd.get("password") ?? ""), confirm = String(fd.get("confirmPassword") ?? "");
  if (practiceType !== "NATURAL" && practiceType !== "PHYSIOTHERAPY") return { error: t("auth.msg.practiceType") };
  if (!name) return { error: t("auth.msg.practitionerName") };
  if (!email) return { error: t("auth.msg.emailInvalid") };
  if (!mobile) return { error: t("auth.msg.mobileInvalid") };
  const pwErr = passwordProblem(t, password, email);
  if (pwErr) return { error: pwErr };
  if (password !== confirm) return { error: t("auth.msg.pwMismatch") };
  if (fd.get("declaration") !== "on") return { error: t("auth.msg.declaration") };
  if (fd.get("consent_PRIVACY_POLICY") !== "on") return { error: t("auth.msg.acceptPrivacy") };
  if (!emailReady() && !devMode()) return { error: t("auth.msg.notReady") };
  const sameReply: AuthState = { message: t("auth.msg.practitionerRegistered", { email, minutes: CODE_TTL_MIN }), unverifiedEmail: email, step: "code", practitioner: true };

  for (const existing of [await db.user.findUnique({ where: { email } }), await db.user.findUnique({ where: { mobile } })]) {
    if (!existing) continue;
    const pending = existing.role === "DOCTOR" && !existing.emailVerifiedAt && (await db.doctor.findUnique({ where: { userId: existing.id } }))?.selfRegistered;
    if (!pending || !isStale(existing)) {
      // Same reply as a new registration; the inbox owner is told by email (security audit 2026-12-12).
      await audit(null, "REGISTER_BLOCKED", "EmailHash", emailKey(email), { why: "practitionerExists" });
      if (emailConfigured()) await notice(email, await getLocale(), existing.email === email ? "registerAttemptTitle" : "registerBlockedTitle", existing.email === email ? "registerAttemptBody" : "registerBlockedBody");
      return sameReply;
    }
    // An expired, never-confirmed practitioner registration holds no bookings: remove it.
    const stale = await db.doctor.findUnique({ where: { userId: existing.id }, select: { id: true } });
    if (stale) await (await import("@/lib/practitioner-documents")).deletePractitionerFiles(stale.id, null);
    await db.doctor.deleteMany({ where: { userId: existing.id } });
    await db.user.delete({ where: { id: existing.id } });
  }

  const { nextDoctorCode } = await import("@/lib/ids");
  const slug = `${name.toLowerCase().replace(/^dr\.?\s+/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "practitioner"}-${Math.random().toString(36).slice(2, 6)}`;
  const locale = await getLocale();
  const user = await db.user.create({ data: { role: "DOCTOR", name, email, mobile, locale, passwordHash: await bcrypt.hash(password, BCRYPT_COST) } });
  const doctor = await db.doctor.create({
    data: {
      userId: user.id, code: await nextDoctorCode(), practitionerNo: await (await import("@/lib/practitioner-admin")).nextPractitionerNo(),
      slug, title: "", qualifications: "", specialisations: "", fee: 0, followUpFee: 0, slotMinutes: 30,
      systems: practiceType === "PHYSIOTHERAPY" ? "PHYSIOTHERAPY" : "", practiceType, status: "DRAFT", verified: false, selfRegistered: true,
      bookingMode: practiceType === "PHYSIOTHERAPY" ? "REQUEST" : "INSTANT", languages: "English, Hindi", clinicLocation: "",
      onlineAvailable: false, phoneAvailable: false, inPersonAvailable: true,
    },
  });
  const r = await sendCode(user.id, "VERIFY_EMAIL", email, { firstName: name, practitioner: true }, { locale });
  if (!r.sent && !devMode()) {
    await (await import("@/lib/practitioner-documents")).deletePractitionerFiles(doctor.id, null);
    await db.doctor.delete({ where: { id: doctor.id } });
    await db.user.delete({ where: { id: user.id } });
    return { error: t("auth.msg.sendFailed") };
  }
  await audit(null, "PRACTITIONER_REGISTERED", "Doctor", doctor.id, { practiceType });
  return { ...sameReply, devCode: r.devCode };
}

async function confirmPractitionerEmail(tokenId: string, userId: string, t: T): Promise<AuthState> {
  if (!(await consumeCode(tokenId))) return { step: "code", practitioner: true, error: codeError(t, "wrong") };
  await db.user.update({ where: { id: userId }, data: { emailVerifiedAt: new Date() } });
  await audit({ uid: userId, role: "DOCTOR" }, "EMAIL_VERIFIED", "User", userId);
  redirect("/staff-login?verified=1");
}

// ───────────────────────── Practitioner invitation / admin reset link ─────────────────────────

/**
 * Manage Practitioners SRS §3: the practitioner opens the single-use link, accepts the platform terms (invitations) and
 * sets their own password. The link works once and expires; a reset also signs out every device. Accepting an invitation
 * confirms the email address but grants no clinical access: the profile stays DRAFT until verified and approved.
 */
export async function acceptPractitionerLink(_: AuthState, fd: FormData): Promise<AuthState> {
  const t = await getT();
  const wait = await limited("passwordReset");
  if (wait) return { error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const { consumePractitionerLink, findPractitionerLink } = await import("@/lib/practitioner-admin");
  const found = await findPractitionerLink(str(fd, "token"));
  if ("error" in found) return { error: t(`practMgmt.link.${found.error}`) };
  const { inv } = found;
  const u = inv.doctor.user;
  if (u.role !== "DOCTOR" || !u.active) return { error: t("practMgmt.link.invalid") };
  const password = String(fd.get("password") ?? ""), confirm = String(fd.get("confirmPassword") ?? "");
  const pwErr = passwordProblem(t, password, u.email);
  if (pwErr) return { error: pwErr };
  if (password !== confirm) return { error: t("auth.msg.pwMismatch") };
  if (inv.kind === "INVITE" && (fd.get("acceptTerms") !== "on" || fd.get("declaration") !== "on")) return { error: t("practMgmt.err.acceptTerms") };
  if (!(await consumePractitionerLink(inv.id))) return { error: t("practMgmt.link.used") };
  await db.user.update({
    where: { id: u.id },
    data: { passwordHash: await bcrypt.hash(password, BCRYPT_COST), emailVerifiedAt: u.emailVerifiedAt ?? new Date(), sessionVersion: { increment: 1 }, locale: u.locale ?? (await getLocale()) },
  });
  await audit({ uid: u.id, role: "DOCTOR" }, inv.kind === "INVITE" ? "PRACTITIONER_INVITE_ACCEPTED" : "PRACTITIONER_LOGIN_RESET_DONE", "Doctor", inv.doctorId, inv.kind === "INVITE" ? { termsVersion: (await import("@/lib/registry-rules")).POLICY_VERSIONS.terms } : undefined);
  redirect(`/staff-login?${inv.kind === "INVITE" ? "invited" : "reset"}=1`);
}

// ───────────────────────── Account invitations (P2, 18 Dec 2026) ─────────────────────────

/**
 * A staff-registered patient activates their online account from the invitation link: they set their own password and
 * accept the Terms and Privacy Policy. Marketing is a separate, unticked choice (registering is never consent to it).
 * The account is created only now, so a manually created patient has no login until they complete this.
 */
export async function acceptPatientInvite(_: AuthState, fd: FormData): Promise<AuthState> {
  const t = await getT();
  const wait = await limited("passwordReset");
  if (wait) return { error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const { consumeInvite, findInvite } = await import("@/lib/invitations");
  const found = await findInvite(str(fd, "token"), "PATIENT");
  if ("error" in found) return { error: t(`users.link.${found.error}`) };
  const { inv } = found;
  const p = inv.patientId ? await db.patient.findUnique({ where: { id: inv.patientId } }) : null;
  if (!p || p.userId) return { error: t("users.link.alreadyActive") };
  // The link was sent to the email on the record; if staff changed it since, this link no longer applies.
  if ((p.email ?? "").toLowerCase() !== inv.email.toLowerCase()) return { error: t("users.link.invalid") };
  const password = String(fd.get("password") ?? ""), confirm = String(fd.get("confirmPassword") ?? "");
  const pwErr = patientPasswordProblem(t, password, inv.email);
  if (pwErr) return { error: pwErr };
  if (password !== confirm) return { error: t("auth.msg.pwMismatch") };
  if (fd.get("acceptTerms") !== "on") return { error: t("users.link.acceptTerms") };
  if (await db.user.findUnique({ where: { email: inv.email }, select: { id: true } })) return { error: t("users.link.emailAccount") };
  if (await db.user.findUnique({ where: { mobile: p.mobile }, select: { id: true } })) return { error: t("users.link.mobileAccount") };
  if (!(await consumeInvite(inv.id))) return { error: t("users.link.used") };
  const marketing = fd.get("marketing") === "on";
  const now = new Date();
  const locale = await getLocale();
  const user = await db.user.create({
    data: { role: "PATIENT", name: `${p.firstName} ${p.lastName ?? ""}`.trim(), email: inv.email, mobile: p.mobile, locale, emailVerifiedAt: now, passwordHash: await bcrypt.hash(password, BCRYPT_COST) },
  });
  await db.$transaction([
    db.patient.update({ where: { id: p.id }, data: { userId: user.id, consentAt: now, termsVersion: POLICY_VERSIONS.terms, privacyVersion: POLICY_VERSIONS.privacy } }),
    db.consent.create({ data: { patientId: p.id, mobile: p.mobile, type: "TERMS", granted: true, source: "INVITATION", version: POLICY_VERSIONS.terms, createdAt: now } }),
    db.consent.create({ data: { patientId: p.id, mobile: p.mobile, type: "PRIVACY_POLICY", granted: true, source: "INVITATION", version: POLICY_VERSIONS.privacy, createdAt: now } }),
    db.consent.create({ data: { patientId: p.id, mobile: p.mobile, type: "MARKETING", granted: marketing, source: "INVITATION", createdAt: now } }),
  ]);
  await linkGuestRecords(p.id, user.id, inv.email);
  if (marketing) await (await import("@/lib/marketing")).setPatientMarketing(user.id, true, "INVITATION");
  await audit({ uid: user.id, role: "PATIENT" }, "PATIENT_INVITE_ACCEPTED", "Patient", p.id, { inviteId: inv.id, marketing });
  redirect("/login?activated=1");
}

/** A new staff member accepts their invitation: sets a password, and the waiting account is switched on. */
export async function acceptStaffInvite(_: AuthState, fd: FormData): Promise<AuthState> {
  const t = await getT();
  const wait = await limited("passwordReset");
  if (wait) return { error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const { consumeInvite, findInvite } = await import("@/lib/invitations");
  const { INVITED_PASSWORD } = await import("@/lib/comm-rules");
  const found = await findInvite(str(fd, "token"), "STAFF");
  if ("error" in found) return { error: t(`users.link.${found.error}`) };
  const { inv } = found;
  const u = inv.userId ? await db.user.findUnique({ where: { id: inv.userId } }) : null;
  // Only the waiting account it was sent for, still waiting, with the same email and role.
  if (!u || u.passwordHash !== INVITED_PASSWORD || u.active || u.email !== inv.email || u.role !== inv.role || u.role === "PATIENT") return { error: t("users.link.invalid") };
  const password = String(fd.get("password") ?? ""), confirm = String(fd.get("confirmPassword") ?? "");
  const pwErr = passwordProblem(t, password, u.email);
  if (pwErr) return { error: pwErr };
  if (password !== confirm) return { error: t("auth.msg.pwMismatch") };
  if (fd.get("acceptTerms") !== "on") return { error: t("users.link.acceptStaffTerms") };
  if (!(await consumeInvite(inv.id))) return { error: t("users.link.used") };
  await db.user.update({
    where: { id: u.id },
    data: { passwordHash: await bcrypt.hash(password, BCRYPT_COST), active: true, emailVerifiedAt: new Date(), sessionVersion: { increment: 1 }, locale: u.locale ?? (await getLocale()) },
  });
  await audit({ uid: u.id, role: u.role as never }, "STAFF_INVITE_ACCEPTED", "User", u.id, { role: u.role });
  await (await import("@/lib/security-alerts")).securityAlert("staff invitation accepted", `${u.name} accepted their invitation and can now sign in as ${u.role}.`);
  redirect("/staff-login?invited=1");
}

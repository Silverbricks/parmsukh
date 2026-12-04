"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { endSession, getSession, startSession } from "@/lib/auth";
import { normaliseEmail, normaliseMobile, sendOtp, verifyOtp } from "@/lib/otp";
import { audit } from "@/lib/audit";
import { findOrCreatePatientByMobile, linkGuestRecords } from "@/lib/clinical";
import { CONSENT_TYPES } from "@/lib/constants";
import { str } from "@/lib/format";

const PURPOSES = ["LOGIN", "REGISTER", "GUEST_BOOKING", "GUEST_ORDER", "TRACK_ORDER"];

export async function requestOtp(emailRaw: string, purpose: string) {
  const email = normaliseEmail(emailRaw);
  if (!email) return { ok: false, error: "Enter a valid email address." };
  if (!PURPOSES.includes(purpose) || purpose === "TRACK_ORDER") return { ok: false, error: "Invalid request." };
  if (purpose === "LOGIN") {
    const u = await db.user.findUnique({ where: { email } });
    if (!u || u.role !== "PATIENT") return { ok: false, error: "No patient account found for this email. Please register or continue as guest." };
  }
  if (purpose === "REGISTER") {
    const u = await db.user.findUnique({ where: { email } });
    if (u) return { ok: false, error: "An account already exists for this email. Please log in." };
  }
  const r = await sendOtp(email, purpose);
  return r.ok ? { ok: true, devOtp: r.devOtp } : { ok: false, error: r.error };
}

export type FormState = { error?: string; ok?: boolean; message?: string } | null;

export async function patientLogin(_: FormState, fd: FormData): Promise<FormState> {
  const email = normaliseEmail(str(fd, "email"));
  if (!email) return { error: "Enter a valid email address." };
  const v = await verifyOtp(email, "LOGIN", str(fd, "otp"));
  if (!v.ok) return { error: v.error };
  const user = await db.user.findUnique({ where: { email }, include: { patient: true } });
  if (!user || user.role !== "PATIENT" || !user.active) return { error: "Account not available." };
  await startSession(user);
  if (user.patient) await linkGuestRecords(user.patient.id, user.id, email);
  await audit({ uid: user.id, role: "PATIENT" }, "LOGIN", "User", user.id);
  const next = str(fd, "next");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
}

export async function patientRegister(_: FormState, fd: FormData): Promise<FormState> {
  const email = normaliseEmail(str(fd, "email"));
  const mobile = normaliseMobile(str(fd, "mobile"));
  const firstName = str(fd, "firstName");
  const dob = str(fd, "dob");
  if (!email) return { error: "Enter a valid email address." };
  if (!mobile) return { error: "Enter a valid 10-digit mobile number." };
  if (!firstName) return { error: "First name is required." };
  if (!dob) return { error: "Date of birth is required." };
  if (fd.get("consent_PRIVACY_POLICY") !== "on" || fd.get("consent_HEALTH_DATA") !== "on")
    return { error: "Please accept the privacy policy and health-data consent to create an account." };
  if (await db.user.findUnique({ where: { email } })) return { error: "An account already exists for this email. Please log in." };
  if (await db.user.findUnique({ where: { mobile } }))
    return { error: "This mobile number is already linked to another account. Log in with that account's email, or contact the clinic." };
  const name = `${firstName} ${str(fd, "lastName")}`.trim();
  const v = await verifyOtp(email, "REGISTER", str(fd, "otp"));
  if (!v.ok) return { error: v.error };

  // Re-use an existing patient record (e.g. registered at reception) only when its email matches – no duplicates,
  // and nobody can attach themselves to another person's records by typing their mobile number.
  const found = await findOrCreatePatientByMobile(mobile, { verifiedEmail: email }, { firstName, lastName: str(fd, "lastName"), email, dob });
  if (found.conflict) {
    await audit(null, "REGISTER_MOBILE_CONFLICT", "Patient", found.conflict.id);
    return { error: "This mobile number is already on file at the clinic with different details. Please contact the clinic to set up your account." };
  }
  const patient = found.patient;
  if (patient.userId) return { error: "This patient record already has an account. Please log in, or contact the clinic." };
  const user = await db.user.create({ data: { role: "PATIENT", name, mobile, email } });
  await db.patient.update({ where: { id: patient.id }, data: { userId: user.id, dob: patient.dob ?? dob, email: patient.email ?? email } });
  for (const type of Object.keys(CONSENT_TYPES)) {
    await db.consent.create({ data: { patientId: patient.id, mobile, type, granted: fd.get(`consent_${type}`) === "on", source: "REGISTRATION" } });
  }
  await linkGuestRecords(patient.id, user.id, email);
  await startSession(user);
  await audit({ uid: user.id, role: "PATIENT" }, "REGISTER", "Patient", patient.id);
  redirect("/dashboard?welcome=1");
}

export async function staffLogin(_: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, "email").toLowerCase();
  const user = await db.user.findUnique({ where: { email } });
  const ok = user?.passwordHash && (await bcrypt.compare(str(fd, "password"), user.passwordHash));
  if (!user || !ok || user.role === "PATIENT") {
    await audit(null, "LOGIN_FAILED", "User", undefined, { email });
    return { error: "Invalid email or password." };
  }
  if (!user.active) return { error: "This account has been deactivated." };
  await startSession(user);
  await audit({ uid: user.id, role: user.role as never }, "LOGIN", "User", user.id);
  const next = str(fd, "next");
  if (/^\/doctor(\/|$)/.test(next) && user.role === "DOCTOR") redirect(next);
  if (/^\/admin(\/|$)/.test(next) && user.role !== "DOCTOR") redirect(next);
  redirect(user.role === "DOCTOR" ? "/doctor" : "/admin");
}

export async function logout() {
  const s = await getSession();
  if (s) await audit(s, "LOGOUT", "User", s.uid);
  await endSession();
  redirect(s && s.role !== "PATIENT" ? "/staff-login" : "/");
}

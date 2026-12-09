import "server-only";
import { LOCALE_COOKIE, isLocale } from "@/i18n/config";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { SESSION_COOKIE, SESSION_HOURS, signSession, verifySession, type Role, type SessionPayload } from "./session";
import { can, type Permission } from "./rbac";

/**
 * The signed cookie is only trusted together with the database: the account must still exist and be
 * active, must not have been signed out everywhere (password reset/change), and a patient must have a
 * verified email. Every page, server action and API route goes through this. Cached per request.
 */
export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const c = await cookies();
  const s = await verifySession(c.get(SESSION_COOKIE)?.value);
  if (!s) return null;
  const u = await db.user.findUnique({ where: { id: s.uid }, select: { active: true, role: true, sessionVersion: true, emailVerifiedAt: true } });
  if (!u || !u.active || u.role !== s.role || u.sessionVersion !== (s.sv ?? 0)) return null;
  if (u.role === "PATIENT" && !u.emailVerifiedAt) return null;
  return s;
});

export async function startSession(user: { id: string; role: string; name: string; sessionVersion?: number }) {
  const role = user.role as Role;
  const token = await signSession({ uid: user.id, role, name: user.name, sv: user.sessionVersion ?? 0 });
  const c = await cookies();
  c.set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", maxAge: SESSION_HOURS[role] * 3600,
  });
  // Language (SRS LANG-005; Global Multilingual SRS §6 "do not force users back to English when they sign in"):
  // a language chosen on this device wins and is saved to the account; on a device with no choice yet, the
  // account's saved language is restored, so it follows the user across devices.
  const saved = await db.user.findUnique({ where: { id: user.id }, select: { locale: true } });
  const here = c.get(LOCALE_COOKIE)?.value;
  if (!isLocale(here) && saved?.locale && isLocale(saved.locale)) c.set(LOCALE_COOKIE, saved.locale, { path: "/", maxAge: 365 * 86400, sameSite: "lax" });
  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date(), ...(isLocale(here) && here !== saved?.locale ? { locale: here } : {}) } });
}

export async function endSession() {
  const c = await cookies();
  c.delete(SESSION_COOKIE);
}

/** Require a permission; redirects to login otherwise. Re-checks that the account is still active. */
export async function requirePermission(perm: Permission, loginPath = "/staff-login") {
  const s = await getSession();
  if (!s || !can(s.role, perm)) redirect(loginPath);
  const user = await db.user.findUnique({ where: { id: s.uid } });
  if (!user || !user.active) redirect(loginPath);
  return s;
}

export async function requireDoctor() {
  const s = await requirePermission("doctor:panel");
  const doctor = await db.doctor.findUnique({ where: { userId: s.uid } });
  if (!doctor || !doctor.active) redirect("/staff-login");
  return { session: s, doctor };
}

export async function requirePatient() {
  const s = await getSession();
  if (!s || s.role !== "PATIENT") redirect("/login");
  const patient = await db.patient.findUnique({ where: { userId: s.uid } });
  if (!patient) redirect("/login");
  return { session: s, patient };
}

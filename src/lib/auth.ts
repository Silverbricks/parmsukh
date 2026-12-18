import "server-only";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "@/i18n/config";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { SESSION_COOKIE, sessionHours, signSession, verifySession, type Role, type SessionPayload } from "./session";
import { can, type Permission } from "./rbac";
import { totpRequired } from "./staff-mfa";
import { freshRoles } from "./roles";

/**
 * The signed cookie is only trusted together with the database: the account must still exist and be
 * active, must not have been signed out everywhere (password reset/change), and a patient must have a
 * verified email. Every page, server action and API route goes through this. Cached per request.
 */
export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const c = await cookies();
  const s = await verifySession(c.get(SESSION_COOKIE)?.value);
  if (!s) return null;
  // The roles editor's current rules (re-read when the copy is old): what this role may do is decided per request.
  await freshRoles();
  const u = await db.user.findUnique({ where: { id: s.uid }, select: { active: true, role: true, sessionVersion: true, emailVerifiedAt: true, totpEnabledAt: true } });
  if (!u || !u.active || u.role !== s.role || u.sessionVersion !== (s.sv ?? 0)) return null;
  if (u.role === "PATIENT" && !u.emailVerifiedAt) return null;
  // Staff sessions count only once the account has an authenticator app (release readiness 13 Dec 2026), so sessions
  // started before it was required, or by any other path, end and the person signs in again with the authenticator.
  if (totpRequired(u.role) && !u.totpEnabledAt) return null;
  return s;
});

export async function startSession(user: { id: string; role: string; name: string; sessionVersion?: number }) {
  const role = user.role as Role;
  const token = await signSession({ uid: user.id, role, name: user.name, sv: user.sessionVersion ?? 0 });
  const c = await cookies();
  c.set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", maxAge: sessionHours(role) * 3600,
  });
  // Language (SRS "Language Preference & Default Settings" §5): the account's saved language wins at sign-in and
  // follows the user across devices; an account with none saved yet is English. A switch in the header changes only
  // this browser until the user saves it on their profile. A language the admin has switched off falls back to English
  // for display, without changing what the user saved.
  const saved = (await db.user.findUnique({ where: { id: user.id }, select: { locale: true } }))?.locale;
  const preferred = isLocale(saved) ? saved : DEFAULT_LOCALE;
  const shown = preferred === DEFAULT_LOCALE || (await db.language.findFirst({ where: { code: preferred, active: true } })) ? preferred : DEFAULT_LOCALE;
  c.set(LOCALE_COOKIE, shown, { path: "/", maxAge: 365 * 86400, sameSite: "lax" });
  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date(), ...(isLocale(saved) ? {} : { locale: DEFAULT_LOCALE }) } });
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

/** Allowed when the role holds any of the permissions (for example practitioner managers and the verification team). */
export async function requireAnyPermission(perms: Permission[], loginPath = "/staff-login") {
  const s = await getSession();
  if (!s || !perms.some((p) => can(s.role, p))) redirect(loginPath);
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

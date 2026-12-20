import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { emailConfigured } from "./email";

/**
 * Staff second sign-in step (Super Admin SRS §16, security audit 2026-12-12, release readiness 13 Dec 2026).
 *
 * 1. Every staff account (all roles except PATIENT) must use an authenticator app. The first sign-in after the
 *    password sets it up (the account is shown a key, confirms one code and receives single-use recovery codes);
 *    afterwards each sign-in asks for a current authenticator code (or a recovery code). There is no switch to turn
 *    this off: it does not depend on email.
 * 2. When the site can send email and the account has no authenticator yet, a 6-digit code is emailed first, so the
 *    authenticator is only ever set up by someone who has both the password and the work mailbox.
 *    STAFF_MFA=off switches off only this emailed code, never the authenticator.
 *
 * Between the steps the browser holds a short-lived signed cookie naming the account and the step still due
 * (no session, no access).
 */
export const MFA_COOKIE = "ps_mfa";
const MFA_MINUTES = 10;
export const MFA_PURPOSE = "STAFF_LOGIN";
export type MfaStage = "email" | "totp" | "enrol";

/**
 * Which second step staff use (owner "Easy Login" decision, 20 Dec 2026):
 *  - "email": STAFF_2FA=email and the site can send email. Every staff sign-in needs the password and a code emailed
 *    to the work address; an authenticator app is optional (an account that has one is asked for it as well). A Super
 *    Admin gets single-use recovery codes at the first such sign-in, usable in place of the emailed code if email fails.
 *  - "authenticator" (default, and the fallback whenever email cannot be sent): the rules in points 1–2 above.
 * There is never a mode without a second step.
 */
export type StaffMode = "email" | "authenticator";
export const staffMode = (): StaffMode => (process.env.STAFF_2FA === "email" && emailConfigured() ? "email" : "authenticator");

/** The emailed code before the authenticator: always in email mode, otherwise only while STAFF_MFA is not "off". */
export const staffMfaEnabled = () => staffMode() === "email" || (process.env.STAFF_MFA !== "off" && emailConfigured());

/** Roles that must use an authenticator app: every staff role, unless staff sign in with emailed codes. */
export const totpRequired = (role: string) => role !== "PATIENT" && staffMode() === "authenticator";

/** Failed authenticator codes allowed per account before the pending sign-in is cancelled (counted over 15 minutes). */
export const TOTP_FAILS = { max: 5, windowMin: 15 };

const key = () => new TextEncoder().encode(`${process.env.AUTH_SECRET ?? ""}:staff-mfa`);

export async function startMfa(uid: string, sv: number, stage: MfaStage = "email") {
  const token = await new SignJWT({ uid, sv, stage }).setProtectedHeader({ alg: "HS256" }).setAudience("staff-mfa")
    .setIssuedAt().setExpirationTime(`${MFA_MINUTES}m`).sign(key());
  (await cookies()).set(MFA_COOKIE, token, {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production",
    path: "/", maxAge: MFA_MINUTES * 60,
  });
}

export async function pendingMfa(): Promise<{ uid: string; sv: number; stage: MfaStage } | null> {
  const v = (await cookies()).get(MFA_COOKIE)?.value;
  if (!v) return null;
  try {
    const { payload } = await jwtVerify(v, key(), { algorithms: ["HS256"], audience: "staff-mfa" });
    const stage = (["email", "totp", "enrol"] as const).find((x) => x === payload.stage) ?? "email";
    return { uid: String(payload.uid), sv: Number(payload.sv ?? 0), stage };
  } catch {
    return null;
  }
}

export async function endMfa() {
  (await cookies()).delete(MFA_COOKIE);
}

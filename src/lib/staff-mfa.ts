import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { emailConfigured } from "./email";

/**
 * Two-step sign-in for staff (Super Admin SRS §16, security audit 2026-12-12): after the password, a 6-digit code
 * is emailed to the staff member and must be entered within 10 minutes.
 *
 * It is ON whenever the site can send email. While email is not configured (no API key yet), staff sign in with the
 * password only; every such sign-in is audited and the admin area shows a warning. Once on, there is no fallback:
 * if a code cannot be sent, sign-in stops instead of skipping the check.
 *
 * Between the two steps the browser holds a short-lived signed cookie naming the account (no session, no access).
 */
export const MFA_COOKIE = "ps_mfa";
const MFA_MINUTES = 10;
export const MFA_PURPOSE = "STAFF_LOGIN";

export const staffMfaEnabled = () => process.env.STAFF_MFA !== "off" && emailConfigured();

const key = () => new TextEncoder().encode(`${process.env.AUTH_SECRET ?? ""}:staff-mfa`);

export async function startMfa(uid: string, sv: number) {
  const token = await new SignJWT({ uid, sv }).setProtectedHeader({ alg: "HS256" }).setAudience("staff-mfa")
    .setIssuedAt().setExpirationTime(`${MFA_MINUTES}m`).sign(key());
  (await cookies()).set(MFA_COOKIE, token, {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production",
    path: "/", maxAge: MFA_MINUTES * 60,
  });
}

export async function pendingMfa(): Promise<{ uid: string; sv: number } | null> {
  const v = (await cookies()).get(MFA_COOKIE)?.value;
  if (!v) return null;
  try {
    const { payload } = await jwtVerify(v, key(), { algorithms: ["HS256"], audience: "staff-mfa" });
    return { uid: String(payload.uid), sv: Number(payload.sv ?? 0) };
  } catch {
    return null;
  }
}

export async function endMfa() {
  (await cookies()).delete(MFA_COOKIE);
}

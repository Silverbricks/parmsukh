import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { staffMode } from "./staff-mfa";
import type { SessionPayload } from "./session";

/**
 * Fresh email verification before high-risk admin actions (owner full-rollout command, 20 Dec 2026): granting or
 * removing Super Admin, resetting a staff password or authenticator, and editing roles and their permissions.
 *
 * It applies when staff sign in with emailed codes (STAFF_2FA=email and email works). In authenticator mode every
 * sign-in already needs the authenticator, and these rules stay as they were. After the staff member types a code
 * emailed to their own work address, a short-lived signed cookie, bound to their account and session version,
 * allows these actions for STEP_UP_MINUTES. Signing out everywhere (session version) cancels it.
 */
export const STEP_UP_PURPOSE = "STAFF_STEP_UP";
export const STEP_UP_MINUTES = 10;
const COOKIE = "ps_stepup";
const key = () => new TextEncoder().encode(`${process.env.AUTH_SECRET ?? ""}:staff-step-up`);

export const stepUpEnforced = () => staffMode() === "email";

export async function grantStepUp(s: Pick<SessionPayload, "uid" | "sv">) {
  const token = await new SignJWT({ uid: s.uid, sv: s.sv ?? 0 }).setProtectedHeader({ alg: "HS256" }).setAudience("staff-step-up")
    .setIssuedAt().setExpirationTime(`${STEP_UP_MINUTES}m`).sign(key());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/admin", maxAge: STEP_UP_MINUTES * 60 });
}

export async function hasFreshStepUp(s: Pick<SessionPayload, "uid" | "sv">) {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  try {
    const { payload } = await jwtVerify(v, key(), { algorithms: ["HS256"], audience: "staff-step-up" });
    return payload.uid === s.uid && Number(payload.sv ?? 0) === (s.sv ?? 0);
  } catch {
    return false;
  }
}

/** True when this action must wait for a fresh email code (email mode, none in the last STEP_UP_MINUTES). */
export async function stepUpNeeded(s: Pick<SessionPayload, "uid" | "sv">) {
  return stepUpEnforced() && !(await hasFreshStepUp(s));
}

/** Where to send the person back after verifying: an admin address only. */
export const stepUpNext = (v: unknown) => (typeof v === "string" && /^\/admin(\/[A-Za-z0-9/_?=&%.-]*)?$/.test(v) && !v.includes("//") ? v : "/admin");

/** The refusal shown when an action waits for a fresh code; the page also shows a link to /admin/verify. */
export async function stepUpRefusal(s: Pick<SessionPayload, "uid" | "sv">): Promise<{ error: string } | null> {
  if (!(await stepUpNeeded(s))) return null;
  const { getT } = await import("@/i18n/server");
  return { error: (await getT())("admin.stepUp.required", { minutes: STEP_UP_MINUTES }) };
}

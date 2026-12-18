// Edge-safe session helpers (used by middleware and server code).
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "ps_session";
export type Role =
  | "SUPER_ADMIN" | "DOCTOR_ADMIN" | "DOCTOR" | "RECEPTIONIST"
  | "STORE_MANAGER" | "ORDER_MANAGER" | "CONTENT_REVIEWER" | "ENQUIRY_COORDINATOR" | "PATIENT"
  // Central administration roles (master command phase 9): platform settings only, and practitioner verification only.
  | "PLATFORM_ADMIN" | "VERIFICATION_TEAM"
  // CMS Phase 0 (owner-approved plan, 15 Dec 2026): writers draft, content administrators publish, SEO managers run addresses and SEO.
  | "CONTENT_WRITER" | "CONTENT_ADMIN" | "SEO_MANAGER"
  // Privacy release P1 (Phase 16, 17 Dec 2026): privacy cases, incidents, story consents and privacy review.
  | "PRIVACY_OFFICER"
  // Platform enhancement P2 (18 Dec 2026): customer support and the marketing team.
  | "CUSTOMER_SUPPORT" | "MARKETING_MANAGER";

export type SessionPayload = { uid: string; role: Role; name: string; sv?: number };

export const ADMIN_PORTAL_ROLES: Role[] = ["SUPER_ADMIN", "DOCTOR_ADMIN", "RECEPTIONIST", "STORE_MANAGER", "ORDER_MANAGER", "CONTENT_REVIEWER", "ENQUIRY_COORDINATOR", "PLATFORM_ADMIN", "VERIFICATION_TEAM", "CONTENT_WRITER", "CONTENT_ADMIN", "SEO_MANAGER", "PRIVACY_OFFICER", "CUSTOMER_SUPPORT", "MARKETING_MANAGER"];

// Session timeout (SRS §12): staff sessions are short, patient sessions longer.
export const SESSION_HOURS: Record<Role, number> = {
  SUPER_ADMIN: 8, DOCTOR_ADMIN: 8, DOCTOR: 10, RECEPTIONIST: 10,
  STORE_MANAGER: 10, ORDER_MANAGER: 10, CONTENT_REVIEWER: 10, ENQUIRY_COORDINATOR: 8, PLATFORM_ADMIN: 8, VERIFICATION_TEAM: 10, CONTENT_WRITER: 10, CONTENT_ADMIN: 8, SEO_MANAGER: 10, PRIVACY_OFFICER: 8, CUSTOMER_SUPPORT: 10, MARKETING_MANAGER: 10, PATIENT: 24 * 7,
};

function key() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set (32+ chars)");
  // The example value from .env.example is public: never accept it on the live site.
  if (process.env.NODE_ENV === "production" && s.startsWith("dev-only-change-me")) throw new Error("AUTH_SECRET is the public example value; set a random secret");
  return new TextEncoder().encode(s);
}

export async function signSession(p: SessionPayload) {
  return new SignJWT({ ...p })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS[p.role]}h`)
    .sign(key());
}

export async function verifySession(token?: string): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return { uid: String(payload.uid), role: payload.role as Role, name: String(payload.name ?? ""), sv: Number(payload.sv ?? 0) };
  } catch {
    return null;
  }
}

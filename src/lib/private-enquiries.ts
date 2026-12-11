import { randomInt } from "crypto";
import { evaluateSafety, type SafetyRule } from "./safety";

/**
 * Private health enquiries (Men's Health SRS §5–§9). Pure rules, unit-tested. The enquiry is a confidential request
 * for guidance, not a consultation: emergencies are answered on screen and never enter the queue, and nothing about
 * the concern is ever written into a notification.
 */

export const PRIVATE_STATUSES = {
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under review",
  AWAITING_INFO: "Awaiting more information",
  REFERRED: "Referred to practitioner",
  APPOINTMENT_OFFERED: "Appointment offered",
  RESPONDED: "Responded",
  CLOSED: "Closed",
} as const;
export type PrivateStatus = keyof typeof PRIVATE_STATUSES;
export const isPrivateStatus = (s: unknown): s is PrivateStatus => typeof s === "string" && s in PRIVATE_STATUSES;
export const OPEN_STATUSES: PrivateStatus[] = ["SUBMITTED", "UNDER_REVIEW", "AWAITING_INFO", "REFERRED", "APPOINTMENT_OFFERED", "RESPONDED"];

/** Statuses a practitioner may set on an enquiry assigned to them. Coordinators may set any status. */
export const PRACTITIONER_STATUSES: PrivateStatus[] = ["AWAITING_INFO", "APPOINTMENT_OFFERED", "RESPONDED", "CLOSED"];

export const CONTACT_PREFS = { ACCOUNT: "Secure account message", EMAIL: "Email", PHONE: "Phone" } as const;
export type ContactPref = keyof typeof CONTACT_PREFS;

export const MESSAGE_KINDS = { MESSAGE: "Message", INFO_REQUEST: "Request for more information", APPOINTMENT_OFFER: "Appointment offer", GUIDANCE: "General guidance", STATUS: "Status update" } as const;
export type MessageKind = keyof typeof MESSAGE_KINDS;

/**
 * "Do you have any of these right now?" (SRS §9). Ticking one shows emergency advice instead of sending the enquiry:
 * an online enquiry is not monitored as an emergency service.
 */
export const RED_FLAGS = ["TESTICULAR_TORSION", "PRIAPISM", "URINARY_RETENTION", "CHEST_PAIN", "GENITAL_INJURY", "SUDDEN_GENITAL_PAIN"] as const;
export type RedFlag = (typeof RED_FLAGS)[number];

export type Triage = { block: boolean; rules: SafetyRule[]; priority: "ROUTINE" | "PROMPT" };

/** EMERGENCY or URGENT → not queued (shown on screen). PROMPT (e.g. blood in urine, a new lump) → queued first, with advice. */
export function triagePrivate(text: string, flags: string[]): Triage {
  const rules = evaluateSafety({ text, flags: flags.filter((f) => (RED_FLAGS as readonly string[]).includes(f)) });
  const block = rules.some((r) => r.urgency === "EMERGENCY" || r.urgency === "URGENT");
  return { block, rules, priority: rules.some((r) => r.urgency === "PROMPT") ? "PROMPT" : "ROUTINE" };
}

const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const privateRef = () => `MH-${Array.from({ length: 7 }, () => ALPHA[randomInt(ALPHA.length)]).join("")}`;
export const isPrivateRef = (s: unknown): s is string => typeof s === "string" && /^MH-[A-Z2-9]{7}$/.test(s);

export const DETAILS_MAX = 3000;
export const NICKNAME_MAX = 40;
export const PRIVATE_LIMIT_PER_HOUR = 3;

/** What practitioners see as the person's name. */
export function displayNameFor(o: { hideName: boolean; nickname: string; realName: string }) {
  const nick = o.nickname.trim().slice(0, NICKNAME_MAX);
  if (o.hideName) return nick || "Private member";
  return o.realName.trim() || nick || "Private member";
}

export type PrivateInput = { concern: string; details: string; contactPref: string; phone: string; email: string; guest: boolean; consent: boolean };

/** Returns an English problem key (translated by the caller) or null. */
export function privateEnquiryProblem(e: PrivateInput): string | null {
  if (!e.concern || !(e.concern === "other" || /^[a-z0-9-]{2,80}$/.test(e.concern))) return "concern";
  if (e.details.length > DETAILS_MAX) return "long";
  if (!(e.contactPref in CONTACT_PREFS)) return "contact";
  if (e.contactPref === "PHONE" && !/^\+?[0-9 ()-]{7,20}$/.test(e.phone.trim())) return "phone";
  if (e.guest && e.contactPref === "ACCOUNT") return "guestAccount";
  if (e.guest && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.email)) return "email";
  if (!e.consent) return "consent";
  return null;
}

/** A practitioner may open an enquiry only if it is assigned to them and the person agreed to share it. */
export const practitionerMayOpen = (e: { assignedDoctorId: string | null; shareConsent: boolean; erasedAt: Date | null }, doctorId: string) =>
  e.assignedDoctorId === doctorId && e.shareConsent && !e.erasedAt;

/** A member may erase a closed enquiry at once; an open one is first closed by the team (deletion request). */
export const memberMayErase = (e: { status: string; erasedAt: Date | null }) => e.status === "CLOSED" && !e.erasedAt;

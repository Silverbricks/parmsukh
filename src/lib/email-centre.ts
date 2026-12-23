// Email Centre rules (Addendum AD phase 2, 23 Dec 2026). Pure: no database, no secrets.
// AD-E1 one list of every email template by category; AD-E5 (owner decision AD02) security and sign-in emails publish only
// after a second authorised administrator approves; AD-E6 no condition names, remedies or clinical details in any email.
import { FILE_MESSAGES } from "@/i18n/messages";
import { tokensOf } from "@/i18n/review";
import { SERVICE_EMAILS, renderServiceEmail } from "./service-emails";

export const EMAIL_CATEGORIES = ["AUTHENTICATION", "ACCOUNT", "SECURITY", "SYSTEM", "HEALTHCARE_LOGISTICS", "FINANCE", "MARKETING", "ADMINISTRATION"] as const;
export type EmailCategory = (typeof EMAIL_CATEGORIES)[number];

/** The category of each built-in service email (ids from SERVICE_EMAILS). */
export const SERVICE_EMAIL_CATEGORY: Record<string, EmailCategory> = {
  verify: "AUTHENTICATION", reset: "AUTHENTICATION", signin: "AUTHENTICATION", code: "AUTHENTICATION", practReset: "AUTHENTICATION",
  change: "ACCOUNT", welcome: "ACCOUNT", patientInvite: "ACCOUNT",
  security: "SECURITY",
  message: "SYSTEM",
  notification: "HEALTHCARE_LOGISTICS",
  newsletter: "MARKETING",
  staffInvite: "ADMINISTRATION", practInvite: "ADMINISTRATION",
};

/** The category of a Marketing Centre template, by its key and purpose. */
export function templateCategory(key: string, purpose: string): EmailCategory {
  if (purpose === "MARKETING") return "MARKETING";
  if (key === "order_confirmation" || key === "payment_confirmation") return "FINANCE";
  if (key === "appointment_reminder") return "HEALTHCARE_LOGISTICS";
  if (key === "password_reset" || key === "verify_email") return "AUTHENTICATION";
  return "ACCOUNT";
}

/**
 * AD02: password reset, email code and verification, security alert, account recovery, and staff and Super Admin sign-in
 * emails. A change to any wording these emails use (including the shared code lines and footer) needs a second
 * authorised administrator.
 */
export const PROTECTED_SERVICE_EMAILS = ["verify", "reset", "change", "signin", "code", "security", "practReset", "staffInvite"] as const;

/** Every "emails.*" key a protected email is made of, computed once from the English wording. */
export const PROTECTED_EMAIL_KEYS: ReadonlySet<string> = new Set(
  SERVICE_EMAILS.filter((d) => (PROTECTED_SERVICE_EMAILS as readonly string[]).includes(d.id))
    .flatMap((d) => renderServiceEmail(d, FILE_MESSAGES.en, "en").keys),
);
export const isProtectedEmailKey = (key: string) => PROTECTED_EMAIL_KEYS.has(key);

/** The roles that may approve a change to a protected email: the authorised administrators of AD02. */
export const SECURITY_EMAIL_APPROVER_ROLES = ["SUPER_ADMIN", "PLATFORM_ADMIN"] as const;
export const isSecurityEmailApprover = (role: string | null | undefined) => !!role && (SECURITY_EMAIL_APPROVER_ROLES as readonly string[]).includes(role);

/**
 * AD-E6: words that point to health or clinical details, which no email may carry (account and logistics only). A
 * screening list, not a complete filter: it stops the common cases and the approver still reads every change.
 */
const CLINICAL_WORDS = [
  /\bdiagnos/i, /\bprescri/i, /\bremed(y|ies)\b/i, /\bdos(e|es|age)\b/i, /\bsymptoms?\b/i, /\bmedicines?\b/i, /\bmedications?\b/i,
  /\btreatments?\b/i, /\bdiseases?\b/i, /\bherbs?\b/i, /\bherbal\b/i, /\bformulas?\b/i, /\bdiabet/i, /\bcancer\b/i, /\berectile\b/i,
  /\binfertil/i, /\bdepression\b/i, /\barthritis\b/i, /\bhypertension\b/i, /\bpcos\b/i, /\bthyroid\b/i, /\bpregnan/i,
];
export function clinicalWords(text: string): string[] {
  // The whole word that matched (a prefix rule such as /diabet/ reports "diabetes"), so the staff member sees what to remove.
  const whole = (m: RegExpMatchArray) => text.slice(m.index ?? 0).match(/^[\p{L}\p{N}]+/u)?.[0] ?? m[0];
  return [...new Set(CLINICAL_WORDS.map((re) => text.match(re)).filter((m): m is RegExpMatchArray => !!m).map((m) => whole(m).toLowerCase()))];
}

/** The placeholders and tags a wording key must keep (its English tokens), for showing next to the editor. */
export const allowedTokens = (key: string) => (FILE_MESSAGES.en[key] === undefined ? [] : tokensOf(FILE_MESSAGES.en[key]).split(" ").filter(Boolean));

/** Preview widths for AD-E3. */
export const PREVIEW_DEVICES = { desktop: 640, mobile: 375 } as const;
export type PreviewDevice = keyof typeof PREVIEW_DEVICES;
export const previewDevice = (v: string | undefined): PreviewDevice => (v === "mobile" ? "mobile" : "desktop");

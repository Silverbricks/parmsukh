// Marketing Centre rules (P4, 18 Dec 2026). Pure functions: no database, no secrets.
// Owner directive Module 4–5: templates with validated variables and versions; campaigns Draft → Review → Approval →
// Schedule → Send; only people with valid marketing consent; unsubscribe always honoured; transactional kept separate.
import { COMM_VARIABLES, variableProblems } from "./comm-rules";

export const TEMPLATE_CHANNELS = ["EMAIL", "WHATSAPP"] as const;
export const TEMPLATE_PURPOSES = ["TRANSACTIONAL", "MARKETING"] as const;
export const TEMPLATE_STATUSES = ["DRAFT", "APPROVED", "ARCHIVED"] as const;
export const PROVIDER_STATUSES = ["NOT_SUBMITTED", "PENDING", "APPROVED", "REJECTED"] as const;

/** The 15 email templates of the owner directive (Module 4), with whether each is transactional or marketing. */
export const TEMPLATE_KEYS = {
  welcome: "TRANSACTIONAL", new_patient_registration: "TRANSACTIONAL", verify_email: "TRANSACTIONAL", patient_invitation: "TRANSACTIONAL",
  password_reset: "TRANSACTIONAL", order_confirmation: "TRANSACTIONAL", payment_confirmation: "TRANSACTIONAL", appointment_reminder: "TRANSACTIONAL",
  new_blog: "MARKETING", new_health_article: "MARKETING", monthly_newsletter: "MARKETING", product_announcement: "MARKETING",
  special_offer: "MARKETING", festival_greetings: "MARKETING", platform_announcement: "MARKETING",
} as const;
export type TemplateKey = keyof typeof TEMPLATE_KEYS;

/** Which merge fields each purpose may use. Marketing must carry {{unsubscribe_url}}; patient IDs never go in marketing. */
export function allowedVariables(purpose: string): readonly string[] {
  return purpose === "MARKETING" ? COMM_VARIABLES.filter((v) => v !== "patient_id" && v !== "order_reference" && v !== "appointment_date") : COMM_VARIABLES;
}

/**
 * Words a marketing message must not contain without clinical/compliance review: health claims, diagnoses, prescriptions
 * and testimonials (TGA advertising rules; a disclaimer never makes a prohibited claim acceptable). A match does not block
 * saving: it forces the compliance confirmation at approval and is shown to the approver.
 */
const CLAIM_WORDS = [
  /\bcure[sd]?\b/i, /\bguarantee[sd]?\b/i, /\bmiracle\b/i, /\b100\s?%/i, /\bheal(s|ed|ing)?\b/i, /\btreat(s|ed|ment)?\b/i, /\bdiagnos/i,
  /\bprescri/i, /\bclinically proven\b/i, /\bno side.?effects?\b/i, /\btestimonial/i, /\bsuccess stor/i, /\bcancer\b/i, /\bdiabetes\b/i,
  /\bpermanent(ly)?\b/i, /\brisk.?free\b/i,
];
export function claimWarnings(text: string): string[] {
  return [...new Set(CLAIM_WORDS.map((re) => text.match(re)?.[0]).filter((x): x is string => !!x).map((x) => x.toLowerCase()))];
}

/** Problems that stop a template being saved (or approved). */
export function templateProblems(t: { channel: string; purpose: string; subject: string; body: string; ctaUrl?: string | null; previewText?: string | null; plainText?: string | null }) {
  const out: string[] = [];
  if (!(TEMPLATE_CHANNELS as readonly string[]).includes(t.channel)) out.push("channel");
  if (!(TEMPLATE_PURPOSES as readonly string[]).includes(t.purpose)) out.push("purpose");
  if (t.channel === "EMAIL" && t.subject.trim().length < 3) out.push("subject");
  if (t.body.trim().length < 3) out.push("body");
  const bad = variableProblems(`${t.subject}\n${t.body}\n${t.ctaUrl ?? ""}\n${t.previewText ?? ""}\n${t.plainText ?? ""}`, allowedVariables(t.purpose));
  if (bad.length) out.push(`variables:${bad.join(",")}`);
  if (t.purpose === "MARKETING" && t.channel === "EMAIL" && !/\{\{\s*unsubscribe_url\s*\}\}/.test(t.body)) out.push("unsubscribe");
  if (t.ctaUrl && !/^(https:\/\/|\/|\{\{\s*website_url\s*\}\})/.test(t.ctaUrl)) out.push("ctaUrl");
  if (t.channel === "WHATSAPP" && t.body.length > 1024) out.push("whatsappLength");
  return out;
}

// ───────────── Campaigns ─────────────

export const CAMPAIGN_TYPES = ["EMAIL", "NEWSLETTER", "BLOG_PROMOTION", "PRODUCT_PROMOTION", "EDUCATIONAL", "SEASONAL", "WHATSAPP"] as const;
export const CAMPAIGN_STATUSES = ["DRAFT", "IN_REVIEW", "APPROVED", "SCHEDULED", "SENDING", "SENT", "REJECTED", "CANCELLED"] as const;
export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number];
export type CampaignOp = "submit" | "approve" | "reject" | "return" | "schedule" | "cancel";

/** Allowed workflow moves. The approver can never be the person who wrote the campaign. */
export function campaignMove(status: string, op: CampaignOp, o: { actorId: string; createdById: string; canApprove: boolean; complianceConfirmed?: boolean; claims?: number }):
  { to: CampaignStatus } | { error: "notAllowed" | "ownWork" | "wrongStatus" | "compliance" } {
  const at = (from: string[], to: CampaignStatus) => (from.includes(status) ? { to } : { error: "wrongStatus" as const });
  switch (op) {
    case "submit": return at(["DRAFT", "REJECTED"], "IN_REVIEW");
    case "return": case "reject": case "approve": {
      if (!o.canApprove) return { error: "notAllowed" };
      if (o.actorId === o.createdById) return { error: "ownWork" };
      if (op === "approve" && !o.complianceConfirmed) return { error: "compliance" };
      return at(["IN_REVIEW"], op === "approve" ? "APPROVED" : op === "reject" ? "REJECTED" : "DRAFT");
    }
    case "schedule": return at(["APPROVED"], "SCHEDULED");
    case "cancel": return at(["DRAFT", "IN_REVIEW", "APPROVED", "SCHEDULED"], "CANCELLED");
  }
}

/** Audience of a campaign: always people with marketing consent; these narrow it further. */
export type Segment = { source: "ALL" | "PATIENTS" | "NEWSLETTER"; locale?: string; country?: string };
export function readSegment(v: unknown): Segment | null {
  const s = v as Segment | null;
  if (!s || typeof s !== "object" || !["ALL", "PATIENTS", "NEWSLETTER"].includes(s.source)) return null;
  const locale = s.locale && /^(en|hi|pa)$/.test(s.locale) ? s.locale : undefined;
  const country = s.country && /^[A-Za-z .'-]{2,60}$/.test(s.country) ? s.country : undefined;
  return { source: s.source, ...(locale ? { locale } : {}), ...(country ? { country } : {}) };
}

/** A contact receives marketing only with a current yes, and only if not unsubscribed or suppressed since. */
export function mayMarket(c: { consentAt: Date | null; unsubscribedAt: Date | null; confirmedAt?: Date | null; needsConfirmation?: boolean }, suppressed: boolean) {
  if (suppressed || !c.consentAt) return false;
  if (c.unsubscribedAt && c.unsubscribedAt >= c.consentAt) return false;
  if (c.needsConfirmation && !c.confirmedAt) return false;
  return true;
}

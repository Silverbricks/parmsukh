// Communication Centre and invitation rules (P2/P3, 18 Dec 2026). Pure functions: no database, no secrets.

/** The merge fields a message or template may use. Anything else is refused before sending. */
export const COMM_VARIABLES = [
  "first_name", "last_name", "patient_id", "website_url", "order_reference", "appointment_date", "support_email", "blog_title", "unsubscribe_url",
] as const;
export type CommVariable = (typeof COMM_VARIABLES)[number];

const VAR = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;

/** Every {{name}} used in a text, once each. */
export function usedVariables(text: string): string[] {
  return [...new Set([...text.matchAll(VAR)].map((m) => m[1]))];
}

/** Names that are not allowed here (unknown, or not offered for this kind of message). Also catches broken braces. */
export function variableProblems(text: string, allowed: readonly string[] = COMM_VARIABLES): string[] {
  const bad = usedVariables(text).filter((v) => !allowed.includes(v));
  const stray = text.replace(VAR, "");
  if (stray.includes("{{") || stray.includes("}}")) bad.push("{{…}}");
  return bad;
}

/** Fills in {{variables}}. A missing value is reported (the caller decides whether to skip that person). */
export function fillVariables(text: string, vars: Partial<Record<string, string>>): { text: string; missing: string[] } {
  const missing: string[] = [];
  const out = text.replace(VAR, (_, name: string) => {
    const v = vars[name];
    if (v === undefined || v === "") { missing.push(name); return ""; }
    return v;
  });
  return { text: out, missing: [...new Set(missing)] };
}

export const CHANNELS = ["EMAIL", "WHATSAPP", "SMS"] as const;
export type CommChannel = (typeof CHANNELS)[number];
export const MESSAGE_STATUSES = ["DRAFT", "QUEUED", "SENDING", "SENT", "PARTIAL", "FAILED", "CANCELLED"] as const;
export const RECIPIENT_STATUSES = ["QUEUED", "SENDING", "SENT", "DELIVERED", "FAILED", "CANCELLED", "SKIPPED"] as const;
/** Categories staff may choose for a message that is not marketing. */
export const COMM_CATEGORIES = ["SUPPORT", "ACCOUNT", "ORDERS", "APPOINTMENTS", "GENERAL"] as const;

/** A message can be changed only as a draft, and cancelled only before it has finished sending. */
export const canEditMessage = (status: string) => status === "DRAFT";
export const canCancelMessage = (status: string) => status === "DRAFT" || status === "QUEUED" || status === "SENDING";

/** The message's overall status from its recipients once sending has stopped. */
export function finalStatus(recipients: { status: string }[]): "SENT" | "PARTIAL" | "FAILED" {
  const done = recipients.filter((r) => r.status !== "SKIPPED" && r.status !== "CANCELLED");
  const failed = done.filter((r) => r.status === "FAILED").length;
  if (!done.length) return recipients.length ? "FAILED" : "SENT";
  if (failed === 0) return "SENT";
  return failed === done.length ? "FAILED" : "PARTIAL";
}

// ───────────── Invitations ─────────────

export const INVITE_HOURS = { PATIENT: 7 * 24, STAFF: 72 } as const;
export type InviteState = "PENDING" | "ACCEPTED" | "REVOKED" | "EXPIRED";
export function inviteState(i: { acceptedAt: Date | null; revokedAt: Date | null; expiresAt: Date }, now = new Date()): InviteState {
  if (i.acceptedAt) return "ACCEPTED";
  if (i.revokedAt) return "REVOKED";
  return i.expiresAt <= now ? "EXPIRED" : "PENDING";
}

/** A staff account waiting for its invitation to be accepted has this in place of a password hash (it can never match). */
export const INVITED_PASSWORD = "!INVITED";

const EMAIL = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;
/**
 * Bulk staff invitations: one person per line, "Name, email". Returns the people and the line numbers that could not be
 * read (or repeat an address). At most `max` people.
 */
export function parseInviteLines(text: string, max = 50): { people: { name: string; email: string }[]; bad: number[]; tooMany: boolean } {
  const people: { name: string; email: string }[] = [], bad: number[] = [];
  const seen = new Set<string>();
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    const at = line.lastIndexOf(",");
    const name = (at > 0 ? line.slice(0, at) : "").trim().slice(0, 80);
    const email = (at > 0 ? line.slice(at + 1) : line).trim().toLowerCase();
    if (!name || !EMAIL.test(email) || seen.has(email)) { bad.push(i + 1); return; }
    seen.add(email);
    people.push({ name, email });
  });
  return { people: people.slice(0, max), bad, tooMany: people.length > max };
}

/** Badge colour for a message or recipient status. */
export const statusTone = (s: string) => (s === "SENT" || s === "DELIVERED" ? "CONFIRMED" : s === "FAILED" || s === "CANCELLED" ? "CANCELLED" : "PENDING");

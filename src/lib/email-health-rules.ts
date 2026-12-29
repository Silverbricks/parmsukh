/**
 * Email health (owner's recommendation, 29 Dec 2026: "Email should never remain silently broken while patients are
 * attempting to register or sign in"). Pure rules, so they can be unit-tested. The data comes from email-health.ts.
 *
 * "failing" when:
 *  - the Resend key was rejected by a check that sends nothing (GET /domains), or
 *  - the latest email was refused for its key or sender (Resend 401 / 403, or not configured), or
 *  - the latest EMAIL_FAILING_RUN emails all failed (Resend unreachable, server errors, anything else).
 * A 401 refusal stops counting once a later key check accepts the key, so a repaired key reads "ok" without waiting for
 * the next patient email. Nothing here carries an address, a message or an error text.
 *
 * The reason (owner, 29 Dec 2026) tells staff who manage email where to look; /api/health shows only the health word:
 *  auth             the key is wrong, revoked or rejected (Resend 401, or the key check)
 *  sender           the sender or its domain is refused (Resend 403, e.g. domain not verified)
 *  provider_outage  the last 3 failed because Resend was unreachable, busy (429) or erroring (5xx): usually temporary
 *  repeated_failures the last 3 failed for other reasons (e.g. 422 for each of three addresses)
 *  not_configured   no key or sender set (also when sendEmail found it missing)
 */
export type EmailHealth = "ok" | "failing" | "not_configured";
export type EmailHealthReason = "" | "auth" | "sender" | "provider_outage" | "repeated_failures" | "not_configured";
export type DeliveryRow = { status: string; error: string; createdAt: Date };
export type KeyCheck = { at: Date; rejected: boolean } | null;

export const EMAIL_FAILING_RUN = 3;
export const EMAIL_HEALTH_WINDOW_HOURS = 24;

const refusedForKey = (e: string) => /^Resend 401\b/.test(e);
const refusedSender = (e: string) => /^Resend 403\b/.test(e);
const missingSetup = (e: string) => e === "Resend not configured";
const temporary = (e: string) => /^Resend (429|5\d\d)\b/.test(e) || e.startsWith("Resend unreachable");

/** rows: the most recent deliveries in the window, newest first. */
export function classifyEmailHealth(configured: boolean, rows: DeliveryRow[], key: KeyCheck): { health: EmailHealth; reason: EmailHealthReason } {
  if (!configured) return { health: "not_configured", reason: "not_configured" };
  if (key?.rejected) return { health: "failing", reason: "auth" };
  const newest = rows[0];
  if (!newest || newest.status !== "FAILED") return { health: "ok", reason: "" };
  const keyAcceptedSince = !!key && !key.rejected && key.at > newest.createdAt;
  if (refusedForKey(newest.error) && !keyAcceptedSince) return { health: "failing", reason: "auth" };
  if (refusedSender(newest.error)) return { health: "failing", reason: "sender" };
  if (missingSetup(newest.error)) return { health: "failing", reason: "not_configured" };
  const run = rows.slice(0, EMAIL_FAILING_RUN);
  if (run.length === EMAIL_FAILING_RUN && run.every((r) => r.status === "FAILED") && !(run.every((r) => refusedForKey(r.error)) && keyAcceptedSince))
    return { health: "failing", reason: run.every((r) => temporary(r.error)) ? "provider_outage" : "repeated_failures" };
  return { health: "ok", reason: "" };
}

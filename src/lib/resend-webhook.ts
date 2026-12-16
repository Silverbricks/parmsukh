import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Resend delivery events (CMS Phase 0 verification, 16 Dec 2026). Resend signs each webhook with Svix: the signed text is
 * "<svix-id>.<svix-timestamp>.<raw body>", the key is the base64 part of the signing secret (whsec_…), and the
 * svix-signature header lists one or more "v1,<base64 HMAC-SHA256>" values. The endpoint stays off until
 * RESEND_WEBHOOK_SECRET is set. Payloads contain recipient addresses, so they are never logged or stored.
 */
export const WEBHOOK_TOLERANCE_SECONDS = 5 * 60;

export function verifyResendSignature(
  secret: string, headers: { id: string | null; timestamp: string | null; signature: string | null }, body: string, nowSeconds: number,
): boolean {
  const { id, timestamp, signature } = headers;
  if (!secret || !id || !timestamp || !signature) return false;
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(nowSeconds - ts) > WEBHOOK_TOLERANCE_SECONDS) return false;
  let key: Buffer;
  try { key = Buffer.from(secret.startsWith("whsec_") ? secret.slice(6) : secret, "base64"); } catch { return false; }
  if (!key.length) return false;
  const expected = createHmac("sha256", key).update(`${id}.${timestamp}.${body}`).digest();
  return signature.split(" ").some((part) => {
    const [version, value] = part.split(",");
    if (version !== "v1" || !value) return false;
    const given = Buffer.from(value, "base64");
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}

/** Keep an error or bounce reason readable but replace anything that looks like an email address. */
export const redactAddresses = (s: string) => s.replace(/[^\s@<>"',;]+@[^\s@<>"',;]+/g, "[address]");

/** The delivery status a Resend event moves an email to; null for events that do not change it (opens, clicks). */
export const EVENT_STATUS: Record<string, string> = {
  "email.sent": "SENT",
  "email.delivered": "DELIVERED",
  "email.delivery_delayed": "DELAYED",
  "email.bounced": "BOUNCED",
  "email.complained": "COMPLAINED",
  "email.failed": "FAILED",
};

/** Later states win: an out-of-order "sent" never overwrites "delivered", and a bounce or complaint is final. */
const RANK: Record<string, number> = { SENT: 1, DELAYED: 2, DELIVERED: 3, FAILED: 4, BOUNCED: 4, COMPLAINED: 5 };
export function nextStatus(current: string, event: string): string | null {
  const to = EVENT_STATUS[event];
  if (!to) return null;
  return (RANK[to] ?? 0) >= (RANK[current] ?? 0) ? to : null;
}

/** What is kept from an event: its type, the Resend email id and a short reason. Never the addresses or subject. */
export function parseResendEvent(body: string): { type: string; emailId: string; reason: string; at: Date | null } | null {
  let j: unknown;
  try { j = JSON.parse(body); } catch { return null; }
  if (!j || typeof j !== "object") return null;
  const o = j as { type?: unknown; created_at?: unknown; data?: { email_id?: unknown; bounce?: { message?: unknown; subType?: unknown }; failed?: { reason?: unknown } } };
  if (typeof o.type !== "string" || typeof o.data?.email_id !== "string") return null;
  const raw = o.data.bounce?.message ?? o.data.failed?.reason ?? "";
  const reason = redactAddresses(String(raw)).slice(0, 300);
  const at = typeof o.created_at === "string" && !Number.isNaN(Date.parse(o.created_at)) ? new Date(o.created_at) : null;
  return { type: o.type, emailId: o.data.email_id.slice(0, 100), reason, at };
}

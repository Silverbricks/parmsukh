import "server-only";
import { randomUUID } from "crypto";
import * as T from "./email-templates";

/**
 * Transactional email through the Resend API (https://resend.com/docs/api-reference/emails/send-email).
 * Settings: RESEND_API_KEY (secret, sending access only), RESEND_FROM_EMAIL ("Parmsukh <noreply@parmsukh.com>").
 *
 * Delivery: 429 / 5xx / network errors are retried with backoff. Every attempt of one email carries the same
 * Idempotency-Key, so Resend sends it at most once even if a retry follows a response that was lost.
 * Logs contain the delivery status, Resend message id and a masked address – never the API key, links or tokens.
 */

export type EmailResult = { ok: true; id: string } | { ok: false; error: string };
type Content = T.EmailContent;

const MAX_ATTEMPTS = 3;
const apiBase = () => (process.env.RESEND_API_BASE?.trim() || "https://api.resend.com").replace(/\/+$/, "");
const apiKey = () => process.env.RESEND_API_KEY?.trim() || "";
const fromAddress = () => process.env.RESEND_FROM_EMAIL?.trim() || "";

export const emailConfigured = () => Boolean(apiKey() && fromAddress());

/** For logs: "ma***@gmail.com". */
export const maskEmail = (e: string) => e.replace(/^(.{0,2})[^@]*/, "$1***");

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
function backoffMs(attempt: number, retryAfter: string | null) {
  const s = Number(retryAfter);
  if (Number.isFinite(s) && s > 0) return Math.min(s * 1000, 5000);
  return Math.min(400 * 2 ** (attempt - 1), 3000);
}

export async function sendEmail(to: string, content: Content, opts: { idempotencyKey?: string; tag?: string } = {}): Promise<EmailResult> {
  if (!emailConfigured()) return { ok: false, error: "Resend not configured" };
  const tag = opts.tag ?? "email";
  // Resend keeps idempotency keys for 24 hours; max 256 characters.
  const idempotencyKey = (opts.idempotencyKey ?? randomUUID()).slice(0, 256);
  let lastError = "unknown error";
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let retryAfter: string | null = null;
    try {
      const res = await fetch(`${apiBase()}/emails`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey()}`, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
        body: JSON.stringify({ from: fromAddress(), to: [to], subject: content.subject, html: content.html, text: content.text, tags: [{ name: "category", value: tag.replace(/[^A-Za-z0-9_-]/g, "_") }] }),
        signal: AbortSignal.timeout(10_000),
      });
      const data = (await res.json().catch(() => ({}))) as { id?: string; name?: string; message?: string };
      if (res.ok && data.id) {
        console.log(`[EMAIL] sent ${tag} to ${maskEmail(to)} id=${data.id}${attempt > 1 ? ` after ${attempt} attempts` : ""}`);
        return { ok: true, id: data.id };
      }
      lastError = `Resend ${res.status}${data.name ? ` ${data.name}` : ""}: ${data.message ?? "request failed"}`;
      const retryable = res.status === 429 || res.status >= 500 || data.name === "concurrent_idempotent_requests";
      if (!retryable) break;
      retryAfter = res.headers.get("retry-after");
    } catch (e) {
      lastError = `Resend unreachable: ${(e as Error).name === "TimeoutError" ? "timed out" : (e as Error).message}`;
    }
    if (attempt < MAX_ATTEMPTS) await sleep(backoffMs(attempt, retryAfter));
  }
  console.error(`[EMAIL] FAILED ${tag} to ${maskEmail(to)}: ${lastError}`);
  return { ok: false, error: lastError };
}

/**
 * Public base URL for links in emails. Always from configuration – never from the request's Host header,
 * which an attacker could set to make reset links point at their own site.
 */
export function appUrl() {
  const u = (process.env.APP_URL ?? "").trim().replace(/\/+$/, "");
  if (u) return u;
  if (process.env.NODE_ENV !== "production") return "http://localhost:3000";
  throw new Error("APP_URL is not set");
}

const LINK_PATHS = { VERIFY_EMAIL: "/verify-email/", RESET_PASSWORD: "/reset-password/", CHANGE_EMAIL: "/confirm-email-change/" } as const;
export type LinkPurpose = keyof typeof LINK_PATHS;

/** Builds the link for a token (also shown on screen in development mode only). */
export const linkFor = (purpose: LinkPurpose, token: string) => `${appUrl()}${LINK_PATHS[purpose]}${token}`;

export function sendLinkEmail(to: string, purpose: LinkPurpose, token: string, ttlMin: number, o: { idempotencyKey: string; firstName?: string; expiredResend?: boolean; practitioner?: boolean }) {
  const link = linkFor(purpose, token);
  const content = purpose === "RESET_PASSWORD" ? T.passwordReset(link, ttlMin)
    : purpose === "CHANGE_EMAIL" ? T.emailChange(link, ttlMin)
    : o.expiredResend ? T.verificationExpired(link, ttlMin) : T.verifyEmail(link, ttlMin, o.firstName, o.practitioner ? "practitioner" : "patient");
  return sendEmail(to, content, { idempotencyKey: o.idempotencyKey, tag: purpose.toLowerCase() });
}

export const sendOtpEmail = (to: string, code: string, ttlMin: number, idempotencyKey: string) =>
  sendEmail(to, T.guestCode(code, ttlMin), { idempotencyKey, tag: "guest_code" });

export const sendWelcomeEmail = (to: string, firstName: string, patientCode: string, idempotencyKey: string) =>
  sendEmail(to, T.welcome(firstName, patientCode, `${appUrl()}/login`), { idempotencyKey, tag: "welcome" });

/** Security notices (password changed, email change requested/completed). Contain no links or tokens. */
export const sendSecurityNotice = (to: string, title: string, body: string) =>
  sendEmail(to, T.securityNotice(title, body), { tag: "security" });

export const sendNotificationEmail = (to: string, subject: string, message: string, idempotencyKey: string) =>
  sendEmail(to, T.notification(subject, message), { idempotencyKey, tag: "notification" });

/**
 * Validates configuration (never returns secrets). With `connect`, checks the API key with Resend without
 * sending anything: a sending-only key is answered "restricted_api_key" on GET /domains, which proves it is valid.
 */
export async function checkEmailConfig(opts: { connect?: boolean } = {}) {
  const problems: string[] = [];
  const env = process.env;
  const key = apiKey(), from = fromAddress();
  if (!key) problems.push("RESEND_API_KEY is not set");
  else if (!/^re_[A-Za-z0-9_]{8,}$/.test(key)) problems.push("RESEND_API_KEY does not look like a Resend API key (re_…)");
  if (!from) problems.push("RESEND_FROM_EMAIL is not set");
  else if (!/^([^<>]*<)?[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+>?$/.test(from)) problems.push("RESEND_FROM_EMAIL is not a valid sender (e.g. Parmsukh <noreply@parmsukh.com>)");
  const url = (env.APP_URL ?? "").trim();
  if (!url) problems.push("APP_URL is not set (needed for links in emails)");
  else if (env.NODE_ENV === "production" && !/^https:\/\/[^/\s]+/.test(url)) problems.push("APP_URL must start with https://");
  if (env.NODE_ENV === "production" && env.DEV_SHOW_OTP === "true") problems.push("DEV_SHOW_OTP must not be true in production");
  if (opts.connect && key && !problems.some((p) => p.startsWith("RESEND_API_KEY"))) {
    try {
      const res = await fetch(`${apiBase()}/domains`, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(10_000) });
      const data = (await res.json().catch(() => ({}))) as { name?: string; data?: { name: string; status: string }[] };
      if (res.status === 401 && data.name === "restricted_api_key") { /* valid sending-only key */ }
      else if (res.ok) {
        const domain = from.match(/@([^>\s]+)>?$/)?.[1]?.toLowerCase();
        const d = data.data?.find((x) => x.name.toLowerCase() === domain);
        if (!d) problems.push(`Sender domain ${domain} is not added in Resend`);
        else if (d.status !== "verified") problems.push(`Sender domain ${domain} is not verified in Resend (status: ${d.status})`);
        problems.push("RESEND_API_KEY has full access – use a key with sending access only");
      } else problems.push(`Resend rejected the API key (${res.status}${data.name ? ` ${data.name}` : ""})`);
    } catch (e) {
      problems.push(`Resend API unreachable: ${(e as Error).message}`);
    }
  }
  return problems;
}

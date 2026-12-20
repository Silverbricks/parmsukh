import "server-only";
import { createHmac, randomUUID } from "crypto";
import * as T from "./email-templates";
import { isLocale } from "@/i18n/config";
import { redactAddresses } from "./resend-webhook";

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

/** Keyed hash of an address, so Admin → Email delivery can answer "did this person get it?" without storing the address. */
export function emailHash(e: string) {
  return createHmac("sha256", process.env.AUTH_SECRET || "parmsukh-email-log").update(e.trim().toLowerCase()).digest("hex").slice(0, 32);
}

/** CMS Phase 0: every attempt is recorded (masked address, outcome, Resend id or error). Logging never blocks or breaks sending. */
async function recordDelivery(to: string, tag: string, r: EmailResult, attempts: number) {
  try {
    const { db } = await import("./db");
    await db.emailDelivery.create({ data: { tag, toMasked: maskEmail(to), toHash: emailHash(to), status: r.ok ? "SENT" : "FAILED", providerMessageId: r.ok ? r.id : null, error: r.ok ? "" : redactAddresses(r.error).slice(0, 300), attempts, sentAt: r.ok ? new Date() : null } });
  } catch (e) {
    console.error(`[EMAIL] could not record delivery: ${(e as Error).message}`);
  }
}

export async function sendEmail(to: string, content: Content, opts: { idempotencyKey?: string; tag?: string; listUnsubscribe?: string } = {}): Promise<EmailResult> {
  const tag = opts.tag ?? "email";
  if (!emailConfigured()) { const r: EmailResult = { ok: false, error: "Resend not configured" }; await recordDelivery(to, tag, r, 0); return r; }
  // Resend keeps idempotency keys for 24 hours; max 256 characters.
  const idempotencyKey = (opts.idempotencyKey ?? randomUUID()).slice(0, 256);
  let lastError = "unknown error", tried = 0;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    tried = attempt;
    let retryAfter: string | null = null;
    try {
      const res = await fetch(`${apiBase()}/emails`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey()}`, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
        body: JSON.stringify({ from: fromAddress(), to: [to], subject: content.subject, html: content.html, text: content.text, tags: [{ name: "category", value: tag.replace(/[^A-Za-z0-9_-]/g, "_") }],
          // Marketing (P4): one-click unsubscribe in the mail client too (RFC 8058).
          ...(opts.listUnsubscribe ? { headers: { "List-Unsubscribe": `<${opts.listUnsubscribe}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } } : {}) }),
        signal: AbortSignal.timeout(10_000),
      });
      const data = (await res.json().catch(() => ({}))) as { id?: string; name?: string; message?: string };
      if (res.ok && data.id) {
        console.log(`[EMAIL] sent ${tag} to ${maskEmail(to)} id=${data.id}${attempt > 1 ? ` after ${attempt} attempts` : ""}`);
        const r: EmailResult = { ok: true, id: data.id };
        await recordDelivery(to, tag, r, attempt);
        return r;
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
  const failed: EmailResult = { ok: false, error: lastError };
  await recordDelivery(to, tag, failed, tried);
  return failed;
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

/** The page where each account code is typed in (linked from the email; the link never carries the code). */
const CODE_PAGES = { VERIFY_EMAIL: "/verify-email", RESET_PASSWORD: "/reset-password", CHANGE_EMAIL: "/account/profile", SIGN_IN: "/login?method=code" } as const;
export type CodePurpose = keyof typeof CODE_PAGES;
export const codePageFor = (purpose: CodePurpose, practitioner = false) =>
  `${appUrl()}${purpose === "VERIFY_EMAIL" && practitioner ? "/verify-email?practitioner=1" : CODE_PAGES[purpose]}`;

/**
 * The language for an email (SRS LANG-010): a known user's saved User.locale; for a guest, the current request's
 * language (requestLocale). English when none is given, the language is switched off, or no request is available.
 */
export async function emailLang(locale?: string | null): Promise<T.EmailLang> {
  if (!locale || locale === "en" || !isLocale(locale)) return T.EMAIL_EN;
  try {
    const { getTFor, activeLocales } = await import("@/i18n/server");
    if (!(await activeLocales()).includes(locale)) return T.EMAIL_EN;
    return { t: await getTFor(locale), lang: locale };
  } catch {
    return T.EMAIL_EN;
  }
}

/** The language of the current request, or null outside a request (scripts, tests). */
export async function requestLocale(): Promise<string | null> {
  try {
    return await (await import("@/i18n/server")).getLocale();
  } catch {
    return null;
  }
}

/** Account code email (verify email, reset password, confirm a new email), in the recipient's language. */
export async function sendCodeEmail(to: string, purpose: CodePurpose, code: string, ttlMin: number, o: { idempotencyKey: string; firstName?: string; practitioner?: boolean; locale?: string | null }) {
  const content = T.accountCode(purpose, code, ttlMin, codePageFor(purpose, o.practitioner), { firstName: o.firstName, practitioner: o.practitioner }, await emailLang(o.locale));
  return sendEmail(to, content, { idempotencyKey: o.idempotencyKey, tag: purpose.toLowerCase() });
}

/** Guest verification code. Without a locale, it is sent in the language the guest is using the site in. */
export const sendOtpEmail = async (to: string, code: string, ttlMin: number, idempotencyKey: string, locale?: string | null) =>
  sendEmail(to, T.guestCode(code, ttlMin, await emailLang(locale === undefined ? await requestLocale() : locale)), { idempotencyKey, tag: "guest_code" });

export const sendWelcomeEmail = async (to: string, firstName: string, patientCode: string, idempotencyKey: string, locale?: string | null) =>
  sendEmail(to, T.welcome(firstName, patientCode, `${appUrl()}/login`, await emailLang(locale)), { idempotencyKey, tag: "welcome" });

/** Security notices (password changed, email change requested/completed). Contain no links or tokens. title/body are in the recipient's language. */
export const sendSecurityNotice = async (to: string, title: string, body: string, locale?: string | null) =>
  sendEmail(to, T.securityNotice(title, body, await emailLang(locale)), { tag: "security" });

/** subject/message must already be in the recipient's language; locale sets the email's surrounding text. */
export const sendNotificationEmail = async (to: string, subject: string, message: string, idempotencyKey: string, locale?: string | null) =>
  sendEmail(to, T.notification(subject, message, await emailLang(locale)), { idempotencyKey, tag: "notification" });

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

/** Practitioner invitation or reset link (single use, time-limited). validFor is already in the recipient's language. */
export const sendPractitionerLink = async (to: string, kind: "INVITE" | "RESET", token: string, validFor: string, name: string, idempotencyKey: string, locale?: string | null) =>
  sendEmail(to, T.practitionerLink(kind, `${appUrl()}/practitioner-invite/${token}`, validFor, name, await emailLang(locale)), { idempotencyKey, tag: kind === "INVITE" ? "practitioner_invite" : "practitioner_reset" });

/** P2 account invitation (patient activation or staff). validFor is already in the recipient's language. */
export const sendAccountInvite = async (to: string, kind: "PATIENT" | "STAFF", link: string, validFor: string, name: string, idempotencyKey: string, locale?: string | null) =>
  sendEmail(to, T.accountInvite(kind === "PATIENT" ? "patientInvite" : "staffInvite", link, validFor, name, await emailLang(locale)), { idempotencyKey, tag: kind === "PATIENT" ? "patient_invite" : "staff_invite" });

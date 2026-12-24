import "server-only";
import { createHmac } from "crypto";
import { db } from "./db";

/**
 * SMS delivery (Commercial Launch SRS §3, 16 Dec 2026): one interface, two providers – the owner chooses later.
 *   SMS_PROVIDER=twilio  TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_FROM (a number) or TWILIO_MESSAGING_SERVICE_SID
 *   SMS_PROVIDER=msg91   MSG91_AUTHKEY and one approved Flow template per message type: MSG91_TEMPLATE_<TYPE>
 * Without SMS_PROVIDER the configured one is used (Twilio first). India requires every sender ID and message text to be
 * registered on the DLT portal first, whichever provider is used; the English texts below are the ones to register.
 * Every attempt is logged (SmsDelivery) with a masked number, the outcome and the provider's id – never the text or a code.
 * Sending never throws: a provider outage cannot break a booking or an order.
 * Addendum AD P3 (AD-N9, 23 Dec 2026): SMS stays switched off until the owner approves it separately. Provider keys alone
 * send nothing: the server setting SMS_SENDING=on is also needed, and no admin screen can set it.
 */

/** Message types, their variables and the text sent through Twilio (MSG91 uses its own approved template with ##var##). */
export const SMS_TEMPLATES = {
  OTP: { vars: ["otp"], text: "{otp} is your PARMSUKH verification code. It is valid for 5 minutes. Do not share it with anyone." },
  BOOKING_CONFIRMED: { vars: ["ref", "date", "time"], text: "PARMSUKH: your appointment {ref} is confirmed for {date} at {time}." },
  BOOKING_CANCELLED: { vars: ["ref"], text: "PARMSUKH: your appointment {ref} has been cancelled." },
  ORDER_PLACED: { vars: ["number"], text: "PARMSUKH: thank you, your order {number} has been received." },
  ORDER_STATUS: { vars: ["number", "status"], text: "PARMSUKH: your order {number} is now {status}." },
  REPORT_AVAILABLE: { vars: [], text: "PARMSUKH: a new document is available in your account." },
} as const;
export type SmsTemplate = keyof typeof SMS_TEMPLATES;
export type SmsResult = { ok: true; id?: string } | { ok: false; error: string; notConfigured?: boolean };
export type SmsProvider = "twilio" | "msg91";

const env = (k: string) => process.env[k]?.trim() || undefined;
const twilioReady = () => !!(env("TWILIO_ACCOUNT_SID") && env("TWILIO_AUTH_TOKEN") && (env("TWILIO_FROM") || env("TWILIO_MESSAGING_SERVICE_SID")));
const msg91Ready = () => !!env("MSG91_AUTHKEY");

/** SMS switched on by the owner (server setting SMS_SENDING=on). */
export const smsSendingOn = () => env("SMS_SENDING")?.toLowerCase() === "on";

/** The provider whose keys are set, whether or not SMS is switched on (for the settings page). */
export function smsConfiguredProvider(): SmsProvider | null {
  const chosen = env("SMS_PROVIDER")?.toLowerCase();
  if (chosen === "twilio") return twilioReady() ? "twilio" : null;
  if (chosen === "msg91") return msg91Ready() ? "msg91" : null;
  return twilioReady() ? "twilio" : msg91Ready() ? "msg91" : null;
}

/** The provider in use, or null when none is set up or SMS is switched off. */
export function smsProvider(): SmsProvider | null {
  return smsSendingOn() ? smsConfiguredProvider() : null;
}
export const smsConfigured = () => smsProvider() !== null;
export const templateId = (t: SmsTemplate) => env(`MSG91_TEMPLATE_${t}`);
/** Whether this message type can be sent now (MSG91 needs an approved template per type). */
export const smsCanSend = (t: SmsTemplate) => { const p = smsProvider(); return p === "twilio" || (p === "msg91" && !!templateId(t)); };

/** Settings problems, by name only (never values). */
export function checkSmsConfig() {
  const problems: string[] = [];
  const chosen = env("SMS_PROVIDER")?.toLowerCase();
  if (chosen && chosen !== "twilio" && chosen !== "msg91") problems.push(`SMS_PROVIDER must be twilio or msg91 (is "${chosen}")`);
  if (chosen === "twilio" && !twilioReady()) problems.push("SMS_PROVIDER is twilio but TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_FROM (or TWILIO_MESSAGING_SERVICE_SID) are not all set");
  if (chosen === "msg91" && !msg91Ready()) problems.push("SMS_PROVIDER is msg91 but MSG91_AUTHKEY is not set");
  if (smsConfiguredProvider() === "msg91") for (const t of Object.keys(SMS_TEMPLATES) as SmsTemplate[]) if (!templateId(t)) problems.push(`MSG91_TEMPLATE_${t} is not set`);
  return problems;
}

/** A stored mobile (10-digit Indian key, or E.164) as E.164. */
export function toE164(mobile: string) {
  const m = mobile.trim();
  if (/^\+[1-9]\d{6,14}$/.test(m)) return m;
  if (/^[6-9]\d{9}$/.test(m)) return `+91${m}`;
  return null;
}
export const maskMobile = (e164: string) => `${e164.slice(0, 3)}******${e164.slice(-3)}`;
export const mobileHash = (e164: string) => createHmac("sha256", process.env.AUTH_SECRET || "parmsukh-sms-log").update(e164).digest("hex").slice(0, 32);
/**
 * Phone numbers and codes removed from provider error text before it is logged or shown: "+…" numbers, Indian
 * "98765 43210" style numbers and any run of 6+ digits. Short status and error numbers ("400 21211") stay readable.
 */
export const redactDigits = (s: string) =>
  s.replace(/\+\d[\d\s-]{5,}\d/g, "[number]").replace(/\b\d{5}[\s-]\d{5}\b/g, "[number]").replace(/\d{6,}/g, "[number]");
const fill = (text: string, vars: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

async function viaTwilio(to: string, body: string): Promise<{ ok: boolean; id?: string; error?: string; retry?: boolean }> {
  const sid = env("TWILIO_ACCOUNT_SID")!, token = env("TWILIO_AUTH_TOKEN")!;
  const form = new URLSearchParams({ To: to, Body: body });
  const svc = env("TWILIO_MESSAGING_SERVICE_SID");
  if (svc) form.set("MessagingServiceSid", svc); else form.set("From", env("TWILIO_FROM")!);
  const res = await fetch(`${env("TWILIO_API_BASE") ?? "https://api.twilio.com"}/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`, {
    method: "POST",
    headers: { authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`, "content-type": "application/x-www-form-urlencoded" },
    body: form.toString(), signal: AbortSignal.timeout(10_000),
  });
  const data = (await res.json().catch(() => ({}))) as { sid?: string; message?: string; code?: number };
  if (res.ok && data.sid) return { ok: true, id: data.sid };
  return { ok: false, error: `Twilio ${res.status}${data.code ? ` ${data.code}` : ""}: ${data.message ?? "request failed"}`, retry: res.status === 429 || res.status >= 500 };
}

async function viaMsg91(to: string, template: SmsTemplate, vars: Record<string, string>): Promise<{ ok: boolean; id?: string; error?: string; retry?: boolean }> {
  const tid = templateId(template);
  if (!tid) return { ok: false, error: `MSG91_TEMPLATE_${template} not set` };
  const res = await fetch(`${env("MSG91_API_BASE") ?? "https://control.msg91.com/api/v5"}/flow`, {
    method: "POST",
    headers: { authkey: env("MSG91_AUTHKEY")!, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ template_id: tid, short_url: "0", recipients: [{ mobiles: to.replace(/^\+/, ""), ...vars }] }),
    signal: AbortSignal.timeout(10_000),
  });
  const data = (await res.json().catch(() => ({}))) as { type?: string; message?: string; request_id?: string };
  if (res.ok && data.type !== "error") return { ok: true, id: data.request_id ?? data.message };
  return { ok: false, error: `MSG91 ${res.status}: ${data.message ?? "request failed"}`, retry: res.status === 429 || res.status >= 500 };
}

async function record(to: string, tag: string, provider: string, r: SmsResult, attempts: number) {
  try {
    await db.smsDelivery.create({
      data: {
        tag, provider, toMasked: maskMobile(to), toHash: mobileHash(to), attempts,
        status: r.ok ? "SENT" : "FAILED", providerMessageId: r.ok ? r.id ?? null : null,
        error: r.ok ? "" : redactDigits(r.error).slice(0, 300), sentAt: r.ok ? new Date() : null,
      },
    });
  } catch (e) {
    console.error(`[SMS] delivery log failed: ${(e as Error).name}`);
  }
}

/**
 * Sends one SMS of a known type to a stored mobile. Retries once on a temporary provider failure.
 * Variables (a code included) go to the provider only; the log keeps the type, masked number and outcome.
 */
export async function sendSms(mobile: string, template: SmsTemplate, vars: Record<string, string> = {}): Promise<SmsResult> {
  const to = toE164(mobile);
  const tag = template.toLowerCase();
  const provider = smsProvider();
  if (!to) return { ok: false, error: "Not a valid mobile number" };
  if (!provider) return { ok: false, error: "SMS is not set up", notConfigured: true };
  if (provider === "msg91" && !templateId(template)) {
    const r: SmsResult = { ok: false, error: `MSG91_TEMPLATE_${template} not set`, notConfigured: true };
    await record(to, tag, provider, r, 0);
    return r;
  }
  let last: SmsResult = { ok: false, error: "unknown error" }, tries = 0;
  for (let attempt = 1; attempt <= 2; attempt++) {
    tries = attempt;
    try {
      const r = provider === "twilio" ? await viaTwilio(to, fill(SMS_TEMPLATES[template].text, vars)) : await viaMsg91(to, template, vars);
      if (r.ok) { last = { ok: true, id: r.id }; break; }
      last = { ok: false, error: r.error ?? "request failed" };
      if (!r.retry) break;
    } catch (e) {
      last = { ok: false, error: `${provider} unreachable: ${(e as Error).name === "TimeoutError" ? "timed out" : (e as Error).message}` };
    }
    if (attempt === 1) await new Promise((res) => setTimeout(res, 800));
  }
  if (!last.ok) console.error(`[SMS] FAILED ${tag} to ${maskMobile(to)}: ${redactDigits(last.error)}`);
  await record(to, tag, provider, last, tries);
  return last;
}

/** Kept for existing callers (booking and order texts). */
export const sendTemplateSms = sendSms;

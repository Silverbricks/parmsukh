import "server-only";

/**
 * Optional MSG91 SMS delivery for booking/order texts (https://docs.msg91.com). Verification codes go by email.
 * India requires DLT-approved templates, so each message type uses its own MSG91 Flow template (MSG91_TEMPLATE_<KEY>).
 */

const BASE = "https://control.msg91.com/api/v5";

/** Message types and the variables each MSG91 template receives (write them as ##name## in the template). */
export const SMS_TEMPLATES = {
  BOOKING_CONFIRMED: ["ref", "date", "time"],
  BOOKING_CANCELLED: ["ref"],
  ORDER_PLACED: ["number"],
  ORDER_STATUS: ["number", "status"],
  REPORT_AVAILABLE: [],
} as const;
export type SmsTemplate = keyof typeof SMS_TEMPLATES;

export type SmsResult = { ok: true } | { ok: false; error: string };

const authKey = () => process.env.MSG91_AUTHKEY?.trim() || undefined;
const to91 = (mobile: string) => `91${mobile}`;

export const smsConfigured = () => Boolean(authKey());
export const templateId = (t: SmsTemplate) => process.env[`MSG91_TEMPLATE_${t}`]?.trim() || undefined;

async function call(path: string, body: unknown): Promise<SmsResult> {
  const key = authKey();
  if (!key) return { ok: false, error: "MSG91_AUTHKEY not set" };
  try {
    const res = await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: { authkey: key, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(body ?? {}),
      signal: AbortSignal.timeout(10_000),
    });
    const data = (await res.json().catch(() => ({}))) as { type?: string; message?: string };
    if (!res.ok || data.type === "error") return { ok: false, error: `MSG91 ${res.status}: ${data.message ?? "request failed"}` };
    return { ok: true };
  } catch (e) {
    return { ok: false, error: `MSG91 unreachable: ${(e as Error).message}` };
  }
}

/** Sends a transactional SMS through the MSG91 Flow API. */
export function sendTemplateSms(mobile: string, t: SmsTemplate, vars: Record<string, string>) {
  const tid = templateId(t);
  if (!tid) return Promise.resolve<SmsResult>({ ok: false, error: `MSG91_TEMPLATE_${t} not set` });
  return call("/flow", { template_id: tid, short_url: "0", recipients: [{ mobiles: to91(mobile), ...vars }] });
}

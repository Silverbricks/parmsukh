import "server-only";

/**
 * WhatsApp Business (Meta Cloud API) – P3 provider layer, OFF until the owner supplies credentials:
 * WHATSAPP_TOKEN (permanent system-user token, secret), WHATSAPP_PHONE_NUMBER_ID, and (for delivery receipts)
 * WHATSAPP_WEBHOOK_SECRET. Business-initiated messages must use a template Meta has approved, so only approved
 * templates can be sent. Nothing here logs the token, the number or the message text.
 */
const env = (k: string) => process.env[k]?.trim() || "";
const apiBase = () => (env("WHATSAPP_API_BASE") || "https://graph.facebook.com").replace(/\/+$/, "");

export const whatsappConfigured = () => Boolean(env("WHATSAPP_TOKEN") && env("WHATSAPP_PHONE_NUMBER_ID"));

export type WhatsAppResult = { ok: true; id: string } | { ok: false; error: string; notConfigured?: boolean };

/** Sends an approved template to an E.164 number ("+9198…"). params fill the template body's {{1}}, {{2}}, … in order. */
export async function sendWhatsAppTemplate(toE164: string, template: string, language: string, params: string[] = []): Promise<WhatsAppResult> {
  if (!whatsappConfigured()) return { ok: false, error: "WhatsApp not configured", notConfigured: true };
  if (!/^\+\d{8,15}$/.test(toE164)) return { ok: false, error: "invalid number" };
  const body = {
    messaging_product: "whatsapp", to: toE164.slice(1), type: "template",
    template: { name: template, language: { code: language }, ...(params.length ? { components: [{ type: "body", parameters: params.map((text) => ({ type: "text", text: text.slice(0, 1000) })) }] } : {}) },
  };
  try {
    const res = await fetch(`${apiBase()}/v20.0/${encodeURIComponent(env("WHATSAPP_PHONE_NUMBER_ID"))}/messages`, {
      method: "POST", headers: { Authorization: `Bearer ${env("WHATSAPP_TOKEN")}`, "Content-Type": "application/json" },
      body: JSON.stringify(body), signal: AbortSignal.timeout(15_000),
    });
    const json = (await res.json().catch(() => ({}))) as { messages?: { id: string }[]; error?: { message?: string; code?: number } };
    if (res.ok && json.messages?.[0]?.id) return { ok: true, id: json.messages[0].id };
    return { ok: false, error: `${res.status} ${json.error?.code ?? ""} ${json.error?.message ?? ""}`.trim().slice(0, 200) };
  } catch (e) {
    return { ok: false, error: (e as Error).name === "TimeoutError" ? "timeout" : "network error" };
  }
}

import "server-only";
import { createHmac, timingSafeEqual } from "crypto";

/**
 * Payment providers (Commercial Launch SRS, Release 2, 17 Dec 2026): Razorpay (India) and Stripe (international), behind
 * one interface, over their REST APIs (no SDK). Design: ops/ARCHITECTURE-PAYMENTS-AI.md.
 *
 * Settings (server only, never sent to the browser except the Razorpay key id the checkout needs):
 *   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET
 *   STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
 *   PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET, PAYPAL_WEBHOOK_ID, PAYPAL_ENV (sandbox = TEST, live = LIVE)
 *   PAYMENTS_LIVE=on        – the only way live keys (rzp_live_…, sk_live_…) can take money
 *   PAYMENTS_ALLOW_TEST=on  – test keys may take test payments (staging and browser tests only; never production)
 * Test stand-ins: RAZORPAY_API_BASE, RAZORPAY_CHECKOUT_JS, STRIPE_API_BASE, PAYPAL_API_BASE (staging sandbox and tests).
 * Amounts: orders are in whole rupees; providers get the smallest unit (paise), computed here from the server's total.
 */
export type ProviderName = "RAZORPAY" | "STRIPE" | "PAYPAL";
export type Mode = "TEST" | "LIVE";
export type Result<T> = { ok: true; value: T } | { ok: false; error: string; retry?: boolean };

const env = (k: string) => process.env[k]?.trim() || undefined;
const timeout = () => AbortSignal.timeout(15_000);

/** Error text safe to log or show staff: no keys, no long digit runs (card or phone numbers). */
export const safeError = (s: string) => s.replace(/(rzp|sk|rk|pk|whsec)_(test|live)_[A-Za-z0-9]+/g, "[key]").replace(/(Bearer|Basic)\s+[A-Za-z0-9._=+/-]+/g, "$1 [token]").replace(/\d{9,}/g, "[number]").slice(0, 300);

export function modeOf(provider: ProviderName): Mode | null {
  if (provider === "PAYPAL") {
    if (!env("PAYPAL_CLIENT_ID")) return null;
    return env("PAYPAL_ENV") === "live" ? "LIVE" : env("PAYPAL_ENV") === "sandbox" ? "TEST" : null;
  }
  const key = provider === "RAZORPAY" ? env("RAZORPAY_KEY_ID") : env("STRIPE_SECRET_KEY");
  if (!key) return null;
  if (/_live_/.test(key)) return "LIVE";
  if (/_test_/.test(key)) return "TEST";
  return null;
}

export function configured(provider: ProviderName) {
  if (provider === "PAYPAL") return !!(env("PAYPAL_CLIENT_ID") && env("PAYPAL_CLIENT_SECRET") && env("PAYPAL_WEBHOOK_ID"));
  return provider === "RAZORPAY"
    ? !!(env("RAZORPAY_KEY_ID") && env("RAZORPAY_KEY_SECRET") && env("RAZORPAY_WEBHOOK_SECRET"))
    : !!(env("STRIPE_SECRET_KEY") && env("STRIPE_WEBHOOK_SECRET"));
}

/** Whether this provider may take payments right now: set up, and its mode allowed on this server. */
export function usable(provider: ProviderName): { ok: true; mode: Mode } | { ok: false; reason: "notConfigured" | "liveNotEnabled" | "testNotAllowed" } {
  if (!configured(provider)) return { ok: false, reason: "notConfigured" };
  const mode = modeOf(provider);
  if (mode === "LIVE") return env("PAYMENTS_LIVE") === "on" ? { ok: true, mode } : { ok: false, reason: "liveNotEnabled" };
  if (mode === "TEST") return env("PAYMENTS_ALLOW_TEST") === "on" ? { ok: true, mode } : { ok: false, reason: "testNotAllowed" };
  return { ok: false, reason: "notConfigured" };
}

/** Settings problems by name only (never values), for Admin › Payments. */
export function paymentConfigProblems() {
  const p: string[] = [];
  const rzp = [env("RAZORPAY_KEY_ID"), env("RAZORPAY_KEY_SECRET"), env("RAZORPAY_WEBHOOK_SECRET")];
  if (rzp.some(Boolean) && !rzp.every(Boolean)) p.push("Razorpay: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET must all be set");
  if (env("RAZORPAY_KEY_ID") && !modeOf("RAZORPAY")) p.push("Razorpay: RAZORPAY_KEY_ID does not look like a Razorpay key id (rzp_test_… or rzp_live_…)");
  const st = [env("STRIPE_SECRET_KEY"), env("STRIPE_WEBHOOK_SECRET")];
  if (st.some(Boolean) && !st.every(Boolean)) p.push("Stripe: STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET must both be set");
  if (env("STRIPE_SECRET_KEY") && !modeOf("STRIPE")) p.push("Stripe: STRIPE_SECRET_KEY does not look like a Stripe secret key (sk_test_… or sk_live_…)");
  if (env("STRIPE_SECRET_KEY")?.startsWith("pk_")) p.push("Stripe: STRIPE_SECRET_KEY holds a publishable key; the secret key is needed");
  const pp = [env("PAYPAL_CLIENT_ID"), env("PAYPAL_CLIENT_SECRET"), env("PAYPAL_WEBHOOK_ID")];
  if (pp.some(Boolean) && !pp.every(Boolean)) p.push("PayPal: PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET and PAYPAL_WEBHOOK_ID must all be set");
  if (env("PAYPAL_CLIENT_ID") && !modeOf("PAYPAL")) p.push("PayPal: PAYPAL_ENV must be sandbox (test) or live");
  return p;
}

const safeEqualHex = (a: string, b: string) => {
  const x = Buffer.from(a, "hex"), y = Buffer.from(b, "hex");
  return x.length > 0 && x.length === y.length && timingSafeEqual(x, y);
};
const hmac = (secret: string, data: string) => createHmac("sha256", secret).update(data).digest("hex");

// ───────────── Razorpay ─────────────

const rzpBase = () => (env("RAZORPAY_API_BASE") ?? "https://api.razorpay.com").replace(/\/+$/, "");
const rzpAuth = () => `Basic ${Buffer.from(`${env("RAZORPAY_KEY_ID")}:${env("RAZORPAY_KEY_SECRET")}`).toString("base64")}`;
export const razorpayCheckoutJs = () => env("RAZORPAY_CHECKOUT_JS") ?? "https://checkout.razorpay.com/v1/checkout.js";
export const razorpayKeyId = () => env("RAZORPAY_KEY_ID") ?? "";

async function rzp<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<Result<T>> {
  try {
    const res = await fetch(`${rzpBase()}${path}`, {
      method, signal: timeout(),
      headers: { authorization: rzpAuth(), ...(body ? { "content-type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = (await res.json().catch(() => ({}))) as T & { error?: { description?: string; code?: string } };
    if (res.ok) return { ok: true, value: data };
    return { ok: false, error: safeError(`Razorpay ${res.status}: ${data.error?.description ?? data.error?.code ?? "request failed"}`), retry: res.status >= 500 || res.status === 429 };
  } catch (e) {
    return { ok: false, error: `Razorpay unreachable: ${(e as Error).name === "TimeoutError" ? "timed out" : safeError((e as Error).message)}`, retry: true };
  }
}

export type RzpOrder = { id: string; amount: number; currency: string; status: string; receipt?: string };
export type RzpPayment = { id: string; order_id: string; amount: number; currency: string; status: "created" | "authorized" | "captured" | "refunded" | "failed"; error_description?: string | null };
export type RzpRefund = { id: string; payment_id: string; amount: number; status: "pending" | "processed" | "failed" };

export const razorpay = {
  createOrder: (amountPaise: number, currency: string, receipt: string) =>
    rzp<RzpOrder>("POST", "/v1/orders", { amount: amountPaise, currency, receipt, payment_capture: 1, notes: { order: receipt } }),
  fetchPayment: (id: string) => rzp<RzpPayment>("GET", `/v1/payments/${encodeURIComponent(id)}`),
  orderPayments: (orderId: string) => rzp<{ items: RzpPayment[] }>("GET", `/v1/orders/${encodeURIComponent(orderId)}/payments`),
  capture: (id: string, amountPaise: number, currency: string) => rzp<RzpPayment>("POST", `/v1/payments/${encodeURIComponent(id)}/capture`, { amount: amountPaise, currency }),
  refund: (id: string, amountPaise: number, receipt: string) => rzp<RzpRefund>("POST", `/v1/payments/${encodeURIComponent(id)}/refund`, { amount: amountPaise, receipt, speed: "normal" }),
  fetchRefund: (paymentId: string, refundId: string) => rzp<RzpRefund>("GET", `/v1/payments/${encodeURIComponent(paymentId)}/refunds/${encodeURIComponent(refundId)}`),
  /** Checkout's reply: HMAC-SHA256 of "order_id|payment_id" with the key secret. */
  checkoutSignatureOk: (orderId: string, paymentId: string, signature: string) =>
    safeEqualHex(hmac(env("RAZORPAY_KEY_SECRET") ?? "", `${orderId}|${paymentId}`), signature),
  /** Webhook: HMAC-SHA256 of the raw body with the webhook secret (X-Razorpay-Signature). */
  webhookSignatureOk: (raw: string, signature: string) => !!env("RAZORPAY_WEBHOOK_SECRET") && safeEqualHex(hmac(env("RAZORPAY_WEBHOOK_SECRET")!, raw), signature),
};

// ───────────── Stripe ─────────────

const stripeBase = () => (env("STRIPE_API_BASE") ?? "https://api.stripe.com").replace(/\/+$/, "");

/** Stripe's form encoding for nested parameters: a[b][c]=v. */
export function stripeForm(obj: Record<string, unknown>, prefix = "", out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === "object") stripeForm(v as Record<string, unknown>, key, out);
    else out.append(key, String(v));
  }
  return out;
}

async function stripe<T>(method: "GET" | "POST", path: string, body?: Record<string, unknown>, idempotencyKey?: string): Promise<Result<T>> {
  try {
    const res = await fetch(`${stripeBase()}${path}`, {
      method, signal: timeout(),
      headers: {
        authorization: `Bearer ${env("STRIPE_SECRET_KEY")}`,
        ...(body ? { "content-type": "application/x-www-form-urlencoded" } : {}),
        ...(idempotencyKey ? { "idempotency-key": idempotencyKey } : {}),
      },
      body: body ? stripeForm(body).toString() : undefined,
    });
    const data = (await res.json().catch(() => ({}))) as T & { error?: { message?: string; code?: string } };
    if (res.ok) return { ok: true, value: data };
    return { ok: false, error: safeError(`Stripe ${res.status}: ${data.error?.message ?? data.error?.code ?? "request failed"}`), retry: res.status >= 500 || res.status === 429 };
  } catch (e) {
    return { ok: false, error: `Stripe unreachable: ${(e as Error).name === "TimeoutError" ? "timed out" : safeError((e as Error).message)}`, retry: true };
  }
}

export type StripeSession = { id: string; url?: string | null; status: "open" | "complete" | "expired"; payment_status: "paid" | "unpaid" | "no_payment_required"; amount_total: number; currency: string; payment_intent?: string | null; client_reference_id?: string | null };
export type StripeRefund = { id: string; payment_intent: string; amount: number; status: "pending" | "succeeded" | "failed" | "canceled" | "requires_action" };

export const stripeApi = {
  createSession: (o: { amountMinor: number; currency: string; orderNumber: string; orderId: string; successUrl: string; cancelUrl: string; email?: string | null }) =>
    stripe<StripeSession>("POST", "/v1/checkout/sessions", {
      mode: "payment", client_reference_id: o.orderId, success_url: o.successUrl, cancel_url: o.cancelUrl,
      customer_email: o.email ?? undefined,
      // Only the order number goes to the provider: never a product, condition or remedy name (medical privacy).
      line_items: { 0: { quantity: 1, price_data: { currency: o.currency.toLowerCase(), unit_amount: o.amountMinor, product_data: { name: `PARMSUKH order ${o.orderNumber}` } } } },
      metadata: { order: o.orderNumber }, payment_intent_data: { metadata: { order: o.orderNumber } },
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
    }, `session-${o.orderId}`),
  fetchSession: (id: string) => stripe<StripeSession>("GET", `/v1/checkout/sessions/${encodeURIComponent(id)}`),
  expireSession: (id: string) => stripe<StripeSession>("POST", `/v1/checkout/sessions/${encodeURIComponent(id)}/expire`, {}),
  refund: (paymentIntent: string, amountMinor: number, key: string) => stripe<StripeRefund>("POST", "/v1/refunds", { payment_intent: paymentIntent, amount: amountMinor, metadata: { ref: key } }, `refund-${key}`),
  fetchRefund: (id: string) => stripe<StripeRefund>("GET", `/v1/refunds/${encodeURIComponent(id)}`),
  /** Stripe-Signature "t=…,v1=…": HMAC-SHA256 of "t.rawBody" with the endpoint secret, within 5 minutes. */
  webhookSignatureOk(raw: string, header: string, now = Date.now()) {
    const secret = env("STRIPE_WEBHOOK_SECRET");
    if (!secret) return false;
    const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]).filter((p) => p.length === 2).map(([k, v]) => [k.trim(), v]));
    const sigs = header.split(",").filter((p) => p.trim().startsWith("v1=")).map((p) => p.trim().slice(3));
    const t = Number(parts.t);
    if (!t || Math.abs(now / 1000 - t) > 300 || !sigs.length) return false;
    const want = hmac(secret, `${t}.${raw}`);
    return sigs.some((s) => safeEqualHex(want, s));
  },
};

// ───────────── PayPal (Orders v2) ─────────────

const ppBase = () => (env("PAYPAL_API_BASE") ?? (env("PAYPAL_ENV") === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com")).replace(/\/+$/, "");
let ppToken: { value: string; until: number; key: string } | null = null;

async function ppAccessToken(): Promise<Result<string>> {
  const key = `${ppBase()}|${env("PAYPAL_CLIENT_ID")}`;
  if (ppToken && ppToken.key === key && ppToken.until > Date.now() + 60_000) return { ok: true, value: ppToken.value };
  try {
    const res = await fetch(`${ppBase()}/v1/oauth2/token`, {
      method: "POST", signal: timeout(),
      headers: { authorization: `Basic ${Buffer.from(`${env("PAYPAL_CLIENT_ID")}:${env("PAYPAL_CLIENT_SECRET")}`).toString("base64")}`, "content-type": "application/x-www-form-urlencoded" },
      body: "grant_type=client_credentials",
    });
    const data = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error_description?: string };
    if (!res.ok || !data.access_token) return { ok: false, error: safeError(`PayPal ${res.status}: ${data.error_description ?? "authentication failed"}`), retry: res.status >= 500 };
    ppToken = { value: data.access_token, until: Date.now() + (data.expires_in ?? 300) * 1000, key };
    return { ok: true, value: data.access_token };
  } catch (e) {
    return { ok: false, error: `PayPal unreachable: ${(e as Error).name === "TimeoutError" ? "timed out" : safeError((e as Error).message)}`, retry: true };
  }
}

async function pp<T>(method: "GET" | "POST", path: string, body?: unknown, requestId?: string): Promise<Result<T>> {
  const tok = await ppAccessToken();
  if (!tok.ok) return tok;
  try {
    const res = await fetch(`${ppBase()}${path}`, {
      method, signal: timeout(),
      headers: { authorization: `Bearer ${tok.value}`, "content-type": "application/json", prefer: "return=representation", ...(requestId ? { "paypal-request-id": requestId } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = (await res.json().catch(() => ({}))) as T & { message?: string; name?: string; details?: { issue?: string }[] };
    if (res.ok) return { ok: true, value: data };
    return { ok: false, error: safeError(`PayPal ${res.status}: ${data.details?.[0]?.issue ?? data.message ?? data.name ?? "request failed"}`), retry: res.status >= 500 || res.status === 429 };
  } catch (e) {
    return { ok: false, error: `PayPal unreachable: ${(e as Error).name === "TimeoutError" ? "timed out" : safeError((e as Error).message)}`, retry: true };
  }
}

export type PpMoney = { currency_code: string; value: string };
export type PpCapture = { id: string; status: string; amount: PpMoney; custom_id?: string };
export type PpOrder = {
  id: string; status: "CREATED" | "SAVED" | "APPROVED" | "VOIDED" | "COMPLETED" | "PAYER_ACTION_REQUIRED";
  links?: { href: string; rel: string }[];
  purchase_units?: { reference_id?: string; custom_id?: string; amount?: PpMoney; payments?: { captures?: PpCapture[] } }[];
};
export type PpRefund = { id: string; status: "CANCELLED" | "FAILED" | "PENDING" | "COMPLETED"; amount?: PpMoney };
/** PayPal amounts are decimal strings in the major unit (rupees here). */
export const ppValue = (rupees: number) => rupees.toFixed(2);

export const paypal = {
  createOrder: (o: { amount: number; currency: string; orderId: string; orderNumber: string; returnUrl: string; cancelUrl: string }) =>
    pp<PpOrder>("POST", "/v2/checkout/orders", {
      intent: "CAPTURE",
      // Only the order number goes to PayPal (medical privacy): no product, condition or remedy name.
      purchase_units: [{ reference_id: o.orderId, custom_id: o.orderId, invoice_id: o.orderNumber, description: `PARMSUKH order ${o.orderNumber}`, amount: { currency_code: o.currency, value: ppValue(o.amount) } }],
      payment_source: { paypal: { experience_context: { brand_name: "PARMSUKH", user_action: "PAY_NOW", shipping_preference: "NO_SHIPPING", return_url: o.returnUrl, cancel_url: o.cancelUrl } } },
    }, `order-${o.orderId}`),
  getOrder: (id: string) => pp<PpOrder>("GET", `/v2/checkout/orders/${encodeURIComponent(id)}`),
  capture: (id: string, requestId: string) => pp<PpOrder>("POST", `/v2/checkout/orders/${encodeURIComponent(id)}/capture`, {}, requestId),
  refund: (captureId: string, amount: number, currency: string, requestId: string) =>
    pp<PpRefund>("POST", `/v2/payments/captures/${encodeURIComponent(captureId)}/refund`, { amount: { currency_code: currency, value: ppValue(amount) }, invoice_id: requestId }, `refund-${requestId}`),
  getRefund: (id: string) => pp<PpRefund>("GET", `/v2/payments/refunds/${encodeURIComponent(id)}`),
  /** PayPal webhooks are checked by PayPal itself (verify-webhook-signature) against our webhook id. */
  async webhookOk(raw: string, h: Headers) {
    const webhookId = env("PAYPAL_WEBHOOK_ID");
    if (!webhookId) return false;
    let event: unknown;
    try { event = JSON.parse(raw); } catch { return false; }
    const need = ["paypal-auth-algo", "paypal-cert-url", "paypal-transmission-id", "paypal-transmission-sig", "paypal-transmission-time"];
    if (need.some((k) => !h.get(k))) return false;
    const r = await pp<{ verification_status?: string }>("POST", "/v1/notifications/verify-webhook-signature", {
      auth_algo: h.get("paypal-auth-algo"), cert_url: h.get("paypal-cert-url"), transmission_id: h.get("paypal-transmission-id"),
      transmission_sig: h.get("paypal-transmission-sig"), transmission_time: h.get("paypal-transmission-time"), webhook_id: webhookId, webhook_event: event,
    });
    return r.ok && r.value.verification_status === "SUCCESS";
  },
};

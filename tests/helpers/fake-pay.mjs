// Local stand-ins for Razorpay, Stripe and PayPal (Release 2, 17 Dec 2026), served by the same sandbox as the fake Resend API
// (tests/helpers/fake-resend.mjs). No request ever reaches a real payment provider and no real money can move.
//
// Server side (called by the app with the FAKE_PAY keys):
//   Razorpay: POST /v1/orders · GET /v1/payments/:id · GET /v1/orders/:id/payments · POST /v1/payments/:id/capture
//             POST /v1/payments/:id/refund · GET /v1/payments/:id/refunds/:rid
//   Stripe:   POST /v1/checkout/sessions · GET /v1/checkout/sessions/:id · POST /v1/checkout/sessions/:id/expire
//             POST /v1/refunds · GET /v1/refunds/:id
//   PayPal (under PAYPAL_API_BASE = <sandbox>/pp): POST /v1/oauth2/token · POST /v2/checkout/orders · GET /v2/checkout/orders/:id
//             POST /v2/checkout/orders/:id/capture · POST /v2/payments/captures/:id/refund · GET /v2/payments/refunds/:id
//             POST /v1/notifications/verify-webhook-signature (SUCCESS only for a signature made by signPaypalWebhook)
// Browser side:
//   GET /rzp/checkout.js – a stand-in for Razorpay Checkout: window.Razorpay with a small in-page "payment window"
//       (buttons fake-rzp-pay, fake-rzp-fail, fake-rzp-badsig, fake-rzp-close). Paying asks this server for a payment
//       and the checkout signature Razorpay would give (HMAC of "order_id|payment_id" with the key secret).
//   GET /stripe/pay/:session – a stand-in for Stripe's hosted page (buttons fake-stripe-pay, fake-stripe-cancel).
//   GET /paypal/approve/:id – a stand-in for PayPal's approval page (buttons fake-paypal-approve, fake-paypal-cancel).
// Test controls: POST /__pay {"refundStatus": "processed" | "pending" | "fail", "ppCapture": "COMPLETED" | "DECLINED"} · GET /__pay/state
//   POST /__pay/refund/:id {"status": "processed" | "failed"} – what the provider reports for that refund from now on.
import { createHmac, randomBytes } from "node:crypto";

export const FAKE_PAY = {
  rzpKeyId: "rzp_test_FAKE00000000001",
  rzpSecret: "rzp-fake-key-secret-for-tests-only",
  rzpWebhookSecret: "rzp-fake-webhook-secret-for-tests-only",
  stripeKey: "sk_test_FAKE0000000000000000000001",
  stripeWebhookSecret: "whsec_FAKEtestsonly0000000000000001",
  ppClientId: "FAKE-paypal-client-id-tests-only",
  ppSecret: "FAKE-paypal-client-secret-tests-only",
  ppWebhookId: "FAKE-PAYPAL-WEBHOOK-ID-0001",
};
const PP_SIGNING = "pp-fake-signing-secret-for-tests-only";

const hmac = (secret, data) => createHmac("sha256", secret).update(data).digest("hex");
const rid = (p) => `${p}${randomBytes(7).toString("hex")}`;
/** Signature headers for a webhook body, as the providers send them. */
export const signRazorpayWebhook = (raw) => hmac(FAKE_PAY.rzpWebhookSecret, raw);
export const signStripeWebhook = (raw, t = Math.floor(Date.now() / 1000)) => `t=${t},v1=${hmac(FAKE_PAY.stripeWebhookSecret, `${t}.${raw}`)}`;

/** PayPal webhook headers. The fake verify-webhook-signature endpoint accepts only these (for this exact body and webhook id). */
export const signPaypalWebhook = (raw, webhookId = FAKE_PAY.ppWebhookId) => {
  const id = rid("TX-"), time = new Date().toISOString();
  return { "paypal-auth-algo": "SHA256withRSA", "paypal-cert-url": "https://api.sandbox.paypal.com/v1/notifications/certs/FAKE", "paypal-transmission-id": id,
    "paypal-transmission-time": time, "paypal-transmission-sig": hmac(PP_SIGNING, `${id}|${time}|${webhookId}|${JSON.stringify(JSON.parse(raw))}`) };
};

const state = { ppCapture: "COMPLETED", ppOrders: new Map(), ppRefunds: new Map(), ppTokens: new Set(), refundStatus: "processed", rzpOrders: new Map(), rzpPayments: new Map(), rzpRefunds: new Map(), sessions: new Map(), stripeRefunds: new Map(), idem: new Map() };

const send = (res, status, body, type = "application/json", headers = {}) => {
  res.writeHead(status, { "content-type": type, "access-control-allow-origin": "*", ...headers });
  res.end(type === "application/json" ? JSON.stringify(body) : body);
};
const rzpErr = (res, status, description) => send(res, status, { error: { code: "BAD_REQUEST_ERROR", description } });
const stripeErr = (res, status, message) => send(res, status, { error: { type: "invalid_request_error", message } });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function refundState() { return state.refundStatus === "fail" ? "failed" : state.refundStatus; }

/** Handles a payment request; returns false when the request is not for the payment stand-ins. */
export function handlePay(req, res, raw) {
  const url = new URL(req.url, "http://x");
  const p = url.pathname;
  const publicBase = process.env.FAKE_PAY_PUBLIC_BASE || `http://${req.headers.host}`;

  // ── test controls ──
  if (p === "/__pay" && req.method === "POST") { Object.assign(state, JSON.parse(raw || "{}")); return send(res, 200, { refundStatus: state.refundStatus }), true; }
  if (p === "/__pay/state" && req.method === "GET") {
    return send(res, 200, { rzpOrders: [...state.rzpOrders.values()], rzpPayments: [...state.rzpPayments.values()], rzpRefunds: [...state.rzpRefunds.values()], sessions: [...state.sessions.values()], stripeRefunds: [...state.stripeRefunds.values()], ppOrders: [...state.ppOrders.values()], ppRefunds: [...state.ppRefunds.values()] }), true;
  }
  let m = p.match(/^\/__pay\/refund\/([\w]+)$/);
  if (m && req.method === "POST") {
    const st = JSON.parse(raw || "{}").status;
    const pr = state.ppRefunds.get(m[1]);
    if (pr) { pr.status = st === "processed" ? "COMPLETED" : "FAILED"; return send(res, 200, pr), true; }
    const r = state.rzpRefunds.get(m[1]) ?? state.stripeRefunds.get(m[1]);
    if (!r) return send(res, 404, { error: "no such refund" }), true;
    r.status = r.id.startsWith("rfnd_") ? st : st === "processed" ? "succeeded" : "failed";
    return send(res, 200, r), true;
  }

  // ── browser: Razorpay Checkout stand-in ──
  if (p === "/rzp/checkout.js") return send(res, 200, CHECKOUT_JS, "application/javascript"), true;
  if (p === "/__rzp/pay" && req.method === "POST") {
    const b = JSON.parse(raw || "{}");
    const o = state.rzpOrders.get(b.order_id);
    if (!o || b.key !== FAKE_PAY.rzpKeyId) return send(res, 400, { error: "unknown order or key" }), true;
    const pay = { id: rid("pay_FAKE"), order_id: o.id, amount: o.amount, currency: o.currency, status: b.outcome === "fail" ? "failed" : b.outcome === "authorize" ? "authorized" : "captured", error_description: b.outcome === "fail" ? "Payment declined by the test bank" : null };
    state.rzpPayments.set(pay.id, pay);
    if (pay.status === "captured") o.status = "paid";
    if (b.outcome === "fail") return send(res, 200, { error: { description: pay.error_description }, payment_id: pay.id }), true;
    const sig = b.outcome === "badsig" ? "0".repeat(64) : hmac(FAKE_PAY.rzpSecret, `${o.id}|${pay.id}`);
    return send(res, 200, { razorpay_order_id: o.id, razorpay_payment_id: pay.id, razorpay_signature: sig }), true;
  }

  // ── browser: Stripe hosted page stand-in ──
  m = p.match(/^\/stripe\/pay\/([\w]+)(\/(complete|cancel))?$/);
  if (m) {
    const s = state.sessions.get(m[1]);
    if (!s) return send(res, 404, "No such checkout session", "text/plain"), true;
    if (m[3] === "complete" && req.method === "POST") {
      if (s.status !== "open") return send(res, 409, "Session is not open", "text/plain"), true;
      Object.assign(s, { status: "complete", payment_status: "paid", payment_intent: rid("pi_FAKE") });
      res.writeHead(303, { location: s.success_url.replace("{CHECKOUT_SESSION_ID}", s.id) }); res.end(); return true;
    }
    if (m[3] === "cancel" && req.method === "POST") { res.writeHead(303, { location: s.cancel_url }); res.end(); return true; }
    return send(res, 200, `<!doctype html><meta charset="utf-8"><title>TEST Stripe checkout</title>
<body style="font-family:sans-serif;max-width:420px;margin:40px auto">
<p style="background:#fde68a;padding:6px">TEST payment page – stand-in for Stripe. No money moves.</p>
<h1 data-testid="fake-stripe-amount">${esc(s.currency.toUpperCase())} ${(s.amount_total / 100).toFixed(2)}</h1>
<p>${esc(s.line_name)}</p>
<form method="post" action="/stripe/pay/${esc(s.id)}/complete"><button data-testid="fake-stripe-pay">Pay</button></form>
<form method="post" action="/stripe/pay/${esc(s.id)}/cancel"><button data-testid="fake-stripe-cancel">Back to the shop</button></form>
</body>`, "text/html"), true;
  }

  // ── browser: PayPal approval page stand-in ──
  m = p.match(/^\/paypal\/approve\/([\w-]+)(\/(approve|cancel))?$/);
  if (m) {
    const o = state.ppOrders.get(m[1]);
    if (!o) return send(res, 404, "No such PayPal order", "text/plain"), true;
    const ctx = o._ctx;
    if (m[3] === "approve" && req.method === "POST") {
      if (o.status !== "PAYER_ACTION_REQUIRED") return send(res, 409, "Order is not waiting for the payer", "text/plain"), true;
      o.status = "APPROVED";
      res.writeHead(303, { location: `${ctx.return_url}${ctx.return_url.includes("?") ? "&" : "?"}token=${o.id}&PayerID=FAKEPAYER01` }); res.end(); return true;
    }
    if (m[3] === "cancel" && req.method === "POST") { res.writeHead(303, { location: `${ctx.cancel_url}${ctx.cancel_url.includes("?") ? "&" : "?"}token=${o.id}` }); res.end(); return true; }
    const u = o.purchase_units[0];
    return send(res, 200, `<!doctype html><meta charset="utf-8"><title>TEST PayPal approval</title>
<body style="font-family:sans-serif;max-width:420px;margin:40px auto">
<p style="background:#fde68a;padding:6px">TEST approval page – stand-in for PayPal. No money moves.</p>
<h1 data-testid="fake-paypal-amount">${esc(u.amount.currency_code)} ${esc(u.amount.value)}</h1>
<p>${esc(u.description ?? "")}</p>
<form method="post" action="/paypal/approve/${esc(o.id)}/approve"><button data-testid="fake-paypal-approve">Pay now</button></form>
<form method="post" action="/paypal/approve/${esc(o.id)}/cancel"><button data-testid="fake-paypal-cancel">Cancel and return</button></form>
</body>`, "text/html"), true;
  }

  // ── PayPal API ──
  if (p.startsWith("/pp/")) {
    const pp = p.slice(3);
    const ppErr = (status, name, issue) => send(res, status, { name, message: issue, details: [{ issue }] });
    if (pp === "/v1/oauth2/token" && req.method === "POST") {
      if (req.headers.authorization !== `Basic ${Buffer.from(`${FAKE_PAY.ppClientId}:${FAKE_PAY.ppSecret}`).toString("base64")}`) return send(res, 401, { error: "invalid_client", error_description: "Client Authentication failed" }), true;
      const t = rid("A21FAKE"); state.ppTokens.add(t);
      return send(res, 200, { access_token: t, token_type: "Bearer", expires_in: 32400 }), true;
    }
    const auth = (req.headers.authorization ?? "").replace(/^Bearer /, "");
    if (!state.ppTokens.has(auth)) return ppErr(401, "AUTHENTICATION_FAILURE", "INVALID_TOKEN"), true;
    const b = raw ? JSON.parse(raw) : {};
    const reqId = req.headers["paypal-request-id"];
    if (reqId && state.idem.has(`pp-${reqId}`)) return send(res, 201, state.idem.get(`pp-${reqId}`)()), true;
    const pub = (o) => { const { _ctx, ...rest } = o; return rest; };
    if (pp === "/v2/checkout/orders" && req.method === "POST") {
      const u = b.purchase_units?.[0];
      if (b.intent !== "CAPTURE" || !u?.amount?.value || !/^\d+\.\d{2}$/.test(u.amount.value)) return ppErr(422, "UNPROCESSABLE_ENTITY", "INVALID_PARAMETER_VALUE"), true;
      const id = rid("PPFAKE").toUpperCase();
      const ctx = b.payment_source?.paypal?.experience_context ?? {};
      const o = { id, status: "PAYER_ACTION_REQUIRED", purchase_units: [{ ...u }], _ctx: ctx,
        links: [{ rel: "self", href: `${publicBase}/pp/v2/checkout/orders/${id}` }, { rel: "payer-action", href: `${publicBase}/paypal/approve/${id}` }] };
      state.ppOrders.set(id, o);
      if (reqId) state.idem.set(`pp-${reqId}`, () => pub(o));
      return send(res, 200, pub(o)), true;
    }
    if ((m = pp.match(/^\/v2\/checkout\/orders\/([\w-]+)\/capture$/)) && req.method === "POST") {
      const o = state.ppOrders.get(m[1]);
      if (!o) return ppErr(404, "RESOURCE_NOT_FOUND", "INVALID_RESOURCE_ID"), true;
      if (o.status === "COMPLETED") return ppErr(422, "UNPROCESSABLE_ENTITY", "ORDER_ALREADY_CAPTURED"), true;
      if (o.status !== "APPROVED") return ppErr(422, "UNPROCESSABLE_ENTITY", "ORDER_NOT_APPROVED"), true;
      const u = o.purchase_units[0];
      const cap = { id: rid("CAPFAKE").toUpperCase(), status: state.ppCapture, amount: { ...u.amount }, custom_id: u.custom_id };
      u.payments = { captures: [cap] };
      o.status = cap.status === "COMPLETED" ? "COMPLETED" : "APPROVED";
      if (reqId) state.idem.set(`pp-${reqId}`, () => pub(o));
      return send(res, 201, pub(o)), true;
    }
    if ((m = pp.match(/^\/v2\/checkout\/orders\/([\w-]+)$/))) {
      const o = state.ppOrders.get(m[1]);
      return o ? send(res, 200, pub(o)) : ppErr(404, "RESOURCE_NOT_FOUND", "INVALID_RESOURCE_ID"), true;
    }
    if ((m = pp.match(/^\/v2\/payments\/captures\/([\w-]+)\/refund$/)) && req.method === "POST") {
      const o = [...state.ppOrders.values()].find((x) => x.purchase_units[0].payments?.captures?.[0]?.id === m[1]);
      const cap = o?.purchase_units[0].payments.captures[0];
      if (!cap || cap.status === "DECLINED") return ppErr(404, "RESOURCE_NOT_FOUND", "INVALID_RESOURCE_ID"), true;
      const done = [...state.ppRefunds.values()].filter((r) => r.capture_id === cap.id && r.status !== "FAILED").reduce((n, r) => n + Number(r.amount.value), 0);
      if (Number(b.amount?.value) > Number(cap.amount.value) - done + 1e-9) return ppErr(422, "UNPROCESSABLE_ENTITY", "REFUND_AMOUNT_EXCEEDED"), true;
      if (state.refundStatus === "fail") return ppErr(422, "UNPROCESSABLE_ENTITY", "REFUND_FAILED_INSUFFICIENT_FUNDS"), true;
      const r = { id: rid("PPRF").toUpperCase(), capture_id: cap.id, amount: { ...b.amount }, invoice_id: b.invoice_id, status: state.refundStatus === "processed" ? "COMPLETED" : "PENDING" };
      state.ppRefunds.set(r.id, r);
      if (reqId) state.idem.set(`pp-${reqId}`, () => r);
      return send(res, 201, r), true;
    }
    if ((m = pp.match(/^\/v2\/payments\/refunds\/([\w-]+)$/))) {
      const r = state.ppRefunds.get(m[1]);
      return r ? send(res, 200, r) : ppErr(404, "RESOURCE_NOT_FOUND", "INVALID_RESOURCE_ID"), true;
    }
    if (pp === "/v1/notifications/verify-webhook-signature" && req.method === "POST") {
      const want = hmac(PP_SIGNING, `${b.transmission_id}|${b.transmission_time}|${b.webhook_id}|${JSON.stringify(b.webhook_event)}`);
      const ok = b.webhook_id === FAKE_PAY.ppWebhookId && typeof b.transmission_sig === "string" && b.transmission_sig === want;
      return send(res, 200, { verification_status: ok ? "SUCCESS" : "FAILURE" }), true;
    }
    return ppErr(404, "RESOURCE_NOT_FOUND", "Not found"), true;
  }

  // ── Razorpay API ──
  if (p.startsWith("/v1/") && (req.headers.authorization ?? "").startsWith("Basic ")) {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${FAKE_PAY.rzpKeyId}:${FAKE_PAY.rzpSecret}`).toString("base64")}`) return rzpErr(res, 401, "Authentication failed"), true;
    const b = raw ? JSON.parse(raw) : {};
    if (p === "/v1/orders" && req.method === "POST") {
      if (!Number.isInteger(b.amount) || b.amount < 100) return rzpErr(res, 400, "The amount must be at least INR 1.00"), true;
      const o = { id: rid("order_FAKE"), amount: b.amount, currency: b.currency ?? "INR", receipt: b.receipt, status: "created" };
      state.rzpOrders.set(o.id, o);
      return send(res, 200, o), true;
    }
    if ((m = p.match(/^\/v1\/orders\/([\w]+)\/payments$/))) return send(res, 200, { items: [...state.rzpPayments.values()].filter((x) => x.order_id === m[1]) }), true;
    if ((m = p.match(/^\/v1\/payments\/([\w]+)\/capture$/)) && req.method === "POST") {
      const pay = state.rzpPayments.get(m[1]);
      if (!pay) return rzpErr(res, 400, "The id provided does not exist"), true;
      if (pay.status !== "authorized") return rzpErr(res, 400, "This payment has already been captured"), true;
      if (b.amount !== pay.amount) return rzpErr(res, 400, "Capture amount must be equal to the amount authorized"), true;
      pay.status = "captured";
      return send(res, 200, pay), true;
    }
    if ((m = p.match(/^\/v1\/payments\/([\w]+)\/refund$/)) && req.method === "POST") {
      const pay = state.rzpPayments.get(m[1]);
      if (!pay || (pay.status !== "captured" && pay.status !== "refunded")) return rzpErr(res, 400, "The payment has not been captured"), true;
      const done = [...state.rzpRefunds.values()].filter((r) => r.payment_id === pay.id && r.status !== "failed").reduce((n, r) => n + r.amount, 0);
      if (b.amount > pay.amount - done) return rzpErr(res, 400, "The refund amount provided is greater than amount captured"), true;
      if (state.refundStatus === "fail") return rzpErr(res, 400, "Refund could not be processed (test)"), true;
      const key = `rzp-refund-${b.receipt}`;
      if (state.idem.has(key)) return send(res, 200, state.rzpRefunds.get(state.idem.get(key))), true;
      const r = { id: rid("rfnd_FAKE"), payment_id: pay.id, amount: b.amount, receipt: b.receipt, status: refundState() };
      state.rzpRefunds.set(r.id, r); state.idem.set(key, r.id);
      return send(res, 200, r), true;
    }
    if ((m = p.match(/^\/v1\/payments\/([\w]+)\/refunds\/([\w]+)$/))) {
      const r = state.rzpRefunds.get(m[2]);
      return r && r.payment_id === m[1] ? send(res, 200, r) : rzpErr(res, 400, "The id provided does not exist"), true;
    }
    if ((m = p.match(/^\/v1\/payments\/([\w]+)$/))) {
      const pay = state.rzpPayments.get(m[1]);
      return pay ? send(res, 200, pay) : rzpErr(res, 400, "The id provided does not exist"), true;
    }
    return rzpErr(res, 404, "The requested URL was not found on the server."), true;
  }

  // ── Stripe API ──
  if (p.startsWith("/v1/") && (req.headers.authorization ?? "").startsWith("Bearer sk_")) {
    if (req.headers.authorization !== `Bearer ${FAKE_PAY.stripeKey}`) return stripeErr(res, 401, "Invalid API Key provided"), true;
    const f = new URLSearchParams(raw);
    const idem = req.headers["idempotency-key"];
    if (idem && state.idem.has(`stripe-${idem}`)) return send(res, 200, state.idem.get(`stripe-${idem}`)()), true;
    if (p === "/v1/checkout/sessions" && req.method === "POST") {
      const id = rid("cs_test_FAKE");
      const s = {
        id, object: "checkout.session", url: `${publicBase}/stripe/pay/${id}`, status: "open", payment_status: "unpaid",
        amount_total: Number(f.get("line_items[0][price_data][unit_amount]")) * Number(f.get("line_items[0][quantity]") ?? 1),
        currency: f.get("line_items[0][price_data][currency]"), client_reference_id: f.get("client_reference_id"), payment_intent: null,
        success_url: f.get("success_url"), cancel_url: f.get("cancel_url"), line_name: f.get("line_items[0][price_data][product_data][name]"),
        customer_email: f.get("customer_email"), expires_at: Number(f.get("expires_at")),
      };
      state.sessions.set(id, s);
      if (idem) state.idem.set(`stripe-${idem}`, () => s);
      return send(res, 200, s), true;
    }
    if ((m = p.match(/^\/v1\/checkout\/sessions\/([\w]+)\/expire$/)) && req.method === "POST") {
      const s = state.sessions.get(m[1]);
      if (!s) return stripeErr(res, 404, "No such checkout.session"), true;
      if (s.status !== "open") return stripeErr(res, 400, "Only Checkout Sessions with a status of open can be expired."), true;
      s.status = "expired";
      return send(res, 200, s), true;
    }
    if ((m = p.match(/^\/v1\/checkout\/sessions\/([\w]+)$/))) {
      const s = state.sessions.get(m[1]);
      return s ? send(res, 200, s) : stripeErr(res, 404, "No such checkout.session"), true;
    }
    if (p === "/v1/refunds" && req.method === "POST") {
      const pi = f.get("payment_intent"), amount = Number(f.get("amount"));
      const s = [...state.sessions.values()].find((x) => x.payment_intent === pi);
      if (!s) return stripeErr(res, 400, "No such payment_intent"), true;
      const done = [...state.stripeRefunds.values()].filter((r) => r.payment_intent === pi && r.status !== "failed").reduce((n, r) => n + r.amount, 0);
      if (amount > s.amount_total - done) return stripeErr(res, 400, "Refund amount is greater than unrefunded amount on charge"), true;
      if (state.refundStatus === "fail") return stripeErr(res, 400, "Refund could not be processed (test)"), true;
      const r = { id: rid("re_FAKE"), object: "refund", payment_intent: pi, amount, status: state.refundStatus === "processed" ? "succeeded" : "pending" };
      state.stripeRefunds.set(r.id, r);
      if (idem) state.idem.set(`stripe-${idem}`, () => r);
      return send(res, 200, r), true;
    }
    if ((m = p.match(/^\/v1\/refunds\/([\w]+)$/))) {
      const r = state.stripeRefunds.get(m[1]);
      return r ? send(res, 200, r) : stripeErr(res, 404, "No such refund"), true;
    }
    return stripeErr(res, 404, "Unrecognized request URL"), true;
  }
  return false;
}

// The browser half of the Razorpay stand-in. Mirrors the parts PARMSUKH uses: new Razorpay(options), .on("payment.failed"),
// .open(), options.handler(reply) and options.modal.ondismiss().
const CHECKOUT_JS = `(() => {
  const base = new URL(document.currentScript.src).origin;
  function Razorpay(o) { this.o = o; this.failed = []; }
  Razorpay.prototype.on = function (ev, cb) { if (ev === "payment.failed") this.failed.push(cb); };
  Razorpay.prototype.open = function () {
    const o = this.o, self = this;
    const box = document.createElement("div");
    box.setAttribute("data-testid", "fake-razorpay");
    box.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;z-index:9999";
    const card = document.createElement("div");
    card.style.cssText = "background:#fff;padding:20px;border-radius:8px;min-width:280px;font-family:sans-serif";
    const title = document.createElement("p");
    title.textContent = "TEST Razorpay – " + o.currency + " " + (o.amount / 100).toFixed(2) + " – " + o.description;
    title.setAttribute("data-testid", "fake-rzp-amount");
    card.appendChild(title);
    const close = () => box.remove();
    const pay = async (outcome) => {
      const r = await fetch(base + "/__rzp/pay", { method: "POST", body: JSON.stringify({ order_id: o.order_id, key: o.key, outcome }) }).then((x) => x.json());
      close();
      if (r.error) self.failed.forEach((cb) => cb({ error: r.error }));
      else o.handler(r);
    };
    [["fake-rzp-pay", "Pay (test success)", () => pay("success")], ["fake-rzp-authorize", "Pay (authorised only)", () => pay("authorize")],
     ["fake-rzp-fail", "Fail payment", () => pay("fail")], ["fake-rzp-badsig", "Pay with forged reply", () => pay("badsig")],
     ["fake-rzp-close", "Close", () => { close(); o.modal && o.modal.ondismiss && o.modal.ondismiss(); }]].forEach(([id, label, fn]) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = label; b.setAttribute("data-testid", id);
      b.style.cssText = "display:block;margin:6px 0;padding:6px 10px";
      b.onclick = fn; card.appendChild(b);
    });
    box.appendChild(card); document.body.appendChild(box);
  };
  window.Razorpay = Razorpay;
})();`;

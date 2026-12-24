// Local stand-in for the Resend API used by the tests – no email ever leaves the machine.
// Mirrors the parts PARMSUKH relies on: POST /emails (Bearer auth, Idempotency-Key de-duplication, error bodies)
// and GET /domains (401 restricted_api_key for a sending-only key).
// Failure modes for tests: POST /__mode {"mode": "...", "times": n}
//   ok | fail500 | fail429 | reject403 | drop   (drop = accept the email but cut the connection before replying)
// Usage as a script: node tests/helpers/fake-resend.mjs <port> <outDir>   (one JSON file per accepted email)
// It also stands in for the SMS providers (16 Dec 2026): Twilio POST /2010-04-01/Accounts/<sid>/Messages.json and
// MSG91 POST /flow. And Razorpay/Stripe (17 Dec 2026): see fake-pay.mjs. Accepted texts are written as JSON files to <outDir>/../sms ({ provider, to, body | vars }).
// And a Web Push service (Addendum AD P3, 23 Dec 2026): POST /push/<id> is recorded to <outDir>/../push ({ id, headers, body
// base64 }) and answered 201, or with the status set by POST /__push {"status": 410, "times": n}.
export const FAKE_TWILIO = { sid: "ACtest0000000000000000000000000000", token: "twilio-test-token" };
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { handlePay } from "./fake-pay.mjs";

export const FAKE_KEY = "re_test_0123456789abcdef";

export function startFakeResend(port, onMail, onSms = () => {}, onPush = () => {}) {
  const push = { status: 201, times: 0 };
  const byKey = new Map();
  const state = { mode: "ok", times: 0, requests: 0 };
  const json = (res, status, body, headers = {}) => { res.writeHead(status, { "content-type": "application/json", ...headers }); res.end(JSON.stringify(body)); };
  const server = http.createServer((req, res) => {
    const chunks = [];
    req.on("data", (d) => chunks.push(d));
    req.on("end", () => {
      const bytes = Buffer.concat(chunks);
      const raw = bytes.toString("utf8");
      if (req.method === "POST" && req.url === "/__push") { Object.assign(push, JSON.parse(raw)); return json(res, 200, push); }
      if (req.method === "POST" && req.url.startsWith("/push/")) {
        const h = req.headers;
        onPush({ id: req.url.slice(6), headers: { authorization: h.authorization, "content-encoding": h["content-encoding"], "content-type": h["content-type"], ttl: h.ttl, urgency: h.urgency }, body: bytes.toString("base64") });
        const failing = push.times !== 0 && push.status !== 201;
        if (failing && push.times > 0) push.times--;
        res.writeHead(failing ? push.status : 201); return res.end();
      }
      if (req.method === "POST" && req.url === "/__mode") { Object.assign(state, JSON.parse(raw), { requests: 0 }); return json(res, 200, state); }
      if (handlePay(req, res, raw)) return; // Razorpay and Stripe stand-ins (tests/helpers/fake-pay.mjs)
      if (req.method === "GET" && req.url === "/__state") return json(res, 200, { ...state, accepted: byKey.size });
      if (req.method === "POST" && req.url === `/2010-04-01/Accounts/${FAKE_TWILIO.sid}/Messages.json`) {
        if (req.headers.authorization !== `Basic ${Buffer.from(`${FAKE_TWILIO.sid}:${FAKE_TWILIO.token}`).toString("base64")}`) return json(res, 401, { code: 20003, message: "Authenticate" });
        if (state.mode === "smsFail" && state.times !== 0) { if (state.times > 0) state.times--; return json(res, 400, { code: 21211, message: "The 'To' number is not a valid phone number." }); }
        const form = new URLSearchParams(raw);
        const sid = `SM${randomUUID().replace(/-/g, "")}`;
        onSms({ provider: "twilio", id: sid, to: form.get("To"), body: form.get("Body") });
        return json(res, 201, { sid, status: "queued" });
      }
      if (req.method === "POST" && req.url === "/flow") {
        const body = JSON.parse(raw || "{}");
        const id = randomUUID();
        for (const r of body.recipients ?? []) onSms({ provider: "msg91", id, to: `+${r.mobiles}`, template: body.template_id, vars: r });
        return json(res, 200, { type: "success", message: id });
      }
      if (req.headers.authorization !== `Bearer ${FAKE_KEY}`) return json(res, 401, { statusCode: 401, name: "validation_error", message: "API key is invalid" });
      if (req.method === "GET" && req.url === "/domains") return json(res, 401, { statusCode: 401, name: "restricted_api_key", message: "This API key is restricted to only send emails" });
      if (req.method !== "POST" || req.url !== "/emails") return json(res, 404, { name: "not_found" });
      state.requests++;
      const failing = state.mode !== "ok" && state.times !== 0;
      if (failing && state.times > 0) state.times--;
      if (failing && state.mode === "fail500") return json(res, 500, { statusCode: 500, name: "internal_server_error", message: "Unexpected error" });
      if (failing && state.mode === "fail429") return json(res, 429, { statusCode: 429, name: "rate_limit_exceeded", message: "Too many requests" }, { "retry-after": "1" });
      if (failing && state.mode === "reject403") return json(res, 403, { statusCode: 403, name: "validation_error", message: "The parmsukh.com domain is not verified." });
      const body = JSON.parse(raw);
      const key = req.headers["idempotency-key"];
      let id = key && byKey.get(key);
      let done;
      if (!id) {
        id = randomUUID();
        if (key) byKey.set(key, id);
        // A test's onMail may return a promise: the reply waits for it (lets a test change state before the sender goes on).
        done = onMail({ id, idempotencyKey: key, to: body.to, from: body.from, subject: body.subject, text: body.text, html: body.html, headers: body.headers ?? {} });
      }
      Promise.resolve(done).then(() => {
        if (failing && state.mode === "drop") return req.socket.destroy(); // accepted, but the reply is lost
        json(res, 200, { id });
      });
    });
  });
  // FAKE_RESEND_HOST=0.0.0.0 only for the staging sandbox container (reachable on its private Docker network only).
  return new Promise((resolve) => server.listen(port, process.env.FAKE_RESEND_HOST || "127.0.0.1", () => resolve(server)));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [port, dir] = [Number(process.argv[2] ?? 2632), process.argv[3] ?? "tmp-mail"];
  fs.mkdirSync(dir, { recursive: true });
  let n = 0;
  const smsDir = path.join(dir, "..", "sms"), pushDir = path.join(dir, "..", "push");
  fs.mkdirSync(smsDir, { recursive: true });
  fs.mkdirSync(pushDir, { recursive: true });
  await startFakeResend(port,
    (m) => fs.writeFileSync(path.join(dir, `${Date.now()}-${String(++n).padStart(4, "0")}.json`), JSON.stringify(m)),
    (s) => fs.writeFileSync(path.join(smsDir, `${Date.now()}-${String(++n).padStart(4, "0")}.json`), JSON.stringify(s)),
    (p) => fs.writeFileSync(path.join(pushDir, `${Date.now()}-${String(++n).padStart(4, "0")}.json`), JSON.stringify(p)));
  console.log(`fake Resend API listening on ${port}, writing to ${dir}`);
}

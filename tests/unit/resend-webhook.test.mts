import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
// CMS Phase 0 verification (16 Dec 2026): Resend delivery events update the email log only when correctly signed,
// later states win, and no address is kept.
const W = await import("../../src/lib/resend-webhook.ts");

const key = Buffer.from("test-signing-key-not-real-0123456789");
const secret = "whsec_" + key.toString("base64");
const sign = (id: string, ts: string, body: string) => "v1," + createHmac("sha256", key).update(`${id}.${ts}.${body}`).digest("base64");

test("only correctly signed, recent webhooks are accepted", () => {
  const body = JSON.stringify({ type: "email.delivered", data: { email_id: "abc" } });
  const now = 1_800_000_000, ts = String(now);
  const h = { id: "msg_1", timestamp: ts, signature: sign("msg_1", ts, body) };
  assert.equal(W.verifyResendSignature(secret, h, body, now), true);
  assert.equal(W.verifyResendSignature(secret, { ...h, signature: `v1,bogus ${h.signature}` }, body, now), true, "any listed signature may match");
  assert.equal(W.verifyResendSignature(secret, h, body + " ", now), false, "body changed");
  assert.equal(W.verifyResendSignature(secret, h, body, now + 301), false, "too old");
  assert.equal(W.verifyResendSignature("whsec_" + Buffer.from("other").toString("base64"), h, body, now), false, "wrong secret");
  assert.equal(W.verifyResendSignature("", h, body, now), false, "off without a secret");
  assert.equal(W.verifyResendSignature(secret, { ...h, signature: null }, body, now), false);
});

test("later delivery states win and opens or clicks change nothing", () => {
  assert.equal(W.nextStatus("SENT", "email.delivered"), "DELIVERED");
  assert.equal(W.nextStatus("DELIVERED", "email.sent"), null, "an out-of-order 'sent' does not undo 'delivered'");
  assert.equal(W.nextStatus("SENT", "email.bounced"), "BOUNCED");
  assert.equal(W.nextStatus("DELIVERED", "email.complained"), "COMPLAINED");
  assert.equal(W.nextStatus("SENT", "email.opened"), null);
});

test("events keep the type, id and a reason with addresses removed", () => {
  const ev = W.parseResendEvent(JSON.stringify({
    type: "email.bounced", created_at: "2026-12-16T10:00:00.000Z",
    data: { email_id: "re_1", to: ["patient@example.com"], subject: "Your code", bounce: { message: "Mailbox patient@example.com does not exist" } },
  }));
  assert.ok(ev);
  assert.equal(ev.type, "email.bounced");
  assert.equal(ev.emailId, "re_1");
  assert.equal(ev.reason, "Mailbox [address] does not exist");
  assert.ok(!JSON.stringify(ev).includes("patient@"), "no address or subject kept");
  assert.equal(W.parseResendEvent("not json"), null);
  assert.equal(W.parseResendEvent(JSON.stringify({ type: "email.sent" })), null);
  assert.equal(W.redactAddresses("invalid to: a.b+c@x.org, <d@e.in>"), "invalid to: [address], <[address]>");
});

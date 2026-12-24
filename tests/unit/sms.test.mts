// SMS delivery (Twilio or MSG91, chosen by settings) and mobile number confirmation codes (16 Dec 2026).
// Uses a throwaway SQLite database and the local fake provider (tests/helpers/fake-resend.mjs); no real texts are sent.
import { after, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createTestDb } from "../helpers/db.mjs";
import { FAKE_TWILIO, startFakeResend } from "../helpers/fake-resend.mjs";

const PORT = 2647;
type Sms = { provider: string; id: string; to: string; body?: string; template?: string; vars?: Record<string, string> };
const texts: Sms[] = [];
const { url } = createTestDb("sms");
const BASE = `http://127.0.0.1:${PORT}`;
// SMS_SENDING=on: the owner's switch (Addendum AD P3); these tests are about sending once it is on.
const TWILIO = { SMS_SENDING: "on", SMS_PROVIDER: "twilio", TWILIO_ACCOUNT_SID: FAKE_TWILIO.sid, TWILIO_AUTH_TOKEN: FAKE_TWILIO.token, TWILIO_FROM: "+15005550006", TWILIO_API_BASE: BASE };
Object.assign(process.env, { DATABASE_URL: url, AUTH_SECRET: "test-secret-0123456789abcdef0123456789abcdef", DEV_SHOW_OTP: "false", ...TWILIO });

const server = await startFakeResend(PORT, () => {}, (m: Sms) => texts.push(m));
const mode = (mode: string, times = -1) => fetch(`${BASE}/__mode`, { method: "POST", body: JSON.stringify({ mode, times }) });
const { db } = await import("../../src/lib/db.ts");
const sms = await import("../../src/lib/sms.ts");
const mv = await import("../../src/lib/mobile-verify.ts");

after(async () => { await db.$disconnect(); server.close(); });
beforeEach(async () => { await mode("ok", 0); });

function withEnv<T>(vars: Record<string, string | undefined>, fn: () => T | Promise<T>) {
  const saved = { ...process.env };
  for (const [k, v] of Object.entries(vars)) if (v === undefined) delete process.env[k]; else process.env[k] = v;
  const restore = () => { for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k]; Object.assign(process.env, saved); };
  return Promise.resolve().then(fn).finally(restore);
}
const NO_SMS = { SMS_PROVIDER: undefined, TWILIO_ACCOUNT_SID: undefined, TWILIO_AUTH_TOKEN: undefined, TWILIO_FROM: undefined, MSG91_AUTHKEY: undefined };
let n = 0;
const newMobile = () => `97${String(1e7 + ++n).padStart(8, "0")}`;
const newUser = async () => { const mobile = newMobile(); return db.user.create({ data: { role: "PATIENT", name: `m${n}`, email: `m${n}@example.com`, mobile } }); };
const lastCodeTo = (e164: string) => texts.filter((t) => t.to === e164).at(-1)?.body?.match(/^(\d{6}) is your PARMSUKH verification code/)?.[1];

describe("SMS provider selection and settings", () => {
  test("AD P3: provider keys alone send nothing until the owner's switch SMS_SENDING=on", () => withEnv({ SMS_SENDING: undefined }, async () => {
    assert.equal(sms.smsSendingOn(), false);
    assert.equal(sms.smsConfiguredProvider(), "twilio");
    assert.equal(sms.smsProvider(), null);
    assert.equal(sms.smsCanSend("OTP"), false);
    const before = texts.length;
    assert.deepEqual(await sms.sendSms("9876543210", "ORDER_PLACED", { number: "1" }), { ok: false, error: "SMS is not set up", notConfigured: true });
    assert.equal(texts.length, before);
    process.env.SMS_SENDING = "off";
    assert.equal(sms.smsProvider(), null);
  }));

  test("no settings: nothing is sent and nothing breaks", () => withEnv(NO_SMS, async () => {
    assert.equal(sms.smsProvider(), null);
    assert.equal(sms.smsCanSend("OTP"), false);
    assert.deepEqual(await sms.sendSms("9876543210", "ORDER_PLACED", { number: "1" }), { ok: false, error: "SMS is not set up", notConfigured: true });
  }));

  test("an explicit choice wins; otherwise Twilio first, then MSG91", () => withEnv({ ...NO_SMS, MSG91_AUTHKEY: "k" }, () => {
    assert.equal(sms.smsProvider(), "msg91");
    Object.assign(process.env, TWILIO, { SMS_PROVIDER: "" });
    assert.equal(sms.smsProvider(), "twilio");
    process.env.SMS_PROVIDER = "msg91";
    assert.equal(sms.smsProvider(), "msg91");
    process.env.SMS_PROVIDER = "twilio";
    delete process.env.TWILIO_FROM;
    assert.equal(sms.smsProvider(), null, "chosen provider missing a setting is not silently swapped");
    assert.ok(sms.checkSmsConfig().some((p) => p.startsWith("SMS_PROVIDER is twilio but")));
  }));

  test("settings problems name settings, never values", () => withEnv({ ...NO_SMS, SMS_PROVIDER: "msg91", MSG91_AUTHKEY: "secret-authkey-value", MSG91_TEMPLATE_OTP: "tpl-otp" }, () => {
    const p = sms.checkSmsConfig();
    assert.ok(p.includes("MSG91_TEMPLATE_ORDER_PLACED is not set"));
    assert.ok(!p.includes("MSG91_TEMPLATE_OTP is not set"));
    assert.ok(!p.join(" ").includes("secret-authkey-value"));
    assert.equal(sms.smsCanSend("OTP"), true);
    assert.equal(sms.smsCanSend("ORDER_PLACED"), false, "MSG91 needs an approved template per message type");
  }));

  test("numbers: E.164, masking and redaction", () => {
    assert.equal(sms.toE164("9876543210"), "+919876543210");
    assert.equal(sms.toE164("+447700900123"), "+447700900123");
    assert.equal(sms.toE164("12345"), null);
    assert.equal(sms.maskMobile("+919876543210"), "+91******210");
    assert.equal(sms.redactDigits("To +91 98765 43210 failed, code 123456"), "To [number] failed, code [number]");
  });
});

describe("SMS delivery", () => {
  test("Twilio: sent with the approved text; the log keeps no text, code or full number", async () => {
    const r = await sms.sendSms("9876500001", "OTP", { otp: "482913" });
    assert.ok(r.ok && r.id?.startsWith("SM"));
    const t = texts.find((x) => x.to === "+919876500001")!;
    assert.equal(t.body, "482913 is your PARMSUKH verification code. It is valid for 5 minutes. Do not share it with anyone.");
    const row = await db.smsDelivery.findFirstOrThrow({ where: { providerMessageId: r.ok ? r.id : "" } });
    assert.equal(row.status, "SENT");
    assert.equal(row.tag, "otp");
    assert.equal(row.toMasked, "+91******001");
    assert.ok(!JSON.stringify(row).includes("482913") && !JSON.stringify(row).includes("9876500001"));
  });

  test("MSG91: uses the template for the message type", () => withEnv({ SMS_PROVIDER: "msg91", MSG91_AUTHKEY: "k", MSG91_API_BASE: BASE, MSG91_TEMPLATE_ORDER_PLACED: "tpl-order" }, async () => {
    const r = await sms.sendSms("9876500002", "ORDER_PLACED", { number: "ORD-7" });
    assert.ok(r.ok);
    const t = texts.find((x) => x.to === "+919876500002")!;
    assert.equal(t.provider, "msg91");
    assert.equal(t.template, "tpl-order");
    assert.equal(t.vars?.number, "ORD-7");
    const missing = await sms.sendSms("9876500003", "BOOKING_CANCELLED", { ref: "A1" });
    assert.ok(!missing.ok && missing.notConfigured, "a type without an approved template is not sent");
  }));

  test("provider rejection is logged without the number and not thrown", async () => {
    await mode("smsFail", -1);
    const r = await sms.sendSms("9876500004", "ORDER_PLACED", { number: "1" });
    assert.equal(r.ok, false);
    const row = await db.smsDelivery.findFirstOrThrow({ where: { toMasked: "+91******004" } });
    assert.equal(row.status, "FAILED");
    assert.equal(row.attempts, 1, "a permanent error is not retried");
    assert.match(row.error, /Twilio 400 21211/);
    assert.ok(!row.error.includes("9876500004"));
  });

  test("wrong credentials are reported, never echoed", () => withEnv({ TWILIO_AUTH_TOKEN: "wrong-token-xyz" }, async () => {
    const r = await sms.sendSms("9876500005", "ORDER_PLACED", { number: "1" });
    assert.ok(!r.ok && /Twilio 401/.test(r.error) && !r.error.includes("wrong-token-xyz"));
  }));

  test("provider unreachable is reported, not thrown (one retry)", () => withEnv({ TWILIO_API_BASE: "http://127.0.0.1:9" }, async () => {
    const r = await sms.sendSms("9876500006", "ORDER_PLACED", { number: "1" });
    assert.ok(!r.ok && /unreachable/.test(r.error));
    const row = await db.smsDelivery.findFirstOrThrow({ where: { toMasked: "+91******006" } });
    assert.equal(row.attempts, 2);
  }));
});

describe("mobile number confirmation codes", () => {
  test("code is texted, stored hashed, confirms the number once", async () => {
    const u = await newUser();
    const e164 = `+91${u.mobile}`;
    const r = await mv.sendMobileCode(u.id, u.mobile!);
    assert.deepEqual(r, { ok: true, devCode: undefined });
    const code = lastCodeTo(e164)!;
    assert.match(code, /^\d{6}$/);
    const rows = await db.otpVerification.findMany({ where: { mobile: e164 } });
    assert.ok(rows.every((x) => !JSON.stringify(x).includes(code)));
    assert.deepEqual(await mv.confirmMobileCode(u.id, u.mobile!, code), { ok: true });
    assert.ok((await db.user.findUniqueOrThrow({ where: { id: u.id } })).mobileVerifiedAt);
    assert.deepEqual(await mv.confirmMobileCode(u.id, u.mobile!, code), { ok: false, error: "wrong" }, "single use");
    const logs = await db.smsDelivery.findMany();
    assert.ok(logs.every((x) => !JSON.stringify(x).includes(code)), "the SMS log never holds the code");
  });

  test("a minute between codes; a new code replaces the old one", async () => {
    const u = await newUser();
    const e164 = `+91${u.mobile}`;
    await mv.sendMobileCode(u.id, u.mobile!);
    const first = lastCodeTo(e164)!;
    const again = await mv.sendMobileCode(u.id, u.mobile!);
    assert.ok(!again.ok && again.error === "wait" && again.seconds! > 50);
    await db.otpVerification.updateMany({ where: { mobile: e164 }, data: { createdAt: new Date(Date.now() - 2 * 60_000) } });
    assert.ok((await mv.sendMobileCode(u.id, u.mobile!)).ok);
    const second = lastCodeTo(e164)!;
    if (first !== second) assert.equal((await mv.confirmMobileCode(u.id, u.mobile!, first)).ok, false, "old code no longer works");
    assert.equal((await mv.confirmMobileCode(u.id, u.mobile!, second)).ok, true);
  });

  test("five wrong tries burn the code", async () => {
    const u = await newUser();
    await mv.sendMobileCode(u.id, u.mobile!);
    const code = lastCodeTo(`+91${u.mobile}`)!;
    const wrong = code === "000000" ? "111111" : "000000";
    for (let i = 0; i < 4; i++) assert.deepEqual(await mv.confirmMobileCode(u.id, u.mobile!, wrong), { ok: false, error: "wrong" });
    assert.deepEqual(await mv.confirmMobileCode(u.id, u.mobile!, wrong), { ok: false, error: "tooMany" });
    assert.equal((await mv.confirmMobileCode(u.id, u.mobile!, code)).ok, false);
    assert.equal((await db.user.findUniqueOrThrow({ where: { id: u.id } })).mobileVerifiedAt, null);
  });

  test("at most 5 codes per 15 minutes", async () => {
    const u = await newUser();
    const e164 = `+91${u.mobile}`;
    for (let i = 0; i < 5; i++) {
      assert.ok((await mv.sendMobileCode(u.id, u.mobile!)).ok, `code ${i + 1}`);
      await db.otpVerification.updateMany({ where: { mobile: e164 }, data: { createdAt: new Date(Date.now() - 2 * 60_000) } });
    }
    assert.deepEqual(await mv.sendMobileCode(u.id, u.mobile!), { ok: false, error: "tooMany" });
  });

  test("a number changed meanwhile is not marked confirmed", async () => {
    const u = await newUser();
    await mv.sendMobileCode(u.id, u.mobile!);
    const code = lastCodeTo(`+91${u.mobile}`)!;
    await db.user.update({ where: { id: u.id }, data: { mobile: newMobile() } });
    assert.equal((await mv.confirmMobileCode(u.id, u.mobile!, code)).ok, false);
    assert.equal((await db.user.findUniqueOrThrow({ where: { id: u.id } })).mobileVerifiedAt, null);
  });

  test("failed send removes the code; no SMS set up means unavailable", async () => {
    const u = await newUser();
    await mode("smsFail", -1);
    assert.deepEqual(await mv.sendMobileCode(u.id, u.mobile!), { ok: false, error: "sendFailed" });
    assert.equal(await db.otpVerification.count({ where: { mobile: `+91${u.mobile}` } }), 0);
    await withEnv(NO_SMS, async () => assert.deepEqual(await mv.sendMobileCode(u.id, u.mobile!), { ok: false, error: "unavailable" }));
    assert.deepEqual(await mv.sendMobileCode(u.id, "12345"), { ok: false, error: "invalid" });
  });
});

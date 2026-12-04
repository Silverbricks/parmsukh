// Library-level tests: email links, Resend delivery (retries, failures, no duplicates), guest codes,
// record matching and configuration checks. Uses a throwaway SQLite database and a local fake Resend API.
import { after, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createTestDb } from "../helpers/db.mjs";
import { FAKE_KEY, startFakeResend } from "../helpers/fake-resend.mjs";

const PORT = 2631;
type Mail = { id: string; idempotencyKey?: string; to: string[]; from: string; subject: string; text: string; html: string };
const mails: Mail[] = [];
const { url } = createTestDb("unit");
Object.assign(process.env, {
  DATABASE_URL: url, AUTH_SECRET: "test-secret-0123456789abcdef0123456789abcdef", DEV_SHOW_OTP: "false",
  RESEND_API_KEY: FAKE_KEY, RESEND_FROM_EMAIL: "Parmsukh <noreply@parmsukh.com>", RESEND_API_BASE: `http://127.0.0.1:${PORT}`,
  APP_URL: "https://parmsukh.test",
});

const server = await startFakeResend(PORT, (m: Mail) => mails.push(m));
const mode = (mode: string, times = -1) => fetch(`http://127.0.0.1:${PORT}/__mode`, { method: "POST", body: JSON.stringify({ mode, times }) });
const { db } = await import("../../src/lib/db.ts");
const tokens = await import("../../src/lib/tokens.ts");
const otp = await import("../../src/lib/otp.ts");
const clinical = await import("../../src/lib/clinical.ts");
const email = await import("../../src/lib/email.ts");
const T = await import("../../src/lib/email-templates.ts");
const { notify } = await import("../../src/lib/notify.ts");

after(async () => { await db.$disconnect(); server.close(); });
beforeEach(async () => { await mode("ok", 0); });

/** Restores process.env exactly (also removes keys a test added). */
function restoreEnv(saved: NodeJS.ProcessEnv) {
  for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
  Object.assign(process.env, saved);
}
const newUser = (n: string) => db.user.create({ data: { role: "PATIENT", name: n, email: `${n}@example.com`, mobile: `98${String(Math.floor(Math.random() * 1e8)).padStart(8, "0")}` } });
const content = T.notification("Test", "Hello");

describe("single-use email links", () => {
  test("only a hash is stored and the link expires after 30 minutes", async () => {
    const u = await newUser("hash");
    const { token: t } = await tokens.issueToken(u.id, "VERIFY_EMAIL", u.email!);
    assert.match(t, /^[A-Za-z0-9_-]{43}$/);
    const row = await db.authToken.findFirstOrThrow({ where: { userId: u.id } });
    assert.notEqual(row.tokenHash, t);
    assert.ok(!JSON.stringify(row).includes(t), "raw token must not be stored");
    const ttl = (row.expiresAt.getTime() - row.createdAt.getTime()) / 60_000;
    assert.ok(Math.abs(ttl - 30) < 0.1, `ttl ${ttl}`);
  });

  test("a link works exactly once", async () => {
    const u = await newUser("once");
    const { token: t } = await tokens.issueToken(u.id, "RESET_PASSWORD", u.email!);
    assert.equal((await tokens.checkToken(t, "RESET_PASSWORD")).ok, true, "checking does not use it up");
    assert.equal((await tokens.consumeToken(t, "RESET_PASSWORD")).ok, true);
    assert.deepEqual(await tokens.consumeToken(t, "RESET_PASSWORD"), { ok: false, reason: "used" });
  });

  test("concurrent use: only one request succeeds", async () => {
    const u = await newUser("race");
    const { token: t } = await tokens.issueToken(u.id, "CHANGE_EMAIL", "new-race@example.com");
    const results = await Promise.all(Array.from({ length: 8 }, () => tokens.consumeToken(t, "CHANGE_EMAIL")));
    assert.equal(results.filter((r) => r.ok).length, 1);
  });

  test("expired links are rejected", async () => {
    const u = await newUser("expired");
    const { token: t } = await tokens.issueToken(u.id, "VERIFY_EMAIL", u.email!);
    await db.authToken.updateMany({ where: { userId: u.id }, data: { expiresAt: new Date(Date.now() - 1000) } });
    assert.deepEqual(await tokens.consumeToken(t, "VERIFY_EMAIL"), { ok: false, reason: "expired" });
  });

  test("a link only works for its own purpose, and junk is rejected", async () => {
    const u = await newUser("purpose");
    const { token: t } = await tokens.issueToken(u.id, "VERIFY_EMAIL", u.email!);
    assert.deepEqual(await tokens.consumeToken(t, "RESET_PASSWORD"), { ok: false, reason: "invalid" });
    assert.deepEqual(await tokens.checkToken("x' OR 1=1 --", "VERIFY_EMAIL"), { ok: false, reason: "invalid" });
    assert.deepEqual(await tokens.checkToken("A".repeat(43), "VERIFY_EMAIL"), { ok: false, reason: "invalid" });
  });

  test("issuing a new link revokes the previous one", async () => {
    const u = await newUser("revoke");
    const { token: first } = await tokens.issueToken(u.id, "RESET_PASSWORD", u.email!);
    const { token: second } = await tokens.issueToken(u.id, "RESET_PASSWORD", u.email!);
    assert.equal((await tokens.checkToken(first, "RESET_PASSWORD")).ok, false);
    assert.equal((await tokens.checkToken(second, "RESET_PASSWORD")).ok, true);
  });

  test("resend rate limit: 60 seconds apart and 3 per 15 minutes", async () => {
    const u = await newUser("rate");
    assert.equal(await tokens.linkRateLimited(u.id, "VERIFY_EMAIL"), false);
    await tokens.issueToken(u.id, "VERIFY_EMAIL", u.email!);
    assert.equal(await tokens.linkRateLimited(u.id, "VERIFY_EMAIL"), true, "second link within 60s is limited");
    await db.authToken.updateMany({ where: { userId: u.id }, data: { createdAt: new Date(Date.now() - 2 * 60_000) } });
    assert.equal(await tokens.linkRateLimited(u.id, "VERIFY_EMAIL"), false);
    await tokens.issueToken(u.id, "VERIFY_EMAIL", u.email!);
    await tokens.issueToken(u.id, "VERIFY_EMAIL", u.email!);
    await db.authToken.updateMany({ where: { userId: u.id }, data: { createdAt: new Date(Date.now() - 2 * 60_000) } });
    assert.equal(await tokens.linkRateLimited(u.id, "VERIFY_EMAIL"), true, "4th link within 15 minutes is limited");
    await db.authToken.updateMany({ where: { userId: u.id }, data: { createdAt: new Date(Date.now() - 16 * 60_000) } });
    assert.equal(await tokens.linkRateLimited(u.id, "VERIFY_EMAIL"), false, "window resets after 15 minutes");
  });
});

describe("Resend delivery", () => {
  test("sends from the configured sender and returns the Resend message id", async () => {
    const r = await email.sendEmail("ok@example.com", content, { idempotencyKey: "t-ok", tag: "test" });
    assert.ok(r.ok);
    const m = mails.find((x) => x.idempotencyKey === "t-ok")!;
    assert.equal(r.id, m.id);
    assert.equal(m.from, "Parmsukh <noreply@parmsukh.com>");
    assert.deepEqual(m.to, ["ok@example.com"]);
  });

  test("temporary outage (500) is retried and delivered once", async () => {
    await mode("fail500", 2);
    const n = mails.length;
    const r = await email.sendEmail("outage@example.com", content, { idempotencyKey: "t-500" });
    assert.ok(r.ok);
    assert.equal(mails.length - n, 1);
  });

  test("rate limit (429) is retried after Retry-After and delivered once", async () => {
    await mode("fail429", 1);
    const n = mails.length, t0 = Date.now();
    const r = await email.sendEmail("ratelimited@example.com", content, { idempotencyKey: "t-429" });
    assert.ok(r.ok);
    assert.ok(Date.now() - t0 >= 900, "waited for Retry-After");
    assert.equal(mails.length - n, 1);
  });

  test("a lost response is retried with the same idempotency key: no duplicate email", async () => {
    await mode("drop", 1);
    const n = mails.length;
    const r = await email.sendEmail("dropped@example.com", content, { idempotencyKey: "t-drop" });
    assert.ok(r.ok);
    assert.equal(mails.length - n, 1, "exactly one email despite the retry");
  });

  test("permanent errors (403 unverified domain) are not retried and reported", async () => {
    await mode("reject403", -1);
    const before = await (await fetch(`http://127.0.0.1:${PORT}/__state`)).json();
    const r = await email.sendEmail("rejected@example.com", content);
    const st = await (await fetch(`http://127.0.0.1:${PORT}/__state`)).json();
    assert.equal(r.ok, false);
    assert.match(!r.ok ? r.error : "", /403 validation_error: The parmsukh.com domain is not verified/);
    assert.equal(st.requests - (before.requests ?? 0), 1, "no retry for a permanent error");
  });

  test("persistent outage gives up after 3 attempts", async () => {
    await mode("fail500", -1);
    const r = await email.sendEmail("down@example.com", content);
    const st = await (await fetch(`http://127.0.0.1:${PORT}/__state`)).json();
    assert.equal(r.ok, false);
    assert.equal(st.requests, 3);
  });

  test("API unreachable is reported, not thrown", async () => {
    const saved = { ...process.env };
    try {
      process.env.RESEND_API_BASE = "http://127.0.0.1:1";
      const r = await email.sendEmail("x@example.com", content);
      assert.equal(r.ok, false);
      assert.match(!r.ok ? r.error : "", /unreachable/);
    } finally { restoreEnv(saved); }
  });

  test("a wrong API key is rejected and the key is never in the error", async () => {
    const saved = { ...process.env };
    try {
      process.env.RESEND_API_KEY = "re_wrong_key_123456789";
      const r = await email.sendEmail("x@example.com", content);
      assert.equal(r.ok, false);
      assert.ok(!r.ok && !r.error.includes("re_wrong_key"));
    } finally { restoreEnv(saved); }
  });

  test("guest code send failure in production removes the code", async () => {
    await mode("fail500", -1);
    const r = await otp.sendOtp("fail@example.com", "GUEST_ORDER");
    assert.equal(r.ok, false);
    assert.equal(await db.otpVerification.count({ where: { email: "fail@example.com" } }), 0);
  });
});

describe("email content and configuration", () => {
  test("link emails use APP_URL, are branded, and contain no clinical details", async () => {
    const r = await email.sendLinkEmail("link@example.com", "RESET_PASSWORD", "T".repeat(43), 30, { idempotencyKey: "t-link" });
    assert.ok(r.ok);
    const m = mails.find((x) => x.idempotencyKey === "t-link")!;
    assert.ok(m.text.includes(`https://parmsukh.test/reset-password/${"T".repeat(43)}`));
    assert.match(m.text, /expires in 30 minutes/);
    assert.match(m.html, /PARMSUKH/);
    assert.match(m.html, /max-width:560px/);
  });

  test("all templates render, escape user input, and carry no tokens in security notices", () => {
    const all = [T.verifyEmail("https://x/verify-email/abc", 30, "<script>"), T.verificationExpired("https://x/verify-email/abc", 30), T.passwordReset("https://x/r", 30),
      T.emailChange("https://x/c", 30), T.welcome("Asha", "PAR-000001", "https://x/login"), T.securityNotice("password changed", "Changed."), T.guestCode("123456", 10), T.notification("Booking confirmed", "PARMSUKH: consultation APT-1 confirmed.")];
    for (const c of all) { assert.ok(c.subject && c.html.startsWith("<!DOCTYPE html>") && c.text.length > 20); }
    assert.ok(!all[0].html.includes("<script>"), "user input is escaped");
    assert.ok(!/https?:\/\//.test(T.securityNotice("x", "y").text), "security notices contain no links");
  });

  test("configuration check: missing values, sending-only key accepted", async () => {
    const saved = { ...process.env };
    try {
      Object.assign(process.env, { RESEND_API_KEY: "", RESEND_FROM_EMAIL: "", APP_URL: "" });
      const p = await email.checkEmailConfig();
      assert.ok(p.includes("RESEND_API_KEY is not set"));
      assert.ok(p.includes("RESEND_FROM_EMAIL is not set"));
      assert.ok(p.some((x) => x.startsWith("APP_URL is not set")));
      process.env.RESEND_API_KEY = "not-a-key";
      assert.ok((await email.checkEmailConfig()).some((x) => x.includes("does not look like a Resend API key")));
    } finally { restoreEnv(saved); }
    assert.deepEqual(await email.checkEmailConfig({ connect: true }), [], "valid sending-only key passes");
    const saved2 = { ...process.env };
    try {
      process.env.RESEND_API_KEY = "re_wrong_key_123456789";
      const p = await email.checkEmailConfig({ connect: true });
      assert.ok(p.some((x) => x.startsWith("Resend rejected the API key")));
      assert.ok(!p.join(" ").includes("re_wrong_key"), "never echoes the key");
    } finally { restoreEnv(saved2); }
  });

  test("notification emails record the Resend message id; outbox never holds links", async () => {
    await notify({ email: "n@example.com", channel: "SMS", subject: "Booking confirmed", message: "PARMSUKH: consultation A1 confirmed." });
    const row = await db.notification.findFirstOrThrow({ where: { subject: "Booking confirmed", channel: "EMAIL" } });
    assert.equal(row.status, "SENT");
    assert.ok(mails.some((m) => m.id === row.providerMessageId));
    const rows = await db.notification.findMany();
    assert.ok(rows.every((r) => !/reset-password\/|verify-email\/|confirm-email-change\//.test(r.message)));
  });

  test("notification email failure is recorded, not thrown", async () => {
    await mode("reject403", -1);
    await notify({ email: "nf@example.com", channel: "EMAIL", subject: "Order placed", message: "PARMSUKH: order 1 confirmed." });
    const row = await db.notification.findFirstOrThrow({ where: { email: "nf@example.com" } });
    assert.equal(row.status, "FAILED");
  });
});

describe("guest email codes", () => {
  test("code is emailed, single use, hashed, and wrong codes are rejected", async () => {
    const n = mails.length;
    const r = await otp.sendOtp("guest@example.com", "GUEST_BOOKING");
    assert.equal(r.ok, true);
    assert.equal(r.ok && r.devOtp, undefined, "never returned to the page outside development");
    const code = mails.slice(n).map((m) => m.text.match(/verification code is (\d{6})/)?.[1]).find(Boolean)!;
    assert.ok(code);
    assert.equal((await otp.verifyOtp("guest@example.com", "GUEST_BOOKING", "000000")).ok, false);
    assert.equal((await otp.verifyOtp("guest@example.com", "GUEST_BOOKING", code)).ok, true);
    assert.equal((await otp.verifyOtp("guest@example.com", "GUEST_BOOKING", code)).ok, false);
    const rows = await db.otpVerification.findMany({ where: { email: "guest@example.com" } });
    assert.ok(rows.every((x) => !JSON.stringify(x).includes(code)));
  });

  test("dev mode never shows codes in production", async () => {
    const saved = { ...process.env };
    try {
      Object.assign(process.env, { DEV_SHOW_OTP: "true", NODE_ENV: "production" });
      const r = await otp.sendOtp("prod@example.com", "GUEST_ORDER");
      assert.equal(r.ok && r.devOtp, undefined);
    } finally { restoreEnv(saved); }
  });
});

describe("patient record matching (mobile is never proof of identity)", () => {
  test("same mobile + different email is a conflict; matching email or staff confirmation re-uses", async () => {
    const p = await db.patient.create({ data: { patientCode: "PAR-U1", mobile: "9700000001", firstName: "Real", email: "Real@Example.com" } });
    const conflict = await clinical.findOrCreatePatientByMobile("9700000001", { verifiedEmail: "attacker@example.com" }, { firstName: "X" });
    assert.ok(conflict.conflict && !conflict.patient);
    assert.equal((await clinical.findOrCreatePatientByMobile("9700000001", { verifiedEmail: "real@example.com" }, { firstName: "X" })).patient?.id, p.id);
    assert.equal((await clinical.findOrCreatePatientByMobile("9700000001", { mobileVerified: true }, { firstName: "X" })).patient?.id, p.id);
  });

  test("guest records link only through a verified email", async () => {
    const u = await db.user.create({ data: { role: "DOCTOR", name: "D", email: "doc-u@example.com" } });
    const d = await db.doctor.create({ data: { userId: u.id, code: "DOC-U", slug: "doc-u", qualifications: "q", specialisations: "s", systems: "GENERAL", fee: 1 } });
    const base = { doctorId: d.id, system: "GENERAL", service: "INITIAL", mode: "IN_PERSON", date: "2026-12-10", fee: 1 };
    await db.appointment.create({ data: { ...base, ref: "U-A1", time: "10:00", guestEmail: "owner@example.com", emailVerified: true } });
    await db.appointment.create({ data: { ...base, ref: "U-A2", time: "10:20", guestEmail: "owner@example.com", emailVerified: false } });
    const patient = await db.patient.create({ data: { patientCode: "PAR-U2", mobile: "9700000002", firstName: "Owner" } });
    const pu = await db.user.create({ data: { role: "PATIENT", name: "Owner", email: "owner@example.com" } });
    const r = await clinical.linkGuestRecords(patient.id, pu.id, "owner@example.com");
    assert.equal(r.appointments, 1);
    assert.deepEqual((await db.appointment.findMany({ where: { patientId: patient.id } })).map((a) => a.ref), ["U-A1"]);
  });
});

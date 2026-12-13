// Release readiness 13 Dec 2026: authenticator-app sign-in for staff (RFC 6238), recovery codes, and the rules that
// keep the second step mandatory for every staff role.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const totp = await import("../../src/lib/totp.ts");

// RFC 6238 appendix B test secret ("12345678901234567890" as ASCII), SHA-1, last 6 of the 8-digit reference values.
const RFC_SECRET = totp.base32Encode(Buffer.from("12345678901234567890"));

test("base32 round trip and the RFC 6238 secret encoding", () => {
  assert.equal(RFC_SECRET, "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ");
  const b = Buffer.from([0, 1, 2, 250, 255, 7, 99]);
  assert.deepEqual(totp.base32Decode(totp.base32Encode(b)), b);
  assert.throws(() => totp.base32Decode("not*base32"));
});

test("codes match the RFC 6238 reference values", () => {
  for (const [t, code] of [[59, "287082"], [1111111109, "081804"], [1111111111, "050471"], [1234567890, "005924"], [2000000000, "279037"]] as const) {
    assert.equal(totp.totpCode(RFC_SECRET, totp.stepAt(t * 1000)), code, `T=${t}`);
  }
});

test("a code is accepted within one step either side, once, and never older than the last used step", () => {
  const secret = totp.newTotpSecret();
  assert.match(secret, /^[A-Z2-7]{32}$/);
  const now = Date.UTC(2026, 11, 13, 10, 0, 15);
  const step = totp.stepAt(now);
  const code = totp.totpCode(secret, step);
  assert.equal(totp.verifyTotp(secret, code, 0, now), step);
  assert.equal(totp.verifyTotp(secret, code.slice(0, 3) + " " + code.slice(3), 0, now), step, "spaces are ignored");
  assert.equal(totp.verifyTotp(secret, code, step, now), null, "replay of a used step is refused");
  assert.equal(totp.verifyTotp(secret, totp.totpCode(secret, step - 1), 0, now), step - 1, "previous step (clock drift)");
  assert.equal(totp.verifyTotp(secret, totp.totpCode(secret, step + 1), 0, now), step + 1, "next step (clock drift)");
  assert.equal(totp.verifyTotp(secret, totp.totpCode(secret, step - 2), 0, now), null, "too old");
  assert.equal(totp.verifyTotp(secret, totp.totpCode(secret, step + 2), 0, now), null, "too far ahead");
  assert.equal(totp.verifyTotp(secret, "12345", 0, now), null);
  assert.equal(totp.verifyTotp(secret, "abcdef", 0, now), null);
  const wrong = String((Number(code) + 1) % 1_000_000).padStart(6, "0");
  if (![step - 1, step + 1].some((s) => totp.totpCode(secret, s) === wrong)) assert.equal(totp.verifyTotp(secret, wrong, 0, now), null);
});

test("otpauth link and grouped key for the set-up screen", () => {
  const uri = totp.otpauthUri("PARMSUKH", "admin@example.com", "ABCDEFGHIJKLMNOP");
  assert.equal(uri, "otpauth://totp/PARMSUKH%3Aadmin%40example.com?secret=ABCDEFGHIJKLMNOP&issuer=PARMSUKH&algorithm=SHA1&digits=6&period=30");
  assert.equal(totp.groupSecret("ABCDEFGHIJ"), "ABCD EFGH IJ");
});

test("recovery codes: random, shown once, stored hashed, each works once", () => {
  const codes = totp.newRecoveryCodes();
  assert.equal(codes.length, 8);
  assert.equal(new Set(codes).size, 8);
  for (const c of codes) assert.ok(totp.isRecoveryFormat(c), c);
  const hashes = codes.map(totp.hashRecoveryCode);
  for (const h of hashes) assert.match(h, /^[0-9a-f]{64}$/);
  assert.ok(!hashes.some((h) => codes.some((c) => h.includes(c.replace("-", "")))), "hashes do not contain the codes");
  const left = totp.spendRecoveryCode(hashes, codes[3].toUpperCase());
  assert.equal(left?.length, 7);
  assert.equal(totp.spendRecoveryCode(left!, codes[3]), null, "a used code is gone");
  assert.equal(totp.spendRecoveryCode(hashes, "aaaaa-aaaaa"), null);
  assert.equal(totp.spendRecoveryCode(hashes, "123456"), null, "an authenticator code is not a recovery code");
});

test("every staff role must use the authenticator; there is no switch that turns it off", () => {
  const src = fs.readFileSync("src/lib/staff-mfa.ts", "utf8");
  assert.match(src, /export const totpRequired = \(role: string\) => role !== "PATIENT";/);
  const auth = fs.readFileSync("src/app/actions/auth.ts", "utf8");
  // Staff sessions start only after the authenticator (or a recovery code / first set-up), never on the password alone.
  const starts = auth.split("startSession(").length - 1;
  assert.equal(starts, 5, "staff sessions start in: secondStep (non-staff fallback), email step (non-staff fallback), recovery code, authenticator code, set-up");
  assert.match(auth, /if \(totpRequired\(u\.role\)\) return beginEnrol\(t, u\);\n  await startSession\(u\);/);
  assert.match(auth, /if \(totpRequired\(user\.role\)\) return beginEnrol\(t, user\);\n  await startSession\(user\);/);
  assert.ok(!/process\.env\.[A-Z_]*(TOTP|AUTHENTICATOR)/.test(src + auth), "no environment switch for the authenticator");
});

test("staff accounts can only start a session from the staff sign-in actions", () => {
  const files = ["src/app/actions/account.ts", "src/app/actions/admin.ts", "src/app/actions/admin-practitioners.ts", "src/app/actions/practitioner.ts"];
  for (const f of files) {
    const s = fs.readFileSync(f, "utf8");
    if (f.endsWith("account.ts")) {
      // Patient-only flows: each is guarded by requirePatient() or a PATIENT role check before startSession.
      assert.ok(!/role === "DOCTOR"[^\n]*\n[^\n]*startSession/.test(s), f);
    } else assert.ok(!s.includes("startSession("), f);
  }
});

test("audit log export: Super Admin and Platform Admin only; filters are shared with the page", async () => {
  const { can } = await import("../../src/lib/rbac.ts");
  for (const r of ["SUPER_ADMIN", "PLATFORM_ADMIN"] as const) assert.ok(can(r, "audit:export"), r);
  for (const r of ["DOCTOR_ADMIN", "CONTENT_REVIEWER", "VERIFICATION_TEAM", "RECEPTIONIST", "DOCTOR", "PATIENT", "STORE_MANAGER", "ORDER_MANAGER", "ENQUIRY_COORDINATOR"] as const) assert.ok(!can(r, "audit:export"), r);
  const q = await import("../../src/lib/audit-query.ts");
  const f = q.auditFilters((k) => ({ action: "LOGIN", user: " Asha ", from: "2026-12-01", to: "2026-12-13", q: "staff login", role: "SUPER_ADMIN", entityId: "" } as Record<string, string>)[k]);
  assert.deepEqual(f, { action: "LOGIN", entityId: "", user: "Asha", role: "SUPER_ADMIN", from: "2026-12-01", to: "2026-12-13", q: "staff login" });
  const w = q.auditWhere(f) as { AND: Record<string, unknown>[] };
  assert.equal(w.AND.length, 6, "the empty record id adds no condition");
  assert.deepEqual(w.AND[3], { createdAt: { gte: new Date("2026-12-01T00:00:00Z") } });
  assert.deepEqual(w.AND[4], { createdAt: { lt: new Date("2026-12-14T00:00:00Z") } }, "the end date is inclusive");
  assert.deepEqual((w.AND[5] as { OR: unknown[] }).OR[0], { action: { contains: "STAFF_LOGIN" } });
  assert.deepEqual(q.auditWhere(q.auditFilters(() => "")), {});
  assert.deepEqual(q.auditWhere({ from: "13/12/2026", to: "junk" }), {}, "bad dates are ignored");
  assert.equal(q.auditQuery({ action: "LOGIN", user: "", q: "a b" }), "action=LOGIN&q=a+b");
  assert.equal(q.auditFilters(() => "x".repeat(500)).q?.length, 120, "inputs are clipped");
});

test("notifications to patients about plan changes and to reviewers carry no clinical detail", () => {
  for (const loc of ["en", "hi", "pa"]) {
    const n = JSON.parse(fs.readFileSync(`src/locales/${loc}/notifications.json`, "utf8"));
    assert.deepEqual(Object.keys(n.care).sort(), ["planMessage", "planSubject"], loc);
    assert.match(n.care.planMessage, /\{name\}/);
    assert.ok(!/\{(plan|instructions|medicine|diagnosis|note|reason)\}/.test(JSON.stringify(n.care) + JSON.stringify(n.review)), loc);
  }
  const clinical = fs.readFileSync("src/app/actions/clinical.ts", "utf8");
  assert.equal(clinical.split("await notifyPlanChange(patientId, doctor.id);").length - 1, 2, "plan saved and plan status changed");
  for (const f of ["library", "conditions", "knowledge", "anatomy"]) assert.match(fs.readFileSync(`src/app/actions/${f}.ts`, "utf8"), /await notifyReview\(action, \{ title:/, f);
});

test("a staff session is refused while the account has no authenticator (old sessions end at deployment)", () => {
  const auth = fs.readFileSync("src/lib/auth.ts", "utf8");
  assert.match(auth, /totpEnabledAt: true/);
  assert.match(auth, /if \(totpRequired\(u\.role\) && !u\.totpEnabledAt\) return null;/);
});

import { createHash, createHmac, randomBytes, timingSafeEqual } from "crypto";

/**
 * Authenticator-app codes (RFC 6238 TOTP: HMAC-SHA1, 6 digits, 30-second steps), used for the staff sign-in second
 * step (release readiness 13 Dec 2026: privileged accounts must not rely on emailed codes alone).
 *
 * - A code is accepted for the current step and one step either side (phone clocks drift).
 * - Each step can be used once per account: `lastStep` is the newest step already used, and only later steps pass,
 *   so a code seen over someone's shoulder cannot be replayed.
 * - Recovery codes are random, shown once, and stored only as SHA-256 hashes.
 * Pure functions (no database), so they are unit-tested directly.
 */
export const TOTP_STEP_SECONDS = 30;
export const TOTP_DIGITS = 6;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Encode(buf: Buffer): string {
  let bits = 0, value = 0, out = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) { out += ALPHABET[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
  return out;
}

export function base32Decode(s: string): Buffer {
  const clean = s.toUpperCase().replace(/[\s=-]/g, "");
  let bits = 0, value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    const i = ALPHABET.indexOf(ch);
    if (i < 0) throw new Error("invalid base32");
    value = (value << 5) | i;
    bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
  }
  return Buffer.from(out);
}

/** A new random secret (160 bits, base32), as authenticator apps expect. */
export const newTotpSecret = () => base32Encode(randomBytes(20));

export const stepAt = (nowMs: number) => Math.floor(nowMs / 1000 / TOTP_STEP_SECONDS);

/** The 6-digit code for a step. */
export function totpCode(secret: string, step: number): string {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(step));
  const h = createHmac("sha1", base32Decode(secret)).update(msg).digest();
  const o = h[h.length - 1] & 15;
  const n = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 10 ** TOTP_DIGITS).padStart(TOTP_DIGITS, "0");
}

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/**
 * Checks a typed code. Returns the step it matched (store it as the new `lastStep`), or null when it is wrong,
 * outside the time window, or already used.
 */
export function verifyTotp(secret: string, typed: string, lastStep: number, nowMs = Date.now()): number | null {
  const code = typed.replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return null;
  const now = stepAt(nowMs);
  let hit: number | null = null;
  for (const step of [now - 1, now, now + 1]) if (same(totpCode(secret, step), code) && step > lastStep) hit ??= step;
  return hit;
}

/** The link an authenticator app understands (also shown as text for apps that take a typed key). */
export function otpauthUri(issuer: string, account: string, secret: string) {
  const label = encodeURIComponent(`${issuer}:${account}`);
  return `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=${TOTP_DIGITS}&period=${TOTP_STEP_SECONDS}`;
}

/** The secret in groups of four, easier to type. */
export const groupSecret = (secret: string) => secret.replace(/(.{4})/g, "$1 ").trim();

// ---- Recovery codes ----
export const RECOVERY_CODE_COUNT = 8;
const RECOVERY = /^[a-z0-9]{5}-[a-z0-9]{5}$/;
const RC_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789"; // no 0/o/1/l/i

export function newRecoveryCodes(n = RECOVERY_CODE_COUNT): string[] {
  return Array.from({ length: n }, () => {
    const b = randomBytes(10);
    const s = Array.from(b, (x) => RC_ALPHABET[x % RC_ALPHABET.length]).join("");
    return `${s.slice(0, 5)}-${s.slice(5)}`;
  });
}

export const isRecoveryFormat = (typed: string) => RECOVERY.test(typed.trim().toLowerCase());
export const hashRecoveryCode = (code: string) => createHash("sha256").update(`parmsukh-recovery:${code.trim().toLowerCase()}`).digest("hex");

/** Uses a recovery code: returns the remaining hashes, or null when the code is not one of them. */
export function spendRecoveryCode(hashes: string[], typed: string): string[] | null {
  if (!isRecoveryFormat(typed)) return null;
  const h = hashRecoveryCode(typed);
  const i = hashes.findIndex((x) => same(x, h));
  return i < 0 ? null : hashes.filter((_, j) => j !== i);
}

import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "crypto";

/**
 * Field encryption for sensitive health data (Men's Health SRS §5.2, §11): AES-256-GCM with a random 12-byte IV per
 * value and an authentication tag, so a changed or swapped value is detected. Values look like "v1:<iv>:<tag>:<data>"
 * (base64url). The key is HEALTH_DATA_KEY: 32 random bytes as base64 or 64 hex characters, set only on the server
 * (never committed). Without a valid key nothing is stored: callers check healthDataReady() and refuse politely.
 */
const PREFIX = "v1";

/** A key as configured: 32 bytes written as 64 hex characters or base64. Anything else is no key. */
export function parseKey(raw: string | undefined | null): Buffer | null {
  const v = raw?.trim();
  if (!v) return null;
  const buf = /^[0-9a-f]{64}$/i.test(v) ? Buffer.from(v, "hex") : Buffer.from(v, "base64");
  return buf.length === 32 ? buf : null;
}
const keyBytes = () => parseKey(process.env.HEALTH_DATA_KEY);
// Key rotation (PBS-SRS-REMEDIATION-001 WS3, ops/KEY-ROTATION.md): while HEALTH_DATA_KEY_PREVIOUS is set, values
// still sealed with the old key are read with it. New values are always sealed with HEALTH_DATA_KEY.
const previousKey = () => parseKey(process.env.HEALTH_DATA_KEY_PREVIOUS);

export const healthDataReady = () => keyBytes() !== null;

export function sealText(plain: string): string {
  if (!plain) return "";
  const key = keyBytes();
  if (!key) throw new Error("HEALTH_DATA_KEY is not set");
  return sealTextWith(key, plain);
}

/** sealText with an explicit key (the rotation script). */
export function sealTextWith(key: Buffer, plain: string): string {
  if (!plain) return "";
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [PREFIX, iv.toString("base64url"), c.getAuthTag().toString("base64url"), data.toString("base64url")].join(":");
}

/** Decrypts a sealed value. A value that cannot be opened (wrong key, tampered) reads as null, never as garbage. */
export function openText(sealed: string): string | null {
  if (!sealed) return "";
  const key = keyBytes();
  if (!key) return null;
  const old = previousKey();
  return openTextWith(key, sealed) ?? (old ? openTextWith(old, sealed) : null);
}

/** openText with an explicit key (the rotation script). */
export function openTextWith(key: Buffer, sealed: string): string | null {
  if (!sealed) return "";
  const [v, iv, tag, data] = sealed.split(":");
  if (!key || v !== PREFIX || !iv || !tag || data === undefined) return null;
  try {
    const tagBytes = Buffer.from(tag, "base64url");
    if (tagBytes.length !== 16) return null; // a shortened tag would weaken the tamper check
    const d = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "base64url"), { authTagLength: 16 });
    d.setAuthTag(tagBytes);
    return Buffer.concat([d.update(Buffer.from(data, "base64url")), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}

/**
 * One-way lookup value for an email address (normalised), so a guest's enquiries can be linked to the account they
 * later create without storing the address readable. Keyed (HMAC), so a list of common addresses cannot be matched
 * against it without the server key.
 */
export function emailLookupHash(email: string) {
  const key = keyBytes();
  if (!key) throw new Error("HEALTH_DATA_KEY is not set");
  return emailLookupHashWith(key, email);
}
export const emailLookupHashWith = (key: Buffer, email: string) => createHmac("sha256", key).update(`email:${email.trim().toLowerCase()}`).digest("hex");
/** For searching: the current key's value, plus the previous key's while a rotation is under way. */
export function emailLookupHashes(email: string): string[] {
  const old = previousKey();
  return old ? [emailLookupHash(email), emailLookupHashWith(old, email)] : [emailLookupHash(email)];
}

/** Keyed one-way lookup value for any secret identifier (Addendum AD P3: a push subscription's address). */
export function lookupHash(kind: string, value: string) {
  const key = keyBytes();
  if (!key) throw new Error("HEALTH_DATA_KEY is not set");
  return lookupHashWith(key, kind, value);
}
export const lookupHashWith = (key: Buffer, kind: string, value: string) => createHmac("sha256", key).update(`${kind}:${value}`).digest("hex");
export function lookupHashes(kind: string, value: string): string[] {
  const old = previousKey();
  return old ? [lookupHash(kind, value), lookupHashWith(old, kind, value)] : [lookupHash(kind, value)];
}

const FILE_MAGIC = Buffer.from("PSF1");
/** Encrypts a file (AES-256-GCM): "PSF1" + 12-byte IV + 16-byte tag + data. Used for patient clinical documents. */
export function sealBytes(plain: Buffer): Buffer {
  const key = keyBytes();
  if (!key) throw new Error("HEALTH_DATA_KEY is not set");
  return sealBytesWith(key, plain);
}
export function sealBytesWith(key: Buffer, plain: Buffer): Buffer {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([c.update(plain), c.final()]);
  return Buffer.concat([FILE_MAGIC, iv, c.getAuthTag(), data]);
}
/** Decrypts sealBytes output; null when it cannot be opened (wrong key, tampered, not sealed). */
export function openBytes(sealed: Buffer): Buffer | null {
  const key = keyBytes();
  if (!key) return null;
  const old = previousKey();
  return openBytesWith(key, sealed) ?? (old ? openBytesWith(old, sealed) : null);
}
export function openBytesWith(key: Buffer, sealed: Buffer): Buffer | null {
  if (sealed.length < 32 || !sealed.subarray(0, 4).equals(FILE_MAGIC)) return null;
  try {
    const d = createDecipheriv("aes-256-gcm", key, sealed.subarray(4, 16), { authTagLength: 16 });
    d.setAuthTag(sealed.subarray(16, 32));
    return Buffer.concat([d.update(sealed.subarray(32)), d.final()]);
  } catch {
    return null;
  }
}

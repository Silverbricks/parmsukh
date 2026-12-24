import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "crypto";

/**
 * Field encryption for sensitive health data (Men's Health SRS §5.2, §11): AES-256-GCM with a random 12-byte IV per
 * value and an authentication tag, so a changed or swapped value is detected. Values look like "v1:<iv>:<tag>:<data>"
 * (base64url). The key is HEALTH_DATA_KEY: 32 random bytes as base64 or 64 hex characters, set only on the server
 * (never committed). Without a valid key nothing is stored: callers check healthDataReady() and refuse politely.
 */
const PREFIX = "v1";

function keyBytes(): Buffer | null {
  const raw = process.env.HEALTH_DATA_KEY?.trim();
  if (!raw) return null;
  const buf = /^[0-9a-f]{64}$/i.test(raw) ? Buffer.from(raw, "hex") : Buffer.from(raw, "base64");
  return buf.length === 32 ? buf : null;
}

export const healthDataReady = () => keyBytes() !== null;

export function sealText(plain: string): string {
  if (!plain) return "";
  const key = keyBytes();
  if (!key) throw new Error("HEALTH_DATA_KEY is not set");
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [PREFIX, iv.toString("base64url"), c.getAuthTag().toString("base64url"), data.toString("base64url")].join(":");
}

/** Decrypts a sealed value. A value that cannot be opened (wrong key, tampered) reads as null, never as garbage. */
export function openText(sealed: string): string | null {
  if (!sealed) return "";
  const key = keyBytes();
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
  return createHmac("sha256", key).update(`email:${email.trim().toLowerCase()}`).digest("hex");
}

/** Keyed one-way lookup value for any secret identifier (Addendum AD P3: a push subscription's address). */
export function lookupHash(kind: string, value: string) {
  const key = keyBytes();
  if (!key) throw new Error("HEALTH_DATA_KEY is not set");
  return createHmac("sha256", key).update(`${kind}:${value}`).digest("hex");
}

const FILE_MAGIC = Buffer.from("PSF1");
/** Encrypts a file (AES-256-GCM): "PSF1" + 12-byte IV + 16-byte tag + data. Used for patient clinical documents. */
export function sealBytes(plain: Buffer): Buffer {
  const key = keyBytes();
  if (!key) throw new Error("HEALTH_DATA_KEY is not set");
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([c.update(plain), c.final()]);
  return Buffer.concat([FILE_MAGIC, iv, c.getAuthTag(), data]);
}
/** Decrypts sealBytes output; null when it cannot be opened (wrong key, tampered, not sealed). */
export function openBytes(sealed: Buffer): Buffer | null {
  const key = keyBytes();
  if (!key || sealed.length < 32 || !sealed.subarray(0, 4).equals(FILE_MAGIC)) return null;
  try {
    const d = createDecipheriv("aes-256-gcm", key, sealed.subarray(4, 16), { authTagLength: 16 });
    d.setAuthTag(sealed.subarray(16, 32));
    return Buffer.concat([d.update(sealed.subarray(32)), d.final()]);
  } catch {
    return null;
  }
}

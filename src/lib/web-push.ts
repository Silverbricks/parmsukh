// Web Push (Addendum AD phase 3, owner decision AD03, 23 Dec 2026): the standard protocol, with the site's own VAPID keys
// and Node's built-in crypto only, so no third-party push service or package is needed.
//   RFC 8291 message encryption (aes128gcm, RFC 8188), RFC 8292 VAPID sender identification.
// Pure except encryptPush's random salt and key (both injectable for the RFC test vector) and sendPush's fetch.
import crypto from "node:crypto";

export const b64u = {
  enc: (b: Buffer | Uint8Array) => Buffer.from(b).toString("base64url"),
  dec: (s: string) => Buffer.from(s, "base64url"),
};

const RECORD_SIZE = 4096;

/** RFC 8291 §3.4: encrypts one push message for a subscription (its p256dh public key and auth secret). */
export function encryptPush(
  payload: Buffer,
  sub: { p256dh: string; auth: string },
  fixed?: { salt: Buffer; asPrivate: Buffer },
): Buffer {
  const uaPublic = b64u.dec(sub.p256dh);
  const authSecret = b64u.dec(sub.auth);
  if (uaPublic.length !== 65 || uaPublic[0] !== 4) throw new Error("bad p256dh key");
  if (authSecret.length !== 16) throw new Error("bad auth secret");
  const ecdh = crypto.createECDH("prime256v1");
  if (fixed) ecdh.setPrivateKey(fixed.asPrivate); else ecdh.generateKeys();
  const asPublic = ecdh.getPublicKey();
  const shared = ecdh.computeSecret(uaPublic);
  const salt = fixed?.salt ?? crypto.randomBytes(16);
  const keyInfo = Buffer.concat([Buffer.from("WebPush: info\0"), uaPublic, asPublic]);
  const ikm = Buffer.from(crypto.hkdfSync("sha256", shared, authSecret, keyInfo, 32));
  const cek = Buffer.from(crypto.hkdfSync("sha256", ikm, salt, Buffer.from("Content-Encoding: aes128gcm\0"), 16));
  const nonce = Buffer.from(crypto.hkdfSync("sha256", ikm, salt, Buffer.from("Content-Encoding: nonce\0"), 12));
  // One record: the payload, then the 0x02 delimiter of the last record (no padding).
  const plain = Buffer.concat([payload, Buffer.from([2])]);
  if (plain.length + 16 > RECORD_SIZE) throw new Error("push payload too large");
  const c = crypto.createCipheriv("aes-128-gcm", cek, nonce);
  const ciphertext = Buffer.concat([c.update(plain), c.final(), c.getAuthTag()]);
  const header = Buffer.alloc(16 + 4 + 1);
  salt.copy(header, 0);
  header.writeUInt32BE(RECORD_SIZE, 16);
  header.writeUInt8(asPublic.length, 20);
  return Buffer.concat([header, asPublic, ciphertext]);
}

/** A P-256 private key as a KeyObject, from the raw 32-byte value and its 65-byte public key. */
function privateKey(d: Buffer, pub: Buffer) {
  return crypto.createPrivateKey({ key: { kty: "EC", crv: "P-256", d: b64u.enc(d), x: b64u.enc(pub.subarray(1, 33)), y: b64u.enc(pub.subarray(33, 65)) }, format: "jwk" });
}

/** RFC 8292: the Authorization header value for a push to this endpoint. */
export function vapidAuthorization(endpoint: string, keys: VapidKeys, now = Date.now()): string {
  const aud = new URL(endpoint).origin;
  const header = b64u.enc(Buffer.from(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const claims = b64u.enc(Buffer.from(JSON.stringify({ aud, exp: Math.floor(now / 1000) + 12 * 3600, sub: keys.subject })));
  const signed = `${header}.${claims}`;
  const sig = crypto.sign("sha256", Buffer.from(signed), { key: privateKey(b64u.dec(keys.privateKey), b64u.dec(keys.publicKey)), dsaEncoding: "ieee-p1363" });
  return `vapid t=${signed}.${b64u.enc(sig)}, k=${keys.publicKey}`;
}

export type VapidKeys = { publicKey: string; privateKey: string; subject: string };

/** A fresh VAPID key pair (scripts/generate-vapid-keys.mjs does the same for the server's environment). */
export function generateVapidKeys() {
  const ecdh = crypto.createECDH("prime256v1");
  ecdh.generateKeys();
  // getPrivateKey drops leading zero bytes (about 1 key in 256), so pad back to the fixed 32 bytes VAPID needs.
  const d = ecdh.getPrivateKey();
  return { publicKey: b64u.enc(ecdh.getPublicKey()), privateKey: b64u.enc(Buffer.concat([Buffer.alloc(32 - d.length), d])) };
}

/** Checks a key pair from the environment: right lengths, and the private key really belongs to the public key. */
export function validVapidKeys(k: Partial<VapidKeys>): k is VapidKeys {
  if (!k.publicKey || !k.privateKey || !k.subject || !/^(mailto:|https:\/\/)/.test(k.subject)) return false;
  try {
    const pub = b64u.dec(k.publicKey), d = b64u.dec(k.privateKey);
    if (pub.length !== 65 || d.length !== 32) return false;
    const ecdh = crypto.createECDH("prime256v1");
    ecdh.setPrivateKey(d);
    return ecdh.getPublicKey().equals(pub);
  } catch { return false; }
}

/**
 * The push services browsers use. A subscription is accepted only if its endpoint is one of them, so the server never
 * posts to an address a visitor made up (SSRF). PUSH_TEST_ENDPOINT_PREFIX adds the local fake for the browser tests.
 */
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^updates\.push\.services\.mozilla\.com$/, /^[a-z0-9-]+\.notify\.windows\.com$/, /^web\.push\.apple\.com$/];
export function allowedEndpoint(endpoint: string, testPrefix = process.env.PUSH_TEST_ENDPOINT_PREFIX): boolean {
  if (endpoint.length > 1000) return false;
  if (testPrefix && endpoint.startsWith(testPrefix)) return true;
  try {
    const u = new URL(endpoint);
    return u.protocol === "https:" && !u.port && !u.username && PUSH_HOSTS.some((re) => re.test(u.hostname));
  } catch { return false; }
}

/** Notification priority → RFC 8030 Urgency. */
export const urgencyOf = (priority: string) => (priority === "CRITICAL" || priority === "HIGH" ? "high" : priority === "LOW" ? "low" : "normal");

/** The device type kept with a subscription (AD-N7), from the browser's user agent. */
export function deviceType(userAgent: string): "MOBILE" | "TABLET" | "DESKTOP" {
  if (/iPad|Tablet/i.test(userAgent)) return "TABLET";
  if (/Mobi|Android|iPhone/i.test(userAgent)) return "MOBILE";
  return "DESKTOP";
}

export type PushResult = { ok: true } | { ok: false; gone: boolean; status: number };

/** Sends one encrypted push. gone = the subscription no longer exists (404/410) and should be removed. */
export async function sendPush(sub: { endpoint: string; p256dh: string; auth: string }, payload: object, keys: VapidKeys, o: { ttl?: number; urgency?: string } = {}): Promise<PushResult> {
  if (!allowedEndpoint(sub.endpoint)) return { ok: false, gone: true, status: 0 };
  const body = encryptPush(Buffer.from(JSON.stringify(payload)), sub);
  try {
    const res = await fetch(sub.endpoint, {
      method: "POST",
      headers: { Authorization: vapidAuthorization(sub.endpoint, keys), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: String(o.ttl ?? 24 * 3600), Urgency: o.urgency ?? "normal" },
      body: new Uint8Array(body),
      signal: AbortSignal.timeout(10_000),
      redirect: "error",
    });
    if (res.status >= 200 && res.status < 300) return { ok: true };
    return { ok: false, gone: res.status === 404 || res.status === 410, status: res.status };
  } catch {
    return { ok: false, gone: false, status: 0 };
  }
}

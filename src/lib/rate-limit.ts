import { createHash } from "crypto";

/**
 * Security audit 2026-12-12: one per-IP limiter for public forms and endpoints.
 *
 * Client IP: production sits behind nginx, which sets X-Real-IP to the real connection address ($remote_addr) and
 * overwrites anything the visitor sends; the app port listens on 127.0.0.1 only, so it cannot be reached around
 * nginx. X-Forwarded-For is NOT trusted (visitors can put anything in its first entry); only its last entry, which
 * nginx appends, is used as a fallback.
 *
 * Counters live in memory (one app process). They reset on restart, which is acceptable for abuse limits; durable
 * limits that must survive restarts (login failures) use the audit log instead. Keys are hashed, so no IP addresses
 * are kept in memory dumps or logs.
 */
type Hit = { n: number; start: number };
const g = globalThis as unknown as { __rateHits?: Map<string, Hit> };
const hits = (g.__rateHits ??= new Map());
const MAX_KEYS = 50_000;

export function clientIpFrom(h: { get(name: string): string | null }) {
  const real = h.get("x-real-ip")?.trim();
  if (real) return real;
  const xff = h.get("x-forwarded-for");
  const last = xff?.split(",").map((s) => s.trim()).filter(Boolean).pop();
  return last || "local";
}

/** The visitor's IP inside a server action or server component. */
export async function clientIp() {
  try {
    const { headers } = await import("next/headers");
    return clientIpFrom(await headers());
  } catch {
    return "local"; // outside a request (scripts, unit tests)
  }
}

const keyOf = (bucket: string, id: string) => `${bucket}:${createHash("sha256").update(id).digest("hex").slice(0, 24)}`;

/** Drops expired entries; if still too many, drops the oldest ones (never resets everyone at once). */
function prune(now: number, windowMs: number) {
  for (const [k, h] of hits) if (now - h.start > windowMs) hits.delete(k);
  if (hits.size <= MAX_KEYS) return;
  const extra = hits.size - MAX_KEYS;
  let i = 0;
  for (const k of hits.keys()) { if (i++ >= extra) break; hits.delete(k); }
}

/**
 * Counts one attempt for `id` in `bucket`. Returns the seconds to wait when over the limit, otherwise 0.
 * Example: `if (await limit("enquiry", ip, 5, 60 * 60_000)) return tooMany;`
 */
export function hit(bucket: string, id: string, max: number, windowMs: number, now = Date.now()): number {
  const key = keyOf(bucket, id);
  const h = hits.get(key);
  if (!h || now - h.start > windowMs) {
    if (hits.size >= MAX_KEYS) prune(now, windowMs);
    hits.set(key, { n: 1, start: now });
    return 0;
  }
  h.n += 1;
  return h.n <= max ? 0 : Math.max(1, Math.ceil((h.start + windowMs - now) / 1000));
}

/** Per-IP limit for a server action: returns the seconds to wait (0 = go ahead). */
export async function limitByIp(bucket: string, max: number, windowMs: number) {
  return hit(bucket, await clientIp(), max, windowMs);
}

/** Limits used across the site (per IP). Generous for people, tight for scripts. */
export const LIMITS = {
  staffLogin: { max: 10, windowMs: 15 * 60_000 },
  patientLogin: { max: 30, windowMs: 15 * 60_000 },
  register: { max: 5, windowMs: 60 * 60_000 },
  enquiry: { max: 5, windowMs: 60 * 60_000 },
  privateEnquiry: { max: 5, windowMs: 60 * 60_000 },
  otp: { max: 10, windowMs: 15 * 60_000 },
  /** Typing in a 6-digit code (account and guest codes; each code also allows only 5 wrong tries). */
  codeCheck: { max: 20, windowMs: 15 * 60_000 },
  /** Asking for a patient sign-in code (each address also gets at most 5 codes per 15 minutes, 60 seconds apart). */
  signInCode: { max: 10, windowMs: 15 * 60_000 },
  passwordReset: { max: 10, windowMs: 15 * 60_000 },
  coupon: { max: 20, windowMs: 15 * 60_000 },
  guidance: { max: 30, windowMs: 15 * 60_000 },
  booking: { max: 20, windowMs: 60 * 60_000 },
  order: { max: 20, windowMs: 60 * 60_000 },
  upload: { max: 10, windowMs: 15 * 60_000 },
  story: { max: 5, windowMs: 60 * 60_000 },
  privacyRequest: { max: 8, windowMs: 60 * 60_000 },
  /** Addendum AD P5: member support messages (new conversations and replies). */
  support: { max: 20, windowMs: 60 * 60_000 },
} as const;
export type LimitName = keyof typeof LIMITS;

/** Browser tests run every visitor from one address: RATE_LIMIT_MULTIPLIER (e.g. 100) loosens limits there. Never set it in production. */
export const limitMultiplier = () => Math.max(1, Math.min(1000, Number(process.env.RATE_LIMIT_MULTIPLIER) || 1));

/**
 * Per IP and per device (Commercial Launch SRS §2: rate limits by account, device and IP). The device is a random,
 * anonymous id in an http-only cookie; clearing it only falls back to the IP limit, which always applies.
 */
export async function limited(name: LimitName) {
  const l = LIMITS[name];
  const max = l.max * limitMultiplier();
  const byIp = await limitByIp(name, max, l.windowMs);
  const device = await deviceId();
  const byDevice = device ? hit(`${name}:device`, device, max, l.windowMs) : 0;
  return Math.max(byIp, byDevice);
}

const DEVICE_COOKIE = "psd";
/** The anonymous device id; set on first use inside a server action (pages cannot set cookies, so there it may be null). */
export async function deviceId(): Promise<string | null> {
  let jar;
  try {
    jar = await (await import("next/headers")).cookies();
  } catch {
    return null; // outside a request (scripts, unit tests)
  }
  const have = jar.get(DEVICE_COOKIE)?.value;
  if (have && /^[A-Za-z0-9_-]{22}$/.test(have)) return have;
  const { randomBytes } = await import("crypto");
  const id = randomBytes(16).toString("base64url");
  try {
    jar.set(DEVICE_COOKIE, id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 365 * 86400 });
    return id;
  } catch {
    return null;
  }
}

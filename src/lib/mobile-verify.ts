import "server-only";
import { createHash, randomInt, timingSafeEqual } from "crypto";
import { db } from "./db";
import { audit } from "./audit";
import { sendSms, smsCanSend, toE164 } from "./sms";
import { limitMultiplier } from "./rate-limit";

/**
 * Mobile number confirmation by SMS code (Commercial Launch SRS §2, 16 Dec 2026). Same rules as the email codes:
 * 6 digits, valid 5 minutes, 5 wrong tries, a new code at most once a minute and 5 per 15 minutes, a new code replaces
 * earlier ones, stored hashed (keyed with AUTH_SECRET), never logged; every check is audited by a hash of the number.
 * Codes live in OtpVerification (mobile, purpose VERIFY_MOBILE).
 */
export const MOBILE_CODE_TTL_MIN = 5;
const MAX_TRIES = 5, GAP_SEC = 60, PER_WINDOW = 5, WINDOW_MIN = 15;
const PURPOSE = "VERIFY_MOBILE";
const hash = (e164: string, code: string) => createHash("sha256").update(`mobile:${e164}:${code}:${process.env.AUTH_SECRET}`).digest("hex");
const auditKey = (e164: string) => createHash("sha256").update(`mobile:${e164}`).digest("hex").slice(0, 32);

export type MobileSend = { ok: true; devCode?: string } | { ok: false; error: "invalid" | "unavailable" | "wait" | "tooMany" | "sendFailed"; seconds?: number };
export type MobileCheck = { ok: true } | { ok: false; error: "wrong" | "tooMany" };

/** Sends a confirmation code to the account's own mobile. */
export async function sendMobileCode(userId: string, mobile: string): Promise<MobileSend> {
  const e164 = toE164(mobile);
  if (!e164) return { ok: false, error: "invalid" };
  const devMode = process.env.DEV_SHOW_OTP === "true" && process.env.NODE_ENV !== "production";
  if (!smsCanSend("OTP") && !devMode) return { ok: false, error: "unavailable" };
  const recent = await db.otpVerification.findMany({
    where: { mobile: e164, purpose: PURPOSE, createdAt: { gt: new Date(Date.now() - WINDOW_MIN * 60_000) } },
    orderBy: { createdAt: "desc" }, select: { createdAt: true },
  });
  if (recent.length >= PER_WINDOW * limitMultiplier()) return { ok: false, error: "tooMany" };
  const gap = recent[0] ? Math.ceil((recent[0].createdAt.getTime() + GAP_SEC * 1000 - Date.now()) / 1000) : 0;
  if (gap > 0 && limitMultiplier() === 1) return { ok: false, error: "wait", seconds: gap };
  const code = String(randomInt(100000, 1000000));
  await db.otpVerification.updateMany({ where: { mobile: e164, purpose: PURPOSE, verifiedAt: null, expiresAt: { gt: new Date() } }, data: { expiresAt: new Date() } });
  const row = await db.otpVerification.create({ data: { mobile: e164, purpose: PURPOSE, codeHash: hash(e164, code), expiresAt: new Date(Date.now() + MOBILE_CODE_TTL_MIN * 60_000) } });
  if (smsCanSend("OTP")) {
    const r = await sendSms(e164, "OTP", { otp: code });
    if (!r.ok && !devMode) {
      await db.otpVerification.delete({ where: { id: row.id } });
      return { ok: false, error: "sendFailed" };
    }
  }
  await audit({ uid: userId, role: "PATIENT" }, "MOBILE_CODE_SENT", "User", userId);
  return { ok: true, devCode: devMode ? code : undefined };
}

/** Checks the code for the account's own mobile; on success the number is marked confirmed. */
export async function confirmMobileCode(userId: string, mobile: string, rawCode: string): Promise<MobileCheck> {
  const e164 = toE164(mobile);
  const code = String(rawCode ?? "").replace(/[\s-]/g, "");
  if (!e164) return { ok: false, error: "wrong" };
  const rec = await db.otpVerification.findFirst({ where: { mobile: e164, purpose: PURPOSE, verifiedAt: null }, orderBy: { createdAt: "desc" } });
  const reject = async (error: "wrong" | "tooMany", why: string) => {
    await audit(null, "CODE_REJECTED", "MobileHash", auditKey(e164), { purpose: PURPOSE, why });
    return { ok: false as const, error };
  };
  if (!rec || rec.expiresAt < new Date()) return reject("wrong", "expired");
  if (rec.attempts >= MAX_TRIES) return reject("tooMany", "tooMany");
  const given = Buffer.from(/^\d{6}$/.test(code) ? hash(e164, code) : "00", "hex"), want = Buffer.from(rec.codeHash, "hex");
  if (given.length !== want.length || !timingSafeEqual(given, want)) {
    const tries = rec.attempts + 1;
    await db.otpVerification.update({ where: { id: rec.id }, data: { attempts: tries, ...(tries >= MAX_TRIES ? { expiresAt: new Date() } : {}) } });
    return reject(tries >= MAX_TRIES ? "tooMany" : "wrong", "wrong");
  }
  // One use only: two requests racing with the same code cannot both succeed.
  const used = await db.otpVerification.updateMany({ where: { id: rec.id, verifiedAt: null }, data: { verifiedAt: new Date(), consumedAt: new Date() } });
  if (used.count !== 1) return reject("wrong", "used");
  // Only if the account still has this number (it could have changed meanwhile).
  const set = await db.user.updateMany({ where: { id: userId, mobile }, data: { mobileVerifiedAt: new Date() } });
  if (set.count !== 1) return reject("wrong", "numberChanged");
  await audit({ uid: userId, role: "PATIENT" }, "MOBILE_VERIFIED", "User", userId);
  return { ok: true };
}

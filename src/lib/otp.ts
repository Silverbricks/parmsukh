import "server-only";
import { createHash, randomBytes, randomInt } from "crypto";
import { db } from "./db";
import { emailConfigured, maskEmail, sendOtpEmail } from "./email";

/**
 * One-time verification codes, delivered by email. A verified email is what proves identity
 * (login, linking guest bookings/orders to an account). Mobile numbers are contact details only.
 */

const TTL_MIN = 10;
const MAX_ATTEMPTS = 5;
const hash = (email: string, code: string) =>
  createHash("sha256").update(`${email}:${code}:${process.env.AUTH_SECRET}`).digest("hex");

export function normaliseMobile(input: string) {
  const d = (input || "").replace(/\D/g, "");
  const m = d.length === 12 && d.startsWith("91") ? d.slice(2) : d;
  return /^[6-9]\d{9}$/.test(m) ? m : null;
}

export function normaliseEmail(input: string | null | undefined) {
  const e = (input || "").trim().toLowerCase();
  return e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : null;
}

export async function sendOtp(email: string, purpose: string) {
  // Rate limit: max 5 codes per email per 15 minutes.
  const recent = await db.otpVerification.count({ where: { email, createdAt: { gt: new Date(Date.now() - 15 * 60_000) } } });
  if (recent >= 5) return { ok: false as const, error: "Too many code requests. Please wait a few minutes." };
  const devMode = process.env.DEV_SHOW_OTP === "true";
  if (!devMode && !emailConfigured()) {
    console.error("[OTP] Email is not configured: set SMTP_HOST and SMTP_FROM (and SMTP_USER / SMTP_PASS).");
    return { ok: false as const, error: "We can't send verification codes right now. Please call the clinic." };
  }
  const code = String(randomInt(100000, 1000000));
  const otp = await db.otpVerification.create({
    data: { email, purpose, codeHash: hash(email, code), expiresAt: new Date(Date.now() + TTL_MIN * 60_000) },
  });
  if (emailConfigured()) {
    const r = await sendOtpEmail(email, code, TTL_MIN);
    if (!r.ok) {
      console.error(`[OTP] email to ${maskEmail(email)} failed: ${r.error}`);
      if (!devMode) {
        await db.otpVerification.delete({ where: { id: otp.id } });
        return { ok: false as const, error: "We couldn't send the code. Please check the email address and try again." };
      }
    }
  }
  const devOtp = devMode ? code : undefined;
  if (devOtp) console.log(`[DEV OTP] ${email} (${purpose}): ${code}`);
  return { ok: true as const, devOtp };
}

/** Verifies the latest code and returns a one-time token proving the email was verified. */
export async function verifyOtp(email: string, purpose: string, code: string) {
  const rec = await db.otpVerification.findFirst({
    where: { email, purpose, verifiedAt: null }, orderBy: { createdAt: "desc" },
  });
  if (!rec || rec.expiresAt < new Date()) return { ok: false as const, error: "Code expired. Please request a new one." };
  if (rec.attempts >= MAX_ATTEMPTS) return { ok: false as const, error: "Too many attempts. Request a new code." };
  if (rec.codeHash !== hash(email, code.trim())) {
    await db.otpVerification.update({ where: { id: rec.id }, data: { attempts: { increment: 1 } } });
    return { ok: false as const, error: "Incorrect code." };
  }
  const token = randomBytes(24).toString("hex");
  await db.otpVerification.update({ where: { id: rec.id }, data: { verifiedAt: new Date(), token } });
  return { ok: true as const, token };
}

/** Consumes a verification token (valid 30 minutes after verification). Returns the verified email. */
export async function consumeOtpToken(token: string | undefined | null, purposes: string[]) {
  if (!token) return null;
  const rec = await db.otpVerification.findUnique({ where: { token } });
  if (!rec || rec.consumedAt || !rec.verifiedAt || !purposes.includes(rec.purpose)) return null;
  if (rec.verifiedAt.getTime() < Date.now() - 30 * 60_000) return null;
  await db.otpVerification.update({ where: { id: rec.id }, data: { consumedAt: new Date() } });
  return rec.email;
}

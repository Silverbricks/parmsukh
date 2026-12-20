import "server-only";
import { createHash, randomBytes, randomInt, timingSafeEqual } from "crypto";
import { db } from "./db";

/**
 * Single-use 6-digit email codes for patient and practitioner accounts (Commercial Launch SRS §2, 16 Dec 2026 –
 * these replaced the emailed links). The code itself only ever exists in the email; the database keeps a salted,
 * keyed SHA-256 hash. A code:
 *   - is valid for 5 minutes and works once (use is atomic, so two requests racing with it cannot both succeed);
 *   - is burned after 5 wrong tries;
 *   - replaces every earlier unused code of the same purpose for that account;
 *   - can be re-sent at most 5 times per 15 minutes, and not within 60 seconds of the previous one.
 * Wrong, expired, used and unknown codes all get the same answer, so a code check never reveals whether an account exists.
 */

export type TokenPurpose = "VERIFY_EMAIL" | "RESET_PASSWORD" | "CHANGE_EMAIL" | "SIGN_IN";
export const CODE_TTL_MIN = 5;
export const CODE_MAX_TRIES = 5;
/** An unconfirmed registration holds its email and mobile this long (new codes can be requested meanwhile). */
export const PENDING_REGISTRATION_MIN = 30;
/** Per account and purpose: at most 5 codes per 15 minutes, and at least 60 seconds apart. */
export const CODE_LIMIT = { max: 5, windowMin: 15, gapSec: 60 };

const secret = () => process.env.AUTH_SECRET ?? "";
const digest = (salt: string, purpose: string, email: string, code: string) =>
  createHash("sha256").update(`${salt}:${purpose}:${email.toLowerCase()}:${code}:${secret()}`).digest("hex");
export const looksLikeCode = (code: string) => /^\d{6}$/.test(code);
/** Codes typed with spaces or dashes ("123 456") still count. */
export const cleanCode = (input: unknown) => String(input ?? "").replace(/[\s-]/g, "").slice(0, 12);

/** Seconds until another code may be sent (0 = now). Over the 15-minute allowance it is the time until the oldest expires from the window. */
export async function codeWait(userId: string, purpose: TokenPurpose) {
  const recent = await db.authToken.findMany({
    where: { userId, purpose, createdAt: { gt: new Date(Date.now() - CODE_LIMIT.windowMin * 60_000) } },
    orderBy: { createdAt: "desc" }, select: { createdAt: true },
  });
  const now = Date.now();
  const gap = recent[0] ? Math.ceil((recent[0].createdAt.getTime() + CODE_LIMIT.gapSec * 1000 - now) / 1000) : 0;
  const over = recent.length >= CODE_LIMIT.max ? Math.ceil((recent[recent.length - 1].createdAt.getTime() + CODE_LIMIT.windowMin * 60_000 - now) / 1000) : 0;
  return Math.max(0, gap, over);
}
export const codeRateLimited = async (userId: string, purpose: TokenPurpose) => (await codeWait(userId, purpose)) > 0;

/** Issues a new code for the account (and revokes its earlier unused codes of the same purpose). */
export async function issueCode(userId: string, purpose: TokenPurpose, email: string, data?: unknown) {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const salt = randomBytes(12).toString("base64url");
  const now = new Date();
  const [, row] = await db.$transaction([
    db.authToken.updateMany({ where: { userId, purpose, usedAt: null }, data: { usedAt: now } }),
    db.authToken.create({
      data: {
        userId, purpose, email, tokenHash: `${salt}.${digest(salt, purpose, email, code)}`,
        data: data === undefined ? null : JSON.stringify(data),
        createdAt: now, expiresAt: new Date(now.getTime() + CODE_TTL_MIN * 60_000),
      },
    }),
  ]);
  return { code, id: row.id };
}

export type CodeProblem = "wrong" | "tooMany";
export type CodeCheck =
  | { ok: true; token: NonNullable<Awaited<ReturnType<typeof latestCode>>> }
  | { ok: false; reason: CodeProblem };

/** The newest unused code of this purpose sent to `email` (and, when given, belonging to that account). */
function latestCode(purpose: TokenPurpose, email: string, userId?: string) {
  return db.authToken.findFirst({
    where: { purpose, email, usedAt: null, ...(userId ? { userId } : {}) },
    orderBy: { createdAt: "desc" }, include: { user: true },
  });
}

/** The data stored with the newest code of this purpose for the account, used or not (a resend carries it over). */
export async function lastCodeData(userId: string, purpose: TokenPurpose) {
  const row = await db.authToken.findFirst({ where: { userId, purpose }, orderBy: { createdAt: "desc" }, select: { data: true } });
  return row?.data ? JSON.parse(row.data) : undefined;
}

/**
 * Checks a typed code without using it up. A wrong code counts a try; the fifth wrong try burns the code.
 * `userId` limits the check to one account (signed-in email change).
 */
export async function checkCode(purpose: TokenPurpose, email: string, rawCode: string, userId?: string): Promise<CodeCheck> {
  const code = cleanCode(rawCode);
  const t = await latestCode(purpose, email, userId);
  if (!t || t.expiresAt < new Date()) return { ok: false, reason: "wrong" };
  if (t.attempts >= CODE_MAX_TRIES) return { ok: false, reason: "tooMany" };
  const [salt, stored] = t.tokenHash.split(".");
  const given = Buffer.from(looksLikeCode(code) && salt ? digest(salt, purpose, t.email, code) : "00", "hex");
  const want = Buffer.from(stored ?? "", "hex");
  if (given.length !== want.length || !timingSafeEqual(given, want)) {
    const tries = t.attempts + 1;
    await db.authToken.update({ where: { id: t.id }, data: { attempts: tries, ...(tries >= CODE_MAX_TRIES ? { usedAt: new Date() } : {}) } });
    return { ok: false, reason: tries >= CODE_MAX_TRIES ? "tooMany" : "wrong" };
  }
  return { ok: true, token: t };
}

/** Uses up a code that checkCode accepted. Only one concurrent caller can succeed. */
export async function consumeCode(id: string) {
  const r = await db.authToken.updateMany({ where: { id, usedAt: null, expiresAt: { gt: new Date() } }, data: { usedAt: new Date() } });
  return r.count === 1;
}

/** Revokes every unused code of these purposes for the account (after a password reset or an email change). */
export const revokeCodes = (userId: string, purposes: TokenPurpose[]) =>
  db.authToken.updateMany({ where: { userId, usedAt: null, purpose: { in: purposes } }, data: { usedAt: new Date() } });

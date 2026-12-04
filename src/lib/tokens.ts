import "server-only";
import { createHash, randomBytes } from "crypto";
import { db } from "./db";

/**
 * Single-use email links. The raw token only ever exists in the emailed link; the database keeps a
 * SHA-256 hash. Links expire after 30 minutes, issuing a new link revokes older ones of the same
 * purpose, and consumption is atomic so a link works exactly once.
 */

export type TokenPurpose = "VERIFY_EMAIL" | "RESET_PASSWORD" | "CHANGE_EMAIL";
export const TOKEN_TTL_MIN = 30;
/** Per account and purpose: at most 3 links per 15 minutes, and at least 60 seconds apart. */
export const LINK_LIMIT = { max: 3, windowMin: 15, gapSec: 60 };

const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");
const looksValid = (t: string) => /^[A-Za-z0-9_-]{43}$/.test(t);

export async function linkRateLimited(userId: string, purpose: TokenPurpose) {
  const recent = await db.authToken.findMany({
    where: { userId, purpose, createdAt: { gt: new Date(Date.now() - LINK_LIMIT.windowMin * 60_000) } },
    orderBy: { createdAt: "desc" }, select: { createdAt: true },
  });
  if (recent.length >= LINK_LIMIT.max) return true;
  return !!recent[0] && recent[0].createdAt.getTime() > Date.now() - LINK_LIMIT.gapSec * 1000;
}

export async function issueToken(userId: string, purpose: TokenPurpose, email: string, data?: unknown) {
  const token = randomBytes(32).toString("base64url");
  const now = new Date();
  const [, row] = await db.$transaction([
    db.authToken.updateMany({ where: { userId, purpose, usedAt: null }, data: { usedAt: now } }),
    db.authToken.create({
      data: {
        userId, purpose, email, tokenHash: hashToken(token),
        data: data === undefined ? null : JSON.stringify(data),
        expiresAt: new Date(now.getTime() + TOKEN_TTL_MIN * 60_000),
      },
    }),
  ]);
  return { token, id: row.id };
}

export type TokenCheck =
  | { ok: true; token: NonNullable<Awaited<ReturnType<typeof findToken>>> }
  | { ok: false; reason: "invalid" | "used" | "expired" };

/** Finds a link whatever its state (used to offer a fresh link when an old one has expired). */
export async function findToken(raw: string) {
  if (!looksValid(raw)) return null;
  return db.authToken.findUnique({ where: { tokenHash: hashToken(raw) }, include: { user: true } });
}

/** Checks a link without using it up (to show the right page). */
export async function checkToken(raw: string, purpose: TokenPurpose): Promise<TokenCheck> {
  const t = await findToken(raw);
  if (!t || t.purpose !== purpose) return { ok: false, reason: "invalid" };
  if (t.usedAt) return { ok: false, reason: "used" };
  if (t.expiresAt < new Date()) return { ok: false, reason: "expired" };
  return { ok: true, token: t };
}

/** Uses up a link. Only one concurrent caller can succeed. */
export async function consumeToken(raw: string, purpose: TokenPurpose): Promise<TokenCheck> {
  const c = await checkToken(raw, purpose);
  if (!c.ok) return c;
  const r = await db.authToken.updateMany({ where: { id: c.token.id, usedAt: null, expiresAt: { gt: new Date() } }, data: { usedAt: new Date() } });
  return r.count === 1 ? c : { ok: false, reason: "used" };
}

export const TOKEN_ERRORS: Record<"invalid" | "used" | "expired", string> = {
  invalid: "This link is not valid. Please request a new one.",
  used: "This link has already been used. Please request a new one if you still need it.",
  expired: `This link has expired (links are valid for ${TOKEN_TTL_MIN} minutes). Please request a new one.`,
};

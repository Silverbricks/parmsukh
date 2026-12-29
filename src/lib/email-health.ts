import "server-only";
import { db } from "./db";
import { checkEmailConfig, emailConfigured } from "./email";
import { classifyEmailHealth, EMAIL_FAILING_RUN, EMAIL_HEALTH_WINDOW_HOURS, type KeyCheck } from "./email-health-rules";

/**
 * Is email sending working? Used by /api/health (the server monitor and an uptime monitor read it), and by the admin
 * banner. Rules in email-health-rules.ts. The key check (GET /domains on Resend) sends nothing and runs at most once
 * every KEY_CHECK_MINUTES per server process, so health checks every few minutes cost Resend nothing noticeable.
 */
const KEY_CHECK_MINUTES = 10;
let lastKeyCheck: KeyCheck = null;
let pending: Promise<KeyCheck> | null = null;

async function keyCheck(): Promise<KeyCheck> {
  if (lastKeyCheck && Date.now() - lastKeyCheck.at.getTime() < KEY_CHECK_MINUTES * 60_000) return lastKeyCheck;
  pending ??= checkEmailConfig({ connect: true })
    .then((problems) => {
      // Only a refusal of the key counts here. "Unreachable" is a network blip until sending itself fails repeatedly.
      lastKeyCheck = { at: new Date(), rejected: problems.some((p) => p.startsWith("Resend rejected the API key")) };
      return lastKeyCheck;
    })
    .catch(() => lastKeyCheck)
    .finally(() => { pending = null; });
  return pending;
}

export async function emailHealth() {
  if (!emailConfigured()) return classifyEmailHealth(false, [], null);
  const [rows, key] = await Promise.all([
    db.emailDelivery.findMany({
      where: { createdAt: { gte: new Date(Date.now() - EMAIL_HEALTH_WINDOW_HOURS * 3600_000) } },
      orderBy: { createdAt: "desc" }, take: EMAIL_FAILING_RUN, select: { status: true, error: true, createdAt: true },
    }),
    keyCheck(),
  ]);
  return classifyEmailHealth(true, rows, key);
}

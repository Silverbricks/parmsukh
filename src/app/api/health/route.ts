import { access, constants } from "node:fs/promises";
import path from "node:path";
import { db } from "@/lib/db";
import { emailHealth } from "@/lib/email-health";

/**
 * Health check for uptime monitoring (UptimeRobot) and the server's own monitor script.
 * Reports only whether the app, the database and the document storage respond: no data, no settings, no secrets.
 * 200 + "status":"ok" when healthy; 503 + "status":"error" otherwise. Never cached.
 *
 * "mail" (29 Dec 2026): ok | failing | not_configured | unknown, whether patients can receive sign-in codes and other
 * emails (rules in lib/email-health-rules.ts). It does not change the HTTP status: a mail problem is alerted on by the
 * server monitor and by a keyword check on "mail":"ok", but the site itself is up and must not be restarted for it.
 */
export const dynamic = "force-dynamic";

const started = Date.now();

async function check<T>(fn: () => Promise<T>, ms = 3000): Promise<boolean> {
  try {
    await Promise.race([fn(), new Promise((_, no) => setTimeout(() => no(new Error("timeout")), ms))]);
    return true;
  } catch {
    return false;
  }
}

async function mail(ms = 4000): Promise<string> {
  try {
    return await Promise.race([emailHealth().then((h) => h.health), new Promise<string>((ok) => setTimeout(() => ok("unknown"), ms))]);
  } catch {
    return "unknown";
  }
}

async function report() {
  const [database, storage, mailStatus] = await Promise.all([
    check(() => db.$queryRaw`SELECT 1`),
    check(() => access(path.resolve(process.env.STORAGE_DIR ?? "./storage"), constants.R_OK | constants.W_OK)),
    mail(),
  ]);
  const ok = database && storage;
  return {
    ok,
    body: { status: ok ? "ok" : "error", database: database ? "ok" : "error", storage: storage ? "ok" : "error", mail: mailStatus, uptimeSeconds: Math.round((Date.now() - started) / 1000), time: new Date().toISOString() },
  };
}

const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

export async function GET() {
  const r = await report();
  return new Response(JSON.stringify(r.body), { status: r.ok ? 200 : 503, headers });
}

export async function HEAD() {
  const r = await report();
  return new Response(null, { status: r.ok ? 200 : 503, headers });
}

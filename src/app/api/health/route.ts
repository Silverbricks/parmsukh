import { access, constants } from "node:fs/promises";
import path from "node:path";
import { db } from "@/lib/db";

/**
 * Health check for uptime monitoring (UptimeRobot) and the server's own monitor script.
 * Reports only whether the app, the database and the document storage respond: no data, no settings, no secrets.
 * 200 + "status":"ok" when healthy; 503 + "status":"error" otherwise. Never cached.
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

async function report() {
  const [database, storage] = await Promise.all([
    check(() => db.$queryRaw`SELECT 1`),
    check(() => access(path.resolve(process.env.STORAGE_DIR ?? "./storage"), constants.R_OK | constants.W_OK)),
  ]);
  const ok = database && storage;
  return {
    ok,
    body: { status: ok ? "ok" : "error", database: database ? "ok" : "error", storage: storage ? "ok" : "error", uptimeSeconds: Math.round((Date.now() - started) / 1000), time: new Date().toISOString() },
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

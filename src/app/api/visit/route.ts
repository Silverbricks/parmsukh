// Growth Centre phase 6: first-party visit counts. Adds one to today's total for a public page. Nothing about the visitor
// is stored (no cookie, ID or IP address); private pages are refused, and Do Not Track / Global Privacy Control are honoured.
// The rate limit keeps each address to one count per page every 30 minutes; other sites cannot send counts.
import { NextResponse } from "next/server";
import { clientIpFrom, hit, limitMultiplier } from "@/lib/rate-limit";
import { countablePath, optedOut } from "@/lib/visit-rules";
import { recordVisit } from "@/lib/visits";

export async function POST(req: Request) {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return new NextResponse(null, { status: 403 });
  if (optedOut({ dnt: req.headers.get("dnt"), gpc: req.headers.get("sec-gpc") })) return new NextResponse(null, { status: 204 });
  const path = countablePath((await req.text().catch(() => "")).slice(0, 400));
  if (!path) return new NextResponse(null, { status: 400 });
  const ip = clientIpFrom(req.headers);
  if (hit("visitAll", ip, 120 * limitMultiplier(), 60 * 60_000) || hit("visit", `${ip}|${path}`, 1, 30 * 60_000)) return new NextResponse(null, { status: 204 });
  await recordVisit(path);
  return new NextResponse(null, { status: 204 });
}

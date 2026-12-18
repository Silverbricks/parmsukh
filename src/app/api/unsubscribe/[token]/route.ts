import { NextResponse } from "next/server";
import { audit } from "@/lib/audit";
import { readUnsubscribeToken, unsubscribe } from "@/lib/marketing";

export const dynamic = "force-dynamic";

/**
 * One-click unsubscribe (RFC 8058, P4): mail clients POST "List-Unsubscribe=One-Click" here. The signed token names the
 * address hash only. A GET (someone opening the link) goes to the confirmation page instead of unsubscribing, so link
 * scanners cannot unsubscribe anyone.
 */
export async function POST(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const hash = readUnsubscribeToken(token);
  if (!hash) return NextResponse.json({ error: "invalid" }, { status: 400 });
  await unsubscribe(hash, "ONE_CLICK");
  await audit(null, "MARKETING_UNSUBSCRIBED", "MarketingSuppression", undefined, { via: "one-click" });
  return NextResponse.json({ ok: true });
}

export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return NextResponse.redirect(new URL(`/unsubscribe/${encodeURIComponent(token)}`, req.url), 303);
}

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { consentReceipt } from "@/lib/story-receipt";

/** The patient's downloadable consent receipt, by the secret link from their email. */
export async function GET(req: Request) {
  const r = new URL(req.url).searchParams.get("r") ?? "";
  const c = /^[a-f0-9]{48}$/.test(r) ? await db.storyConsent.findUnique({ where: { receiptToken: r } }) : null;
  if (!c) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(await consentReceipt(c), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Content-Disposition": `attachment; filename="consent-${c.ref}.txt"`, "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" },
  });
}

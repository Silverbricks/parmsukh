import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { audit } from "@/lib/audit";
import { consentReceipt } from "@/lib/story-receipt";

/** Staff copy of a consent receipt (consent register: stories:source), audited. */
export async function GET(req: Request) {
  const s = await getSession();
  if (!s || !can(s.role, "stories:source")) return new NextResponse("Not found", { status: 404 });
  const c = await db.storyConsent.findUnique({ where: { id: new URL(req.url).searchParams.get("id") ?? "" } });
  if (!c) return new NextResponse("Not found", { status: 404 });
  await audit(s, "STORY_CONSENT_RECEIPT_VIEWED", "StoryConsent", c.id);
  return new NextResponse(await consentReceipt(c), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Content-Disposition": `attachment; filename="consent-${c.ref}.txt"`, "Cache-Control": "private, no-store" },
  });
}

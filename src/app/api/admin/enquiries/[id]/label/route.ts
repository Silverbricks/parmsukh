// Staff-only view of a label photo attached to a Knowledge Centre enquiry. Every view is audited.
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { readUpload } from "@/lib/files";
import { audit } from "@/lib/audit";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  if (!s || !can(s.role, "appointments:manage")) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const { id } = await params;
  const e = await db.enquiry.findUnique({ where: { id }, select: { id: true, labelFile: true, labelMime: true } });
  if (!e?.labelFile || !e.labelMime) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const buf = await readUpload(e.labelFile).catch(() => null);
  if (!buf) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await audit(s, "ENQUIRY_LABEL_VIEWED", "Enquiry", e.id);
  return new NextResponse(new Uint8Array(buf), {
    headers: { "Content-Type": e.labelMime, "Cache-Control": "private, no-store", "Content-Disposition": "inline", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; img-src 'self'" },
  });
}

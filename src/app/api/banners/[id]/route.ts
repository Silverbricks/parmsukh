// Public banner image: served only while the banner is switched on. Staff can preview any banner's image.
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { readUpload } from "@/lib/files";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const b = await db.banner.findUnique({ where: { id }, select: { imageFile: true, imageMime: true, active: true } });
  if (!b?.imageFile || !b.imageMime) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!b.active) {
    const s = await getSession();
    if (!s || !can(s.role, "content:edit")) return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const buf = await readUpload(b.imageFile).catch(() => null);
  if (!buf) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return new NextResponse(new Uint8Array(buf), {
    headers: { "Content-Type": b.imageMime, "Cache-Control": b.active ? "public, max-age=300" : "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; img-src 'self'" },
  });
}

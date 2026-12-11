// Anatomy diagram image: public only once the diagram and its page are published; content staff can preview drafts.
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { readUpload } from "@/lib/files";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await db.anatomyDiagram.findUnique({ where: { id }, select: { imageFile: true, imageMime: true, status: true, page: { select: { status: true } } } });
  if (!d?.imageFile || !d.imageMime) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const live = d.status === "PUBLISHED" && d.page.status === "PUBLISHED";
  if (!live) {
    const s = await getSession();
    if (!s || !can(s.role, "content:edit")) return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const buf = await readUpload(d.imageFile).catch(() => null);
  if (!buf) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return new NextResponse(new Uint8Array(buf), {
    headers: { "Content-Type": d.imageMime, "Cache-Control": live ? "public, max-age=300" : "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; img-src 'self'" },
  });
}

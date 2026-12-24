// Media library picture (public website images only; never patient photos). The address never changes when the
// picture is replaced; the version is in the ETag, and browsers re-check after 5 minutes.
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { readUpload } from "@/lib/files";
import { isMediaId } from "@/lib/media-rules";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!isMediaId(id)) return notFound();
  const a = await db.mediaAsset.findUnique({ where: { id }, select: { storedName: true, mime: true, version: true, kind: true, originalName: true } });
  if (!a) return notFound();
  const etag = `"${id}-${a.version}"`;
  // Public PDF documents (Addendum AD phase 6) are downloaded, never opened on this site, and sandboxed if they are.
  const doc: Record<string, string> = a.kind === "DOCUMENT" ? { "Content-Disposition": `attachment; filename="${(a.originalName || "document.pdf").replace(/[^\w.\- ]/g, "_")}"` } : {};
  const headers: Record<string, string> = { "Cache-Control": "public, max-age=300", ETag: etag, "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; img-src 'self'; sandbox", ...doc };
  if (req.headers.get("if-none-match") === etag) return new NextResponse(null, { status: 304, headers });
  const buf = await readUpload(a.storedName).catch(() => null);
  if (!buf) return notFound();
  return new NextResponse(new Uint8Array(buf), { headers: { ...headers, "Content-Type": a.mime } });
}

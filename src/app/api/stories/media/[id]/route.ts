import { NextResponse } from "next/server";
import { publicMediaOk } from "@/lib/stories";
import { readSealedUpload } from "@/lib/files";

/**
 * A photo, video or document of a PUBLISHED story. Served only while the story is live, the media was approved with it,
 * its metadata was checked and the patient's consent still covers that kind of media (re-checked on every request).
 * Never cached, so a withdrawal takes effect at once.
 */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const m = await publicMediaOk(id);
  if (!m) return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const buf = await readSealedUpload(m.storedName).catch(() => null);
  if (!buf) return new NextResponse("Unavailable", { status: 503 });
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": m.mime,
      "Content-Disposition": `${m.mime === "application/pdf" ? "attachment" : "inline"}; filename="story-${m.id}.${m.mime === "application/pdf" ? "pdf" : m.mime.split("/")[1]}"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}

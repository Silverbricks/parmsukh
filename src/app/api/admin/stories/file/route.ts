import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { audit } from "@/lib/audit";
import { readSealedUpload } from "@/lib/files";

/**
 * Restricted source files for staff (encrypted at rest; every view audited):
 *  - kind=submission: a patient's attachment (stories:source – identifying material)
 *  - kind=paper:      a signed paper consent form (stories:source)
 *  - kind=media:      a story's photo, video or document before publication (stories:edit or stories:privacy)
 *  - kind=case:       a privacy case attachment (privacy:cases)
 */
export async function GET(req: Request) {
  const s = await getSession();
  const q = new URL(req.url).searchParams;
  const kind = q.get("kind"), id = q.get("id") ?? "", n = Number(q.get("n") ?? 0);
  const deny = () => new NextResponse("Not found", { status: 404 });
  if (!s) return deny();
  let file: { storedName: string; mime: string } | null = null, entity = "", action = "";
  if (kind === "submission" && can(s.role, "stories:source")) {
    const sub = await db.storySubmission.findUnique({ where: { id } });
    file = sub ? (JSON.parse(sub.attachments) as { storedName: string; mime: string }[])[n] ?? null : null; entity = "StorySubmission"; action = "STORY_SOURCE_FILE_VIEWED";
  } else if (kind === "paper" && can(s.role, "stories:source")) {
    const c = await db.storyConsent.findUnique({ where: { id } });
    file = c?.paperDoc ? { storedName: c.paperDoc, mime: "application/pdf" } : null; entity = "StoryConsent"; action = "STORY_PAPER_CONSENT_VIEWED";
  } else if (kind === "media" && (can(s.role, "stories:edit") || can(s.role, "stories:privacy"))) {
    const m = await db.storyMedia.findUnique({ where: { id } });
    file = m ? { storedName: m.storedName, mime: m.mime } : null; entity = "StoryMedia"; action = "STORY_MEDIA_VIEWED";
  } else if (kind === "case" && can(s.role, "privacy:cases")) {
    const c = await db.privacyCase.findUnique({ where: { id } });
    file = c ? (JSON.parse(c.attachments) as { storedName: string; mime: string }[])[n] ?? null : null; entity = "PrivacyCase"; action = "PRIVACY_CASE_FILE_VIEWED";
  }
  if (!file) return deny();
  const buf = await readSealedUpload(file.storedName).catch(() => null);
  if (!buf) return new NextResponse("Unavailable", { status: 503 });
  // A paper form may be an image or a PDF; sniff the real type rather than trusting the stored label.
  const mime = buf.subarray(0, 4).toString("latin1") === "%PDF" ? "application/pdf" : buf[0] === 0xff && buf[1] === 0xd8 ? "image/jpeg"
    : buf.subarray(1, 4).toString("latin1") === "PNG" ? "image/png" : buf.subarray(8, 12).toString("latin1") === "WEBP" ? "image/webp"
    : buf.subarray(4, 8).toString("latin1") === "ftyp" ? "video/mp4" : "application/octet-stream";
  await audit(s, action, entity, id, { n });
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": mime,
      "Content-Disposition": `${mime.startsWith("image/") || mime === "video/mp4" ? "inline" : "attachment"}; filename="${kind}-${id}.${mime.split("/")[1] ?? "bin"}"`,
      "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
    },
  });
}

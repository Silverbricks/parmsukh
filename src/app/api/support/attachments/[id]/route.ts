import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can } from "@/lib/rbac";
import { readSealedUpload } from "@/lib/files";
import { openText } from "@/lib/secure-data";

/**
 * Support attachments (Addendum AD phase 5), decrypted on the way out. Allowed: the member who owns the conversation
 * (never an attachment on an internal note) and staff with support:manage (audited). Anyone else gets "not found".
 */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getSession();
  if (!s) return new NextResponse("Unauthorised", { status: 401 });
  const me = await db.user.findUnique({ where: { id: s.uid }, select: { active: true } });
  if (!me?.active) return new NextResponse("Unauthorised", { status: 401 });
  const a = await db.supportAttachment.findUnique({ where: { id }, include: { message: { select: { internal: true, conversation: { select: { id: true, ref: true, userId: true } } } } } });
  if (!a) return new NextResponse("Not found", { status: 404 });
  const conv = a.message.conversation;
  const staff = s.role !== "PATIENT" && can(s.role, "support:manage");
  const owner = s.role === "PATIENT" && conv.userId === s.uid && !a.message.internal;
  if (!staff && !owner) {
    if (s.role !== "PATIENT") await audit(s, "SUPPORT_ATTACHMENT_DENIED", "SupportConversation", conv.id, { ref: conv.ref, attachment: id });
    return new NextResponse("Not found", { status: 404 });
  }
  const buf = await readSealedUpload(a.storedName).catch(() => null);
  if (!buf) return new NextResponse("Unavailable", { status: 503 });
  if (staff) await audit(s, "SUPPORT_ATTACHMENT_VIEWED", "SupportConversation", conv.id, { ref: conv.ref, attachment: id });
  const name = (openText(a.fileNameEnc) || "attachment").replace(/[\r\n"]/g, "_");
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": a.mime,
      // PDFs are downloaded, never opened on this site, so a crafted PDF cannot act as the signed-in person here.
      "Content-Disposition": `${a.mime === "application/pdf" ? "attachment" : "inline"}; filename="${name.replace(/[^\w.\- ]/g, "_")}"; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
    },
  });
}

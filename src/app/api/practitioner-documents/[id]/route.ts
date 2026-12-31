import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { readSealedUpload, readUpload } from "@/lib/files";
import { audit } from "@/lib/audit";

// Practitioner verification documents: only the practitioner who uploaded them and staff who verify practitioners.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getSession();
  if (!s) return new NextResponse("Unauthorised", { status: 401 });
  const doc = await db.practitionerDocument.findUnique({ where: { id }, include: { doctor: { select: { userId: true } } } });
  if (!doc) return new NextResponse("Not found", { status: 404 });
  const allowed = doc.doctor.userId === s.uid || can(s.role, "doctors:manage") || can(s.role, "practitioners:verify");
  if (!allowed) {
    await audit(s, "PRACTITIONER_DOCUMENT_ACCESS_DENIED", "PractitionerDocument", id);
    return new NextResponse("Forbidden", { status: 403 });
  }
  await audit(s, "PRACTITIONER_DOCUMENT_VIEW", "PractitionerDocument", id);
  // Sealed since 31 Dec 2026 (".enc"); older plain files are still read as they are.
  const buf = await (doc.storedName.endsWith(".enc") ? readSealedUpload(doc.storedName) : readUpload(doc.storedName)).catch(() => null);
  if (!buf) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": doc.mimeType,
      // PDFs are downloaded, not opened on this site, so a practitioner's crafted PDF can never act as the reviewing admin.
      "Content-Disposition": `${doc.mimeType === "application/pdf" ? "attachment" : "inline"}; filename="${doc.fileName.replace(/[^\w.\- ]/g, "_")}"; filename*=UTF-8''${encodeURIComponent(doc.fileName)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { readUpload } from "@/lib/files";
import { audit } from "@/lib/audit";

// Practitioner verification documents: only the practitioner who uploaded them and staff who verify practitioners.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getSession();
  if (!s) return new NextResponse("Unauthorised", { status: 401 });
  const doc = await db.practitionerDocument.findUnique({ where: { id }, include: { doctor: { select: { userId: true } } } });
  if (!doc) return new NextResponse("Not found", { status: 404 });
  const allowed = doc.doctor.userId === s.uid || can(s.role, "doctors:manage");
  if (!allowed) {
    await audit(s, "PRACTITIONER_DOCUMENT_ACCESS_DENIED", "PractitionerDocument", id);
    return new NextResponse("Forbidden", { status: 403 });
  }
  await audit(s, "PRACTITIONER_DOCUMENT_VIEW", "PractitionerDocument", id);
  const buf = await readUpload(doc.storedName);
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": doc.mimeType,
      "Content-Disposition": `inline; filename="${doc.fileName.replace(/"/g, "")}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

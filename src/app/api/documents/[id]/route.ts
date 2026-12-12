import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { readUpload } from "@/lib/files";
import { audit } from "@/lib/audit";

// Files a patient uploaded before v1.3 (clinical records are no longer kept or shared with practitioners).
// Only the patient themself can download their own earlier files.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getSession();
  if (!s) return new NextResponse("Unauthorised", { status: 401 });
  const doc = await db.patientDocument.findUnique({ where: { id }, include: { patient: true } });
  if (!doc) return new NextResponse("Not found", { status: 404 });

  const allowed = s.role === "PATIENT" && doc.patient.userId === s.uid;
  if (!allowed) {
    await audit(s, "DOCUMENT_ACCESS_DENIED", "PatientDocument", id);
    return new NextResponse("Forbidden", { status: 403 });
  }
  await audit(s, "DOCUMENT_VIEW", "PatientDocument", id, { patientId: doc.patientId });
  const buf = await readUpload(doc.storedName);
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": doc.mimeType,
      // PDFs are downloaded, not opened on this site, so a crafted PDF can never act as the signed-in user here.
      "Content-Disposition": `${doc.mimeType === "application/pdf" ? "attachment" : "inline"}; filename="${doc.fileName.replace(/[^\w.\- ]/g, "_")}"; filename*=UTF-8''${encodeURIComponent(doc.fileName)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

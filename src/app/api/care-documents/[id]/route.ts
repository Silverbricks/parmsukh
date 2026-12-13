import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { activeGrant, isTreating } from "@/lib/clinical-access";
import { consentsFor } from "@/lib/clinical-record";
import { documentVisibleToDoctor } from "@/lib/clinical-rules";
import { hasPermission } from "@/lib/practitioner-rules";
import { readSealedUpload } from "@/lib/files";
import { openText } from "@/lib/secure-data";

/**
 * Encrypted patient documents. Allowed: the patient; a treating practitioner holding the documents permission with
 * current treatment consent (other practitioners' uploads need record-sharing consent); a Super Admin with an open
 * break-glass grant. Every view and refusal is audited against the patient, so the patient can see who opened what.
 */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getSession();
  if (!s) return new NextResponse("Unauthorised", { status: 401 });
  const doc = await db.careDocument.findUnique({ where: { id }, });
  if (!doc) return new NextResponse("Not found", { status: 404 });
  const patient = await db.patient.findUnique({ where: { id: doc.patientId }, select: { userId: true } });
  let allowed = false, breakGlass = false;
  if (s.role === "PATIENT") allowed = patient?.userId === s.uid;
  else if (s.role === "DOCTOR") {
    const d = await db.doctor.findUnique({ where: { userId: s.uid } });
    if (d?.active && hasPermission(d, "PATIENT_DOCUMENTS") && (await isTreating(d.id, doc.patientId))) {
      const c = await consentsFor(doc.patientId);
      allowed = c.treatment.current && documentVisibleToDoctor(doc.doctorId, d.id, c.sharing.granted);
    }
  } else if (s.role === "SUPER_ADMIN") allowed = breakGlass = !!(await activeGrant(s.uid, doc.patientId));
  if (!allowed) {
    await audit(s, "CLINICAL_DOCUMENT_DENIED", "Patient", doc.patientId, { document: id });
    return new NextResponse("Not found", { status: 404 });
  }
  const buf = await readSealedUpload(doc.storedName);
  if (!buf) return new NextResponse("Unavailable", { status: 503 });
  await audit(s, "CLINICAL_DOCUMENT_VIEW", "Patient", doc.patientId, { document: id, ...(breakGlass ? { breakGlass: true } : {}) });
  const name = openText(doc.fileNameEnc) || "document";
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": doc.mimeType,
      // PDFs are downloaded, not opened on this site, so a crafted PDF can never act as the signed-in user here.
      "Content-Disposition": `${doc.mimeType === "application/pdf" ? "attachment" : "inline"}; filename="${name.replace(/[^\w.\- ]/g, "_")}"; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

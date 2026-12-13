"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { clinicalAudit, requireClinical } from "@/lib/clinical-access";
import { consentsFor } from "@/lib/clinical-record";
import { documentVisibleToDoctor, isCareDocCategory } from "@/lib/clinical-rules";
import { healthDataReady, sealText } from "@/lib/secure-data";
import { storeSealedUpload } from "@/lib/files";
import { str } from "@/lib/format";
import { getT } from "@/i18n/server";
import type { FormState } from "./auth";

/**
 * Patient documents (reports, images, referrals). Uploaded by the patient for themself, or by a treating practitioner
 * with the documents permission and current treatment consent. Files and titles are encrypted. A new version replaces
 * an earlier document (the earlier one is kept, marked replaced). Nothing is deleted here.
 */
export async function uploadCareDocument(_: FormState, fd: FormData): Promise<FormState> {
  const t = await getT();
  const s = await getSession();
  if (!s) return { error: t("clinical.err.unknown") };
  if (!healthDataReady()) return { error: t("clinical.docs.err.unavailable") };
  let patientId = "", doctorId: string | null = null;
  let done: (meta: Record<string, unknown>) => Promise<void>;
  if (s.role === "PATIENT") {
    const p = await db.patient.findUnique({ where: { userId: s.uid }, select: { id: true } });
    if (!p) return { error: t("clinical.err.unknown") };
    patientId = p.id;
    done = (meta) => audit(s, "CARE_DOCUMENT_UPLOAD", "Patient", patientId, meta);
  } else {
    patientId = str(fd, "patientId");
    const actor = await requireClinical(patientId, "PATIENT_DOCUMENTS", "practitioner");
    if (!(await consentsFor(patientId)).treatment.current) return { error: t("clinical.err.needConsent") };
    doctorId = actor.doctor!.id;
    done = (meta) => clinicalAudit(actor, "DOCUMENT_UPLOAD", patientId, meta);
  }
  const category = str(fd, "category"), title = str(fd, "title").slice(0, 200);
  if (!isCareDocCategory(category)) return { error: t("clinical.docs.err.category") };
  if (title.length < 2) return { error: t("clinical.docs.err.title") };
  let previous: { id: string; version: number } | null = null;
  if (str(fd, "previousId")) {
    const prev = await db.careDocument.findFirst({ where: { id: str(fd, "previousId"), patientId, replaced: false } });
    if (!prev) return { error: t("clinical.err.unknown") };
    if (doctorId && !documentVisibleToDoctor(prev.doctorId, doctorId, (await consentsFor(patientId)).sharing.granted)) return { error: t("clinical.err.unknown") };
    previous = prev;
  }
  const file = fd.get("file");
  const stored = await storeSealedUpload(file instanceof File ? file : null);
  if ("error" in stored) return { error: t(`clinical.docs.err.${stored.error}`) };
  const doc = await db.$transaction(async (tx) => {
    if (previous) await tx.careDocument.update({ where: { id: previous.id }, data: { replaced: true } });
    return tx.careDocument.create({
      data: { patientId, category, titleEnc: sealText(title), fileNameEnc: sealText(stored.fileName), storedName: stored.storedName, mimeType: stored.mime, sizeBytes: stored.size,
        uploadedById: s.uid, uploaderRole: s.role, doctorId, version: (previous?.version ?? 0) + 1, previousId: previous?.id ?? null },
    });
  });
  await done({ document: doc.id, version: doc.version, category });
  revalidatePath("/account/care");
  if (doctorId) revalidatePath(`/practitioner/patients/${patientId}`);
  return { ok: true, message: t("clinical.msg.docUploaded") };
}

import "server-only";
import { db } from "./db";
import { audit } from "./audit";
import { removeStoredFile, type RemovalResult } from "./file-removal";
import type { SessionPayload } from "./session";

type By = Pick<SessionPayload, "uid" | "role"> | null;

/**
 * The one delete path for practitioner documents (Workstream 4). The caller has already checked permission; `doctorId`
 * limits the delete to that practitioner's own documents. The record goes first, then its file (through the shared
 * removal path, which never removes a file another record still uses), then the audit entry.
 */
export async function deletePractitionerDocument(id: string, opts: { doctorId?: string; by: By }): Promise<RemovalResult | null> {
  const doc = await db.practitionerDocument.findFirst({ where: { id, ...(opts.doctorId ? { doctorId: opts.doctorId } : {}) } });
  if (!doc) return null;
  const r = await db.practitionerDocument.deleteMany({ where: { id: doc.id } });
  if (!r.count) return null;
  const file = await removeStoredFile(doc.storedName, "PRACTITIONER_DOCUMENT_DELETED");
  await audit(opts.by, "PRACTITIONER_DOCUMENT_DELETED", "PractitionerDocument", doc.id, { file });
  return file;
}

/** Before a practitioner is deleted: their documents go through the same path, not the database cascade. */
export async function deletePractitionerFiles(doctorId: string, by: By) {
  const docs = await db.practitionerDocument.findMany({ where: { doctorId }, select: { id: true } });
  for (const d of docs) await deletePractitionerDocument(d.id, { doctorId, by });
  return docs.length;
}

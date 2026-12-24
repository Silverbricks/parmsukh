import "server-only";
import { db } from "./db";
import { audit } from "./audit";
import { healthDataReady, openText, sealText } from "./secure-data";
import { removeUpload, sniff, storeSealedUpload } from "./files";
import { attachmentProblem, dueForDeletion, MAX_FILES, parseRetention, RETENTION_DEFAULT } from "./support-rules";

/**
 * Support conversations (Addendum AD phase 5, owner decision AD01). Health questions are allowed, so every subject,
 * message body and attachment (and its file name) is encrypted with the health-data key before it is stored; without the
 * key the module refuses new messages rather than storing them in clear (AD-M6). Nothing here is ever sent to an AI
 * provider or used for training (AD-M9). Emails and notifications say only that there is a new reply (AD-M5).
 */

export const RETENTION_KEY = "support.retention_days";
export async function retentionDays(): Promise<number> {
  const row = await db.clinicSetting.findUnique({ where: { key: RETENTION_KEY } }).catch(() => null);
  return row ? parseRetention(row.value) : RETENTION_DEFAULT;
}

export const supportReady = () => healthDataReady();

/** Checks and stores up to three attachments, encrypted. Nothing is stored if any of them is refused. */
export async function storeAttachments(files: File[]): Promise<{ error: string } | { stored: { storedName: string; mime: string; size: number; fileName: string }[] }> {
  const real = files.filter((f) => f && typeof f === "object" && f.size > 0);
  if (real.length > MAX_FILES) return { error: "tooManyFiles" };
  for (const f of real) {
    const head = Buffer.from(await f.slice(0, 16).arrayBuffer());
    const problem = attachmentProblem(f.size, sniff(head));
    if (problem) return { error: problem };
  }
  const stored: { storedName: string; mime: string; size: number; fileName: string }[] = [];
  for (const f of real) {
    const r = await storeSealedUpload(f);
    if ("error" in r) { for (const s of stored) await removeUpload(s.storedName); return { error: r.error === "badType" ? "badType" : "tooLarge" }; }
    stored.push({ storedName: r.storedName, mime: r.mime, size: r.size, fileName: r.fileName });
  }
  return { stored };
}

/** Writes a message with its attachments (already stored) in one transaction. */
export async function writeMessage(conversationId: string, m: { author: "MEMBER" | "STAFF"; authorUserId: string; body: string; internal: boolean }, files: { storedName: string; mime: string; size: number; fileName: string }[]) {
  return db.supportMessage.create({
    data: {
      conversationId, author: m.author, authorUserId: m.authorUserId, internal: m.internal, bodyEnc: sealText(m.body),
      attachments: { create: files.map((f) => ({ storedName: f.storedName, mime: f.mime, size: f.size, fileNameEnc: sealText(f.fileName) })) },
    },
  });
}

export type OpenedMessage = { id: string; author: string; authorUserId: string | null; internal: boolean; body: string; createdAt: Date; readAt: Date | null; attachments: { id: string; name: string; mime: string; size: number }[] };

/** Decrypts a conversation's messages for display. Members never receive internal notes (filtered in the query). */
export async function openMessages(conversationId: string, forMember: boolean): Promise<OpenedMessage[]> {
  const rows = await db.supportMessage.findMany({
    where: { conversationId, ...(forMember ? { internal: false } : {}) }, orderBy: { createdAt: "asc" }, include: { attachments: true },
  });
  return rows.map((m) => ({
    id: m.id, author: m.author, authorUserId: m.authorUserId, internal: m.internal, body: openText(m.bodyEnc) ?? "", createdAt: m.createdAt, readAt: m.readAt,
    attachments: m.attachments.map((a) => ({ id: a.id, name: openText(a.fileNameEnc) || "attachment", mime: a.mime, size: a.size })),
  }));
}

export const openSubject = (enc: string) => openText(enc) ?? "";

/**
 * AD-M8: deletes closed conversations past the retention period (never one on legal hold): messages, attachments and
 * their encrypted files. The audit log keeps only that the conversation existed (its reference) and its dates.
 */
export async function purgeExpiredSupport(now = new Date()) {
  const days = await retentionDays();
  const cutoff = new Date(now.getTime() - days * 864e5);
  const due = await db.supportConversation.findMany({
    where: { status: "CLOSED", legalHold: false, closedAt: { lte: cutoff } },
    select: { id: true, ref: true, status: true, closedAt: true, legalHold: true, createdAt: true }, take: 200,
  });
  let deleted = 0;
  for (const c of due) {
    if (!dueForDeletion({ ...c, deletedAt: null }, days, now)) continue;
    const files = await db.supportAttachment.findMany({ where: { message: { conversationId: c.id } }, select: { storedName: true } });
    // Guarded: a legal hold placed a moment ago, or a reopen, wins.
    const r = await db.supportConversation.deleteMany({ where: { id: c.id, status: "CLOSED", legalHold: false } });
    if (!r.count) continue;
    for (const f of files) await removeUpload(f.storedName);
    await audit(null, "SUPPORT_CONVERSATION_DELETED", "SupportConversation", c.id, { ref: c.ref, openedAt: c.createdAt.toISOString(), closedAt: c.closedAt?.toISOString(), deletedAt: now.toISOString(), retentionDays: days });
    deleted++;
  }
  return { deleted, retentionDays: days };
}

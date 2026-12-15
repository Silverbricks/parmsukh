import "server-only";
import { db } from "./db";
import { pickRevision, type RevisionEntity } from "./revision-fields";

type Row = Record<string, unknown> & { id: string; version: number; status: string; authorId?: string | null; authorName?: string };

/**
 * Keep the current state (with the person who wrote that state) of a row as a previous version before it is changed (CMS Phase 0). Identical consecutive
 * snapshots are skipped, so saving without changes does not fill the history.
 */
export async function saveRevision(entity: RevisionEntity, row: Row, by: { uid: string; name: string }, reason: "EDIT" | "RESTORE" = "EDIT") {
  const data = JSON.stringify(pickRevision(entity, row));
  const last = await db.contentRevision.findFirst({ where: { entity, entityId: row.id }, orderBy: { createdAt: "desc" }, select: { data: true } });
  if (last?.data === data) return;
  await db.contentRevision.create({ data: { entity, entityId: row.id, version: row.version, status: row.status, data, userId: row.authorId ?? by.uid, userName: row.authorName || by.name, reason } });
}

export const listRevisions = (entity: RevisionEntity, entityId: string) =>
  db.contentRevision.findMany({ where: { entity, entityId }, orderBy: { createdAt: "desc" }, take: 50 });

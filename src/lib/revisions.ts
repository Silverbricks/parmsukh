import "server-only";
import { db } from "./db";
import { pickRevision, type RevisionEntity } from "./revision-fields";

type Row = Record<string, unknown> & { id: string; version: number; status: string; authorId?: string | null; authorName?: string };

/**
 * Keep the current state of a row as a previous version before it is changed (CMS Phase 0). Each version records who
 * wrote that text (userId/userName: the row's author) and whose action kept it (savedBy: the person saving over it or
 * restoring another version). Identical consecutive snapshots from ordinary saves are skipped, so saving without changes
 * does not fill the history; a restore is always recorded, so the history shows every restore with its person and time.
 */
export async function saveRevision(
  entity: RevisionEntity, row: Row, by: { uid: string; name: string }, reason: "EDIT" | "RESTORE" = "EDIT", restoredFromId?: string,
) {
  const data = JSON.stringify(pickRevision(entity, row));
  if (reason === "EDIT") {
    const last = await db.contentRevision.findFirst({ where: { entity, entityId: row.id }, orderBy: { createdAt: "desc" }, select: { data: true } });
    if (last?.data === data) return;
  }
  await db.contentRevision.create({
    data: {
      entity, entityId: row.id, version: row.version, status: row.status, data,
      userId: row.authorId ?? null, userName: row.authorName ?? "", savedById: by.uid, savedByName: by.name, reason,
      restoredFromId: reason === "RESTORE" ? restoredFromId ?? null : null,
    },
  });
}

export const listRevisions = (entity: RevisionEntity, entityId: string) =>
  db.contentRevision.findMany({ where: { entity, entityId }, orderBy: { createdAt: "desc" }, take: 50 });

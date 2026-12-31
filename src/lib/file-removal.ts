import "server-only";
import path from "path";
import { mkdir, readFile, readdir, rename, stat, unlink, writeFile } from "fs/promises";
import { db } from "./db";
import { audit } from "./audit";
import { STORED_NAME, dequeue, enqueue, errorCode, isOrphanCandidate, parseQueue, referenceNeedle, type QueuedRemoval } from "./file-removal-rules";

/**
 * The one way to remove a stored file (PBS-SRS-REMEDIATION-001 Workstream 4). Before any removal it checks that no
 * record anywhere still mentions the file; a failed removal is queued (storage folder, `.file-removal-queue.json`),
 * shown to staff in Admin › Settings and retried hourly. The orphan report only reports: it never removes anything.
 */
const DIR = path.resolve(process.env.STORAGE_DIR ?? "./storage");
const QUEUE = path.join(DIR, ".file-removal-queue.json");
const REPORT = path.join(DIR, ".orphan-report.json");

// One removal or retry at a time in this process, so the queue file is never written by two of them at once.
let chain: Promise<unknown> = Promise.resolve();
function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn);
  chain = run.catch(() => undefined);
  return run;
}

async function loadQueue(): Promise<QueuedRemoval[]> {
  return parseQueue(await readFile(QUEUE, "utf8").catch(() => null));
}
async function saveQueue(list: QueuedRemoval[]) {
  await mkdir(DIR, { recursive: true });
  await writeFile(`${QUEUE}.tmp`, JSON.stringify(list, null, 1));
  await rename(`${QUEUE}.tmp`, QUEUE);
}

// Every text column of every table, except the audit log (a log entry is history, not a use of the file).
let textColumns: [string, string][] | null = null;
const q = (s: string) => s.replace(/"/g, '""');
async function columns() {
  if (textColumns) return textColumns;
  const tables = await db.$queryRawUnsafe<{ name: string }[]>("SELECT name FROM sqlite_master WHERE type = 'table'");
  const out: [string, string][] = [];
  for (const { name } of tables) {
    if (name.startsWith("sqlite_") || name.startsWith("_prisma") || name === "AuditLog") continue;
    const cols = await db.$queryRawUnsafe<{ name: string; type: string }[]>(`PRAGMA table_info("${q(name)}")`);
    for (const c of cols) if (/TEXT|CHAR|CLOB/i.test(c.type)) out.push([name, c.name]);
  }
  return (textColumns = out);
}

/** How many columns, across all tables, still mention this stored file. */
export async function referencesTo(storedName: string): Promise<number> {
  const needle = referenceNeedle(storedName);
  let n = 0;
  for (const [t, c] of await columns()) {
    const rows = await db.$queryRawUnsafe<unknown[]>(`SELECT 1 FROM "${q(t)}" WHERE "${q(c)}" LIKE ? LIMIT 1`, needle);
    if (rows.length) n++;
  }
  return n;
}

export type RemovalResult = "removed" | "missing" | "referenced" | "queued";

/** Removes a stored file once its record is gone. Call it after the record has been deleted. */
export async function removeStoredFile(storedName: string, reason: string): Promise<RemovalResult> {
  if (!STORED_NAME.test(storedName)) return "missing";
  return locked(async () => {
    if (await referencesTo(storedName)) {
      await audit(null, "FILE_REMOVAL_SKIPPED_REFERENCED", "StoredFile", storedName, { reason });
      return "referenced";
    }
    try {
      await unlink(path.join(DIR, storedName));
      return "removed";
    } catch (e) {
      const code = errorCode(e);
      if (code === "ENOENT") return "missing";
      await saveQueue(enqueue(await loadQueue(), storedName, reason, code, new Date()));
      console.error(`[files] A file removal failed (${code}); it is queued for retry.`);
      await audit(null, "FILE_REMOVAL_QUEUED", "StoredFile", storedName, { reason, error: code });
      return "queued";
    }
  });
}

/** Retries every queued removal (hourly, and from Admin › Settings). A file now referenced again is left alone. */
export async function retryQueuedRemovals() {
  return locked(async () => {
    let list = await loadQueue();
    const before = list.length;
    let removed = 0, kept = 0;
    for (const e of [...list]) {
      if (await referencesTo(e.name)) {
        list = dequeue(list, e.name); kept++;
        await audit(null, "FILE_REMOVAL_SKIPPED_REFERENCED", "StoredFile", e.name, { reason: e.reason });
        continue;
      }
      try {
        await unlink(path.join(DIR, e.name));
        list = dequeue(list, e.name); removed++;
        await audit(null, "FILE_REMOVAL_DONE", "StoredFile", e.name, { reason: e.reason, attempts: e.attempts + 1 });
      } catch (err) {
        const code = errorCode(err);
        if (code === "ENOENT") { list = dequeue(list, e.name); removed++; }
        else list = enqueue(list, e.name, e.reason, code, new Date());
      }
    }
    if (before || list.length) await saveQueue(list);
    return { removed, kept, waiting: list.length };
  });
}

export const queuedRemovals = () => loadQueue();

export type OrphanReport = { at: string; files: number; orphanCount: number; orphans: { name: string; ageDays: number; bytes: number }[] };

/**
 * Lists stored files older than 7 days that no record mentions. Report only: removal is switched on only after the
 * owner has reviewed the first reports (Workstream 4).
 */
export async function runOrphanReport(): Promise<OrphanReport> {
  const now = Date.now();
  const names = (await readdir(DIR).catch(() => [] as string[])).filter((n) => STORED_NAME.test(n));
  const orphans: OrphanReport["orphans"] = [];
  for (const n of names) {
    const st = await stat(path.join(DIR, n)).catch(() => null);
    if (!st || !st.isFile() || !isOrphanCandidate(n, st.mtimeMs, now)) continue;
    if (!(await referencesTo(n))) orphans.push({ name: n, ageDays: Math.floor((now - st.mtimeMs) / 86_400_000), bytes: st.size });
  }
  const report: OrphanReport = { at: new Date(now).toISOString(), files: names.length, orphanCount: orphans.length, orphans: orphans.slice(0, 200) };
  await mkdir(DIR, { recursive: true });
  await writeFile(REPORT, JSON.stringify(report, null, 1));
  return report;
}

export async function lastOrphanReport(): Promise<OrphanReport | null> {
  try {
    const r = JSON.parse(await readFile(REPORT, "utf8")) as OrphanReport;
    return typeof r?.at === "string" && Array.isArray(r.orphans) ? r : null;
  } catch {
    return null;
  }
}

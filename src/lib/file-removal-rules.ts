/**
 * Stored-file removal (PBS-SRS-REMEDIATION-001 Workstream 4, RR-7): the rules, kept free of server imports so they can
 * be unit-tested. A stored file is removed only through src/lib/file-removal.ts. A failed removal is queued with its
 * error code (never a path or a person's details) and retried; a file that any record still mentions is never removed.
 */

/** Names the storage folder uses: 32 random hex characters and a known extension. Anything else is never touched. */
export const STORED_NAME = /^[a-f0-9]{32}\.(pdf|jpg|png|webp|enc)$/;

/** Files younger than this are never reported as orphans (an upload may be in progress or awaiting its record). */
export const ORPHAN_MIN_AGE_DAYS = 7;

export type QueuedRemoval = { name: string; reason: string; error: string; firstAt: string; lastAt: string; attempts: number };

const isEntry = (x: unknown): x is QueuedRemoval => {
  const e = x as QueuedRemoval;
  return !!e && typeof e === "object" && typeof e.name === "string" && STORED_NAME.test(e.name)
    && typeof e.attempts === "number" && Number.isFinite(e.attempts) && typeof e.firstAt === "string" && typeof e.lastAt === "string";
};

/** The queue file's contents; anything unreadable or malformed is dropped rather than trusted. */
export function parseQueue(text: string | null | undefined): QueuedRemoval[] {
  if (!text) return [];
  try {
    const v = JSON.parse(text);
    return Array.isArray(v) ? v.filter(isEntry).map((e) => ({ ...e, reason: String(e.reason ?? "").slice(0, 60), error: String(e.error ?? "").slice(0, 40) })) : [];
  } catch {
    return [];
  }
}

/** Adds a failed removal, or counts another failed attempt for a name already queued. */
export function enqueue(list: QueuedRemoval[], name: string, reason: string, error: string, now: Date): QueuedRemoval[] {
  if (!STORED_NAME.test(name)) return list;
  const at = now.toISOString();
  const found = list.find((e) => e.name === name);
  if (found) return list.map((e) => (e.name === name ? { ...e, error: error.slice(0, 40), lastAt: at, attempts: e.attempts + 1 } : e));
  return [...list, { name, reason: reason.slice(0, 60), error: error.slice(0, 40), firstAt: at, lastAt: at, attempts: 1 }];
}

export const dequeue = (list: QueuedRemoval[], name: string) => list.filter((e) => e.name !== name);

/** The error's code (EPERM, EBUSY…) only: messages can contain paths. */
export function errorCode(e: unknown): string {
  const code = e && typeof e === "object" && "code" in e ? String((e as { code: unknown }).code) : "";
  return /^[A-Z0-9_]{2,40}$/.test(code) ? code : "UNKNOWN";
}

/** A stored file old enough to be reported if nothing refers to it. */
export const isOrphanCandidate = (name: string, mtimeMs: number, nowMs: number) =>
  STORED_NAME.test(name) && nowMs - mtimeMs >= ORPHAN_MIN_AGE_DAYS * 86_400_000;

/** What a reference search looks for: the random 32-character part, so a reference without the extension still counts. */
export const referenceNeedle = (name: string) => {
  if (!STORED_NAME.test(name)) throw new Error("bad name");
  return `%${name.slice(0, 32)}%`;
};

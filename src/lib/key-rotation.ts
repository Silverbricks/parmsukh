import { emailLookupHashWith, lookupHashWith, openBytesWith, openTextWith, sealBytesWith, sealTextWith } from "./secure-data";

/**
 * HEALTH_DATA_KEY rotation (PBS-SRS-REMEDIATION-001 WS3 item 3; procedure in ops/KEY-ROTATION.md). Pure functions:
 * the runner (scripts/rotate-health-key.ts) reads and writes the database and files. Sealed values identify
 * themselves ("v1:<iv>:<tag>:<data>"); anything that looks sealed but does not open with either key fails its
 * authentication tag and is left exactly as it is (and counted), so nothing is ever corrupted.
 */
export const SEALED_VALUE = /v1:[A-Za-z0-9_-]{16}:[A-Za-z0-9_-]{22}:[A-Za-z0-9_-]*/g;

export type Tally = { resealed: number; alreadyNew: number; unopenable: number };
export const emptyTally = (): Tally => ({ resealed: 0, alreadyNew: 0, unopenable: 0 });
export const addTally = (a: Tally, b: Tally): Tally => ({ resealed: a.resealed + b.resealed, alreadyNew: a.alreadyNew + b.alreadyNew, unopenable: a.unopenable + b.unopenable });

/** Re-seals every sealed value inside a text (whole column values and values embedded in JSON alike). */
export function rewriteSealedText(text: string, oldKey: Buffer, newKey: Buffer): { text: string; tally: Tally } {
  const tally = emptyTally();
  const out = text.replace(SEALED_VALUE, (m) => {
    if (openTextWith(newKey, m) !== null) { tally.alreadyNew++; return m; }
    const plain = openTextWith(oldKey, m);
    if (plain === null) { tally.unopenable++; return m; }
    tally.resealed++;
    return sealTextWith(newKey, plain);
  });
  return { text: out, tally };
}

/** Checks that every sealed value inside a text opens with the new key. */
export function checkSealedText(text: string, newKey: Buffer): { ok: number; failed: number } {
  let ok = 0, failed = 0;
  for (const m of text.match(SEALED_VALUE) ?? []) { if (openTextWith(newKey, m) !== null) ok++; else failed++; }
  return { ok, failed };
}

export const isSealedFile = (buf: Buffer) => buf.length >= 32 && buf.subarray(0, 4).toString("latin1") === "PSF1";

/** A sealed file under the new key, or why not. */
export function rewriteSealedFile(buf: Buffer, oldKey: Buffer, newKey: Buffer): { status: "resealed"; buf: Buffer } | { status: "alreadyNew" | "unopenable" | "notSealed" } {
  if (!isSealedFile(buf)) return { status: "notSealed" };
  if (openBytesWith(newKey, buf) !== null) return { status: "alreadyNew" };
  const plain = openBytesWith(oldKey, buf);
  if (plain === null) return { status: "unopenable" };
  return { status: "resealed", buf: sealBytesWith(newKey, plain) };
}

/**
 * The keyed lookup columns. Each is recomputed from its own sealed source value in the same row. A new use of
 * emailLookupHash or lookupHash must be added here (a unit test checks that every call site is covered).
 */
export const LOOKUP_COLUMNS = [
  { table: "PrivateEnquiry", hash: "emailHash", source: "emailEnc", compute: (key: Buffer, v: string) => emailLookupHashWith(key, v) },
  { table: "PushSubscription", hash: "endpointHash", source: "endpointEnc", compute: (key: Buffer, v: string) => lookupHashWith(key, "push", v) },
] as const;

/** Decides a lookup value's new form, from the row's sealed source opened with either key. */
export function rewriteLookup(stored: string, sourceSealed: string, compute: (key: Buffer, v: string) => string, oldKey: Buffer, newKey: Buffer):
  { status: "empty" | "alreadyNew" | "unopenable" | "mismatch" } | { status: "recomputed"; value: string } {
  if (!stored || !sourceSealed) return { status: "empty" };
  const plain = openTextWith(newKey, sourceSealed) ?? openTextWith(oldKey, sourceSealed);
  if (plain === null) return { status: "unopenable" };
  const next = compute(newKey, plain);
  if (stored === next) return { status: "alreadyNew" };
  // Only a value the old key produced from this source is replaced: anything else is reported, not overwritten.
  if (stored !== compute(oldKey, plain)) return { status: "mismatch" };
  return { status: "recomputed", value: next };
}

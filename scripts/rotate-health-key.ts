/*
 * HEALTH_DATA_KEY rotation runner (ops/KEY-ROTATION.md). Run inside the app container, where the app's own settings
 * are present:
 *   HEALTH_DATA_KEY          = the NEW key
 *   HEALTH_DATA_KEY_PREVIOUS = the OLD key
 * Keys come only from the environment: never on the command line, never printed.
 *
 *   node_modules/.bin/tsx scripts/rotate-health-key.ts                      dry run: counts only, changes nothing
 *   node_modules/.bin/tsx scripts/rotate-health-key.ts --apply --backup-taken
 *   node_modules/.bin/tsx scripts/rotate-health-key.ts --verify             everything opens with the new key only
 *
 * Output is counts per table and column; no values, names or addresses. Exit code 1 on any problem.
 */
import { readdir, readFile, rename, writeFile } from "fs/promises";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { parseKey } from "../src/lib/secure-data";
import { LOOKUP_COLUMNS, SEALED_VALUE, addTally, checkSealedText, emptyTally, isSealedFile, rewriteLookup, rewriteSealedFile, rewriteSealedText, type Tally } from "../src/lib/key-rotation";
import { openBytesWith } from "../src/lib/secure-data";

const args = new Set(process.argv.slice(2));
const mode = args.has("--verify") ? "verify" : args.has("--apply") ? "apply" : "dry-run";
const NEW = parseKey(process.env.HEALTH_DATA_KEY);
const OLD = parseKey(process.env.HEALTH_DATA_KEY_PREVIOUS);
const DIR = path.resolve(process.env.STORAGE_DIR ?? "./storage");
const q = (s: string) => s.replace(/"/g, '""');
const say = (s: string) => console.log(s);

async function main() {
  if (!NEW) throw new Error("HEALTH_DATA_KEY (the new key) is not set or not 32 bytes");
  if (mode !== "verify") {
    if (!OLD) throw new Error("HEALTH_DATA_KEY_PREVIOUS (the old key) is not set or not 32 bytes");
    if (OLD.equals(NEW)) throw new Error("the old and new keys are the same");
    if (mode === "apply" && !args.has("--backup-taken")) throw new Error("--apply needs --backup-taken (take and restore-test a backup first)");
  }
  const db = new PrismaClient();
  let problems = 0;
  try {
    say(`== key rotation: ${mode}`);
    const tables = (await db.$queryRawUnsafe<{ name: string }[]>("SELECT name FROM sqlite_master WHERE type = 'table'"))
      .map((t) => t.name).filter((n) => !n.startsWith("sqlite_") && !n.startsWith("_prisma"));
    // 1. Sealed text values, in every text column of every table.
    let total = emptyTally(), verified = 0;
    for (const t of tables) {
      const cols = (await db.$queryRawUnsafe<{ name: string; type: string }[]>(`PRAGMA table_info("${q(t)}")`)).filter((c) => /TEXT|CHAR|CLOB/i.test(c.type));
      for (const c of cols) {
        const rows = await db.$queryRawUnsafe<{ r: bigint | number; v: string }[]>(`SELECT rowid AS r, "${q(c.name)}" AS v FROM "${q(t)}" WHERE "${q(c.name)}" LIKE '%v1:%'`);
        if (!rows.length) continue;
        let tally: Tally = emptyTally();
        const updates: [string, bigint | number][] = [];
        for (const row of rows) {
          if (typeof row.v !== "string" || !SEALED_VALUE.test(row.v)) { SEALED_VALUE.lastIndex = 0; continue; }
          SEALED_VALUE.lastIndex = 0;
          if (mode === "verify") {
            const v = checkSealedText(row.v, NEW);
            verified += v.ok; tally.unopenable += v.failed;
            continue;
          }
          const r = rewriteSealedText(row.v, OLD!, NEW);
          tally = addTally(tally, r.tally);
          if (r.tally.resealed) updates.push([r.text, row.r]);
        }
        if (mode === "apply" && updates.length) {
          await db.$transaction(updates.map(([v, r]) => db.$executeRawUnsafe(`UPDATE "${q(t)}" SET "${q(c.name)}" = ? WHERE rowid = ?`, v, r)));
        }
        total = addTally(total, tally);
        say(`  ${t}.${c.name}: ${mode === "verify" ? `ok` : `resealed ${tally.resealed}, already new ${tally.alreadyNew},`} unopenable ${tally.unopenable}`);
      }
    }
    problems += total.unopenable;
    say(mode === "verify" ? `values: ${verified} open with the new key, ${total.unopenable} do not` : `values: resealed ${total.resealed}, already new ${total.alreadyNew}, unopenable ${total.unopenable}`);

    // 2. Keyed lookup columns, recomputed from their sealed source.
    for (const l of LOOKUP_COLUMNS) {
      const rows = await db.$queryRawUnsafe<{ r: bigint | number; h: string; s: string }[]>(`SELECT rowid AS r, "${l.hash}" AS h, "${l.source}" AS s FROM "${l.table}"`);
      const n = { recomputed: 0, alreadyNew: 0, unopenable: 0, mismatch: 0, empty: 0, collision: 0 };
      for (const row of rows) {
        if (mode === "verify") {
          if (!row.h || !row.s) { n.empty++; continue; }
          const res = rewriteLookup(row.h, row.s, l.compute, NEW, NEW);
          if (res.status === "alreadyNew") n.alreadyNew++; else if (res.status === "unopenable") n.unopenable++; else n.mismatch++;
          continue;
        }
        const res = rewriteLookup(row.h, row.s, l.compute, OLD!, NEW);
        if (res.status !== "recomputed") { n[res.status]++; continue; }
        if (mode === "apply") {
          try { await db.$executeRawUnsafe(`UPDATE "${l.table}" SET "${l.hash}" = ? WHERE rowid = ?`, res.value, row.r); }
          catch { n.collision++; continue; } // a unique value already taken: reported, never forced
        }
        n.recomputed++;
      }
      problems += n.unopenable + n.mismatch + n.collision;
      say(`  ${l.table}.${l.hash}: ${mode === "verify" ? `ok ${n.alreadyNew}` : `recomputed ${n.recomputed}, already new ${n.alreadyNew}`}, empty ${n.empty}, unopenable ${n.unopenable}, mismatch ${n.mismatch}, collision ${n.collision}`);
    }

    // 3. Sealed files in the storage folder.
    const names = (await readdir(DIR).catch(() => [] as string[])).filter((f) => /^[a-f0-9]{32}\.enc$/.test(f));
    const f = { resealed: 0, alreadyNew: 0, unopenable: 0, notSealed: 0 };
    for (const name of names) {
      const file = path.join(DIR, name);
      const buf = await readFile(file);
      if (mode === "verify") {
        if (!isSealedFile(buf)) f.notSealed++; else if (openBytesWith(NEW, buf) !== null) f.alreadyNew++; else f.unopenable++;
        continue;
      }
      const r = rewriteSealedFile(buf, OLD!, NEW);
      if (r.status !== "resealed") { f[r.status]++; continue; }
      if (mode === "apply") { await writeFile(`${file}.rotating`, r.buf); await rename(`${file}.rotating`, file); }
      f.resealed++;
    }
    problems += f.unopenable + f.notSealed;
    say(`files: ${names.length} sealed file(s); ${mode === "verify" ? `open with the new key ${f.alreadyNew}` : `resealed ${f.resealed}, already new ${f.alreadyNew}`}, unopenable ${f.unopenable}, not sealed ${f.notSealed}`);
    say(problems ? `== ${mode}: ${problems} problem(s): see the counts above. Do not remove HEALTH_DATA_KEY_PREVIOUS.` : `== ${mode}: no problems${mode === "dry-run" ? " (nothing was changed)" : ""}.`);
  } finally {
    await db.$disconnect();
  }
  process.exitCode = problems ? 1 : 0;
}

// Errors are reported on one line with anything shaped like a key or a sealed value removed.
const redact = (m: string) => m.split("\n")[0].replace(SEALED_VALUE, "[sealed]").replace(/\b[0-9a-f]{64}\b/gi, "[key]").replace(/[A-Za-z0-9+/_-]{43}=?/g, "[key]").slice(0, 300);
main().catch((e) => { console.error(`key rotation stopped: ${redact(String((e as Error)?.message ?? e))}`); process.exitCode = 1; });

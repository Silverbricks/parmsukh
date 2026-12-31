// Practitioner document lifecycle and stored-file removal (PBS-SRS-REMEDIATION-001 Workstreams 3 and 4, 31 Dec 2026).
// The queue rules are tested directly; the wiring is checked in the source. The browser side (a deleted document's
// file is gone, a failed removal is queued and retried, a file another record uses is kept, sealed storage on disk)
// is in tests/e2e/document-lifecycle.spec.ts.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const r = await import("../../src/lib/file-removal-rules.ts");
const NAME = "0123456789abcdef0123456789abcdef.enc";
const NOW = new Date("2026-12-31T00:00:00Z");

describe("file removal rules", () => {
  test("only names the storage folder itself creates are accepted", () => {
    for (const ok of [NAME, "ffffffffffffffffffffffffffffffff.pdf", "00000000000000000000000000000000.webp"]) assert.ok(r.STORED_NAME.test(ok), ok);
    for (const bad of ["../etc/passwd", "0123456789abcdef0123456789abcde.enc", `${NAME}/x`, "0123456789ABCDEF0123456789ABCDEF.enc", "0123456789abcdef0123456789abcdef.exe", ".file-removal-queue.json"])
      assert.ok(!r.STORED_NAME.test(bad), bad);
  });

  test("a failure is queued once and later attempts are counted, with the error code only", () => {
    let q = r.enqueue([], NAME, "PRACTITIONER_DOCUMENT_DELETED", "EPERM", NOW);
    assert.deepEqual(q, [{ name: NAME, reason: "PRACTITIONER_DOCUMENT_DELETED", error: "EPERM", firstAt: NOW.toISOString(), lastAt: NOW.toISOString(), attempts: 1 }]);
    const later = new Date(NOW.getTime() + 3_600_000);
    q = r.enqueue(q, NAME, "PRACTITIONER_DOCUMENT_DELETED", "EBUSY", later);
    assert.equal(q.length, 1);
    assert.equal(q[0].attempts, 2);
    assert.equal(q[0].error, "EBUSY");
    assert.equal(q[0].firstAt, NOW.toISOString());
    assert.equal(q[0].lastAt, later.toISOString());
    assert.deepEqual(r.dequeue(q, NAME), []);
    assert.deepEqual(r.enqueue([], "../../x", "X", "EPERM", NOW), [], "a bad name is never queued");
  });

  test("error codes never carry a message or a path", () => {
    assert.equal(r.errorCode(Object.assign(new Error("EPERM: operation not permitted, unlink 'C:\\data\\storage\\x'"), { code: "EPERM" })), "EPERM");
    assert.equal(r.errorCode(new Error("no code here /data/storage")), "UNKNOWN");
    assert.equal(r.errorCode({ code: "weird value with /path" }), "UNKNOWN");
    assert.equal(r.errorCode(null), "UNKNOWN");
  });

  test("an unreadable or tampered queue file is dropped, not trusted", () => {
    assert.deepEqual(r.parseQueue(null), []);
    assert.deepEqual(r.parseQueue("{not json"), []);
    assert.deepEqual(r.parseQueue(JSON.stringify({ name: NAME })), []);
    const good = r.enqueue([], NAME, "R", "EPERM", NOW)[0];
    const parsed = r.parseQueue(JSON.stringify([good, { ...good, name: "../../etc/passwd" }, { name: NAME }]));
    assert.deepEqual(parsed, [good]);
  });

  test("orphans are only files older than 7 days, and the reference search uses the random part", () => {
    const day = 86_400_000, now = NOW.getTime();
    assert.equal(r.ORPHAN_MIN_AGE_DAYS, 7);
    assert.ok(r.isOrphanCandidate(NAME, now - 8 * day, now));
    assert.ok(!r.isOrphanCandidate(NAME, now - 6 * day, now));
    assert.ok(!r.isOrphanCandidate(".orphan-report.json", now - 30 * day, now));
    assert.equal(r.referenceNeedle(NAME), "%0123456789abcdef0123456789abcdef%");
    assert.throws(() => r.referenceNeedle("%' OR 1=1 --"));
  });
});

const src = (f: string) => fs.readFileSync(path.resolve(f), "utf8");
const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [path.join(d, e.name)] : []);

describe("practitioner documents: wiring", () => {
  test("uploads by the practitioner and by staff are sealed; nothing stores plain uploads any more", () => {
    for (const f of ["src/app/actions/practitioner.ts", "src/app/actions/admin-practitioners.ts"]) {
      const s = src(f);
      assert.match(s, /storeSealedUpload\(/, f);
      assert.match(s, /healthDataReady\(\)/, f);
      assert.doesNotMatch(s, /\bstoreUpload\(/, f);
    }
    const callers = walk("src").filter((f) => !f.endsWith(path.join("lib", "files.ts")) && /\bstoreUpload\(/.test(fs.readFileSync(f, "utf8")));
    assert.deepEqual(callers, []);
    const dl = src("src/app/api/practitioner-documents/[id]/route.ts");
    assert.match(dl, /readSealedUpload/);
    assert.match(dl, /can\(s\.role, "doctors:manage"\) \|\| can\(s\.role, "practitioners:verify"\)/, "download permission unchanged");
  });

  test("deleting a document goes through the one delete path, never the old record-only delete", () => {
    const p = src("src/app/actions/practitioner.ts");
    assert.match(p, /deletePractitionerDocument\(str\(fd, "id"\), \{ doctorId: doctor\.id, by: session \}\)/, "own documents only");
    assert.doesNotMatch(p, /practitionerDocument\.deleteMany/);
    const lib = src("src/lib/practitioner-documents.ts");
    assert.match(lib, /removeStoredFile\(doc\.storedName/);
    assert.ok(lib.indexOf("practitionerDocument.deleteMany") < lib.indexOf("removeStoredFile("), "record first, then the file");
    const users = walk("src").filter((f) => /practitionerDocument\.(delete|deleteMany)\(/.test(fs.readFileSync(f, "utf8")));
    assert.deepEqual(users.map((f) => path.relative(".", f).split(path.sep).join("/")), ["src/lib/practitioner-documents.ts"]);
  });

  test("deleting a practitioner removes their files through the same path first", () => {
    const a = src("src/app/actions/account.ts");
    const deletes = [...a.matchAll(/db\.doctor\.(delete|deleteMany)\(/g)].length;
    const cleans = [...a.matchAll(/deletePractitionerFiles\(/g)].length;
    assert.ok(deletes >= 1);
    assert.equal(cleans, deletes, "every practitioner delete is preceded by the file clean-up");
  });

  test("the removal service checks references before every removal and never touches the audit log as a reference", () => {
    const s = src("src/lib/file-removal.ts");
    assert.match(s, /async function removeStoredFile[\s\S]*?referencesTo\(storedName\)[\s\S]*?unlink\(/);
    assert.match(s, /async function retryQueuedRemovals[\s\S]*?referencesTo\(e\.name\)[\s\S]*?unlink\(/);
    assert.match(s, /name === "AuditLog"/);
    // The orphan report lists only: no unlink in it.
    const report = s.slice(s.indexOf("export async function runOrphanReport"), s.indexOf("export async function lastOrphanReport"));
    assert.doesNotMatch(report, /unlink\(/);
  });
});

describe("old clinical tables (Workstream 3)", () => {
  // The nine pre-v1.3 tables: 0 rows in production (30 Dec). No code may write to them.
  const OLD = ["medicalHistory", "healthComplaint", "consultation", "homeopathyRecord", "ayurvedaRecord", "prescription", "prescriptionItem", "followUp", "patientDocument"];
  test("no code creates, updates or deletes rows in them, directly or nested", () => {
    const direct = new RegExp(`\\b(db|tx|prisma|client)\\.(${OLD.join("|")})\\.(create|createMany|update|updateMany|upsert|delete|deleteMany)\\(`);
    const nested = new RegExp(`\\b(${OLD.join("|")})s?\\s*:\\s*\\{\\s*(create|createMany|connectOrCreate|upsert|update|updateMany)\\b`);
    const hits = walk("src").filter((f) => { const s = fs.readFileSync(f, "utf8"); return direct.test(s) || nested.test(s); });
    assert.deepEqual(hits, []);
  });
});

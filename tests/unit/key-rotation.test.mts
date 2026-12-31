import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
// Health-data key rotation (PBS-SRS-REMEDIATION-001 WS3 item 3): re-seal everything under a new key without losing any value.
const OLD = randomBytes(32), NEW = randomBytes(32), OTHER = randomBytes(32);
process.env.HEALTH_DATA_KEY = OLD.toString("base64");
delete process.env.HEALTH_DATA_KEY_PREVIOUS;
const sd = await import("../../src/lib/secure-data.ts");
const kr = await import("../../src/lib/key-rotation.ts");

test("the app's own sealed values match the format the rotation looks for", () => {
  const s = sd.sealText("hello@example.com");
  assert.equal(s.match(kr.SEALED_VALUE)?.[0], s);
  assert.equal(sd.sealTextWith(OLD, "").match(kr.SEALED_VALUE)?.[0], sd.sealTextWith(OLD, "").length ? sd.sealTextWith(OLD, "").match(kr.SEALED_VALUE)?.[0] : undefined);
});

test("values are re-sealed under the new key, including values inside JSON, and nothing else changes", () => {
  const a = sd.sealTextWith(OLD, "Asha"), b = sd.sealTextWith(OLD, "back pain, 3 weeks");
  const json = JSON.stringify({ note: "plain words v1: stay", name: a, items: [b] });
  const r = kr.rewriteSealedText(json, OLD, NEW);
  assert.deepEqual(r.tally, { resealed: 2, alreadyNew: 0, unopenable: 0 });
  const out = JSON.parse(r.text);
  assert.equal(out.note, "plain words v1: stay");
  assert.equal(sd.openTextWith(NEW, out.name), "Asha");
  assert.equal(sd.openTextWith(NEW, out.items[0]), "back pain, 3 weeks");
  assert.equal(sd.openTextWith(OLD, out.name), null);
});

test("running twice is safe: values already under the new key are left alone", () => {
  const once = kr.rewriteSealedText(sd.sealTextWith(OLD, "x"), OLD, NEW).text;
  const twice = kr.rewriteSealedText(once, OLD, NEW);
  assert.equal(twice.text, once);
  assert.deepEqual(twice.tally, { resealed: 0, alreadyNew: 1, unopenable: 0 });
});

test("a value that opens with neither key is kept exactly and counted, never overwritten", () => {
  const foreign = sd.sealTextWith(OTHER, "secret");
  const r = kr.rewriteSealedText(foreign, OLD, NEW);
  assert.equal(r.text, foreign);
  assert.equal(r.tally.unopenable, 1);
  assert.deepEqual(kr.checkSealedText(foreign, NEW), { ok: 0, failed: 1 });
});

test("sealed files are re-sealed byte for byte; other files are not touched", () => {
  const plain = randomBytes(5000);
  const r = kr.rewriteSealedFile(sd.sealBytesWith(OLD, plain), OLD, NEW);
  assert.equal(r.status, "resealed");
  if (r.status === "resealed") {
    assert.ok(sd.openBytesWith(NEW, r.buf)?.equals(plain));
    assert.equal(kr.rewriteSealedFile(r.buf, OLD, NEW).status, "alreadyNew");
  }
  assert.equal(kr.rewriteSealedFile(Buffer.from("%PDF-1.7 not sealed at all, just a plain file"), OLD, NEW).status, "notSealed");
  assert.equal(kr.rewriteSealedFile(sd.sealBytesWith(OTHER, plain), OLD, NEW).status, "unopenable");
});

test("while both keys are set, the app reads old and new values and finds old and new lookups", () => {
  const oldValue = sd.sealText("old"); // sealed with OLD (the current key at this point)
  const oldHash = sd.emailLookupHash("Asha@Example.com");
  const oldPush = sd.lookupHash("push", "https://push.example/abc");
  process.env.HEALTH_DATA_KEY = NEW.toString("base64");
  process.env.HEALTH_DATA_KEY_PREVIOUS = OLD.toString("base64");
  try {
    assert.equal(sd.openText(oldValue), "old");
    assert.equal(sd.openText(sd.sealText("new")), "new");
    assert.equal(sd.openTextWith(OLD, sd.sealText("n")), null, "new values use the new key");
    assert.equal(sd.openBytesWith(OLD, sd.sealBytes(Buffer.from("n"))), null, "new files use the new key");
    assert.ok(sd.openBytesWith(NEW, sd.sealBytes(Buffer.from("n")))?.equals(Buffer.from("n")));
    const hashes = sd.emailLookupHashes("asha@example.com");
    assert.equal(hashes.length, 2);
    assert.equal(hashes[0], sd.emailLookupHash("asha@example.com"));
    assert.ok(hashes.includes(oldHash));
    assert.ok(sd.lookupHashes("push", "https://push.example/abc").includes(oldPush));
    assert.ok(sd.openBytes(sd.sealBytesWith(OLD, Buffer.from("f")))?.equals(Buffer.from("f")));
  } finally {
    process.env.HEALTH_DATA_KEY = OLD.toString("base64");
    delete process.env.HEALTH_DATA_KEY_PREVIOUS;
  }
  assert.deepEqual(sd.emailLookupHashes("a@b.co"), [sd.emailLookupHash("a@b.co")]);
});

test("lookup columns are recomputed from their sealed source, and only an old-key value is replaced", () => {
  const [enquiry] = kr.LOOKUP_COLUMNS;
  const src = sd.sealTextWith(OLD, "asha@example.com");
  const oldH = sd.emailLookupHashWith(OLD, "asha@example.com"), newH = sd.emailLookupHashWith(NEW, "asha@example.com");
  assert.deepEqual(kr.rewriteLookup(oldH, src, enquiry.compute, OLD, NEW), { status: "recomputed", value: newH });
  assert.deepEqual(kr.rewriteLookup(newH, src, enquiry.compute, OLD, NEW), { status: "alreadyNew" });
  assert.deepEqual(kr.rewriteLookup("not-a-hash-we-made", src, enquiry.compute, OLD, NEW), { status: "mismatch" });
  assert.deepEqual(kr.rewriteLookup("", src, enquiry.compute, OLD, NEW), { status: "empty" });
  assert.deepEqual(kr.rewriteLookup(oldH, sd.sealTextWith(OTHER, "x"), enquiry.compute, OLD, NEW), { status: "unopenable" });
  // The rotation's lookup formulas are the app's own.
  assert.equal(enquiry.compute(OLD, "Asha@Example.com "), sd.emailLookupHash("asha@example.com"));
  assert.equal(kr.LOOKUP_COLUMNS[1].compute(OLD, "e"), sd.lookupHash("push", "e"));
});

test("every keyed lookup in the app is covered by the rotation", () => {
  const files: string[] = [];
  const walk = (d: string) => { for (const f of readdirSync(d)) { const p = path.join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.tsx?$/.test(f)) files.push(p); } };
  walk("src");
  const kinds = new Set<string>();
  let emailUses = 0;
  for (const f of files) {
    if (/secure-data\.ts$|key-rotation\.ts$/.test(f)) continue;
    const s = readFileSync(f, "utf8");
    for (const m of s.matchAll(/\blookupHash(?:es)?\(\s*"([^"]+)"/g)) kinds.add(m[1]);
    assert.doesNotMatch(s, /\blookupHash(?:es)?\(\s*[^"\s]/, `${f}: a lookup kind must be a literal so the rotation can cover it`);
    if (/\bemailLookupHash(?:es)?\(/.test(s)) emailUses++;
  }
  assert.deepEqual([...kinds].sort(), ["push"], "a new lookup kind needs a LOOKUP_COLUMNS entry in key-rotation.ts");
  assert.ok(emailUses >= 1);
  assert.deepEqual(kr.LOOKUP_COLUMNS.map((l) => `${l.table}.${l.hash}`), ["PrivateEnquiry.emailHash", "PushSubscription.endpointHash"]);
});

test("the schema's keyed lookup columns are exactly the ones the rotation recomputes", () => {
  const schema = readFileSync("prisma/schema.prisma", "utf8");
  const found: string[] = [];
  let model = "";
  for (const line of schema.split("\n")) {
    const m = line.match(/^model (\w+)/); if (m) model = m[1];
    const c = line.match(/^\s+(\w+Hash)\s+String/); if (c && model) found.push(`${model}.${c[1]}`);
  }
  // Every *Hash column must be classified, so a new keyed lookup cannot be missed by a rotation.
  const healthKey = ["PrivateEnquiry.emailHash", "PushSubscription.endpointHash"];
  const notHealthKey = [
    "User.passwordHash", "AuthToken.tokenHash", "OtpVerification.codeHash", "PractitionerInvite.tokenHash", // one-way hashes of secrets
    "AccountInvite.tokenHash", "ContentTranslation.sourceHash", // invitation token; content fingerprint
    "EmailDelivery.toHash", "SmsDelivery.toHash", "CommRecipient.toHash", "MarketingContact.emailHash", "MarketingSuppression.emailHash", // keyed with AUTH_SECRET
  ];
  for (const c of found) assert.ok(healthKey.includes(c) || notHealthKey.includes(c), `${c} is a new hash column: classify it here, and add it to LOOKUP_COLUMNS if it uses the health key`);
  assert.deepEqual(kr.LOOKUP_COLUMNS.map((l) => `${l.table}.${l.hash}`), healthKey);
});

test("sealed files are only written where the rotation looks: top of the storage folder, <32 hex>.enc", () => {
  const writers: string[] = [];
  const walk = (d: string) => { for (const f of readdirSync(d)) { const p = path.join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.tsx?$/.test(f) && /\bsealBytes\(/.test(readFileSync(p, "utf8")) && !/secure-data\.ts$/.test(p)) writers.push(p.replace(/\\/g, "/")); } };
  walk("src");
  assert.deepEqual(writers, ["src/lib/files.ts"], "a new place that seals files must be covered by scripts/rotate-health-key.ts");
  const src = readFileSync("src/lib/files.ts", "utf8");
  // For each place that seals file bytes, the stored name chosen next to it must be "<32 hex>.enc".
  const seals = [...src.matchAll(/\bsealBytes\(/g)].map((m) => m.index!);
  assert.ok(seals.length >= 2);
  for (const at of seals) {
    const all = [...src.matchAll(/storedName = (`[^`]+`)/g)];
    const nearest = all.sort((x, y) => Math.abs(x.index! - at) - Math.abs(y.index! - at))[0];
    assert.equal(nearest?.[1], "`${randomBytes(16).toString(\"hex\")}.enc`");
  }
  assert.doesNotMatch(src, /path\.join\(DIR, [^)]*,/, "sealed files stay at the top of the storage folder");
});

test("the runner's error line never carries a key or a sealed value", async () => {
  const runner = readFileSync("scripts/rotate-health-key.ts", "utf8");
  assert.match(runner, /const redact = /);
  assert.doesNotMatch(runner, /console\.(log|error)\([^)]*(OLD|NEW|process\.env)/, "keys are never printed");
});

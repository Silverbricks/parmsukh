#!/bin/sh
# PARMSUKH monthly restore test (production host, root, from cron).
# Opens the NEWEST backup into a throwaway folder and checks it can really be restored:
#   decrypts, unpacks, runs SQLite's integrity check, confirms every table has the row count recorded at backup time,
#   checks the number of uploaded files matches what the backup recorded, and that the backed-up HEALTH_DATA_KEY
#   opens sealed values and sealed files from the same backup.
# It NEVER touches the live database, the live upload folder or the running app. The folder is deleted afterwards.
# Result: $STATUS_FILE gets "OK <time> <file> users=<n> ..." or "FAIL <time> <step>". Optional heartbeat as in the backup.
set -eu
umask 077

BACKUP_DIR="${BACKUP_DIR:-/root/parmsukh-backups/daily}"
KEY_FILE="${KEY_FILE:-/root/.parmsukh-backup.key}"
STATUS_FILE="${STATUS_FILE:-/root/parmsukh-backups/last-restore-test-status}"
HEARTBEAT_FILE="${HEARTBEAT_FILE:-/root/parmsukh-ops/heartbeat-restore.url}"

WORK="$(mktemp -d /root/parmsukh-restore-test.XXXXXX)"
STEP="start"
ping_heartbeat() { [ -s "$HEARTBEAT_FILE" ] && curl -fsS -m 15 --retry 2 "$(cat "$HEARTBEAT_FILE")$1" >/dev/null 2>&1 || true; }
fail() {
  echo "FAIL $(date -u +%FT%TZ) step=$STEP" > "$STATUS_FILE"
  echo "$(date -u +%FT%TZ) restore test FAILED at step: $STEP" >&2
  rm -rf "$WORK"
  ping_heartbeat "/fail"
  exit 1
}
trap fail EXIT

STEP="find-latest"
LATEST="$(ls -1t "$BACKUP_DIR"/parmsukh-*.tar.gz.gpg 2>/dev/null | head -1)"
[ -n "$LATEST" ]

STEP="checksum"
( cd "$BACKUP_DIR" && sha256sum -c "$(basename "$LATEST").sha256" >/dev/null )

STEP="decrypt-unpack"
gpg --batch --quiet --pinentry-mode loopback --passphrase-file "$KEY_FILE" --decrypt "$LATEST" | tar -C "$WORK" -xzf -
[ -f "$WORK/parmsukh/parmsukh.db" ]

STEP="database-check"
SUMMARY="$(python3 - "$WORK/parmsukh/parmsukh.db" "$WORK/parmsukh/table-counts.txt" <<'PY'
import sqlite3, sys
db = sqlite3.connect(f"file:{sys.argv[1]}?mode=ro", uri=True)
if db.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
    sys.exit("integrity check failed")
expected = dict(l.split() for l in open(sys.argv[2]) if l.strip())
if not expected:
    sys.exit("backup has no table list")
for t, n in expected.items():
    got = db.execute('SELECT COUNT(*) FROM "%s"' % t).fetchone()[0]
    if got != int(n):
        sys.exit("table %s: %d rows restored, %s expected" % (t, got, n))
print("tables=%d rows=%d" % (len(expected), sum(int(n) for n in expected.values())))
PY
)"

STEP="files-check"
EXPECTED="$(cat "$WORK/parmsukh/storage-count.txt")"
FOUND="$(find "$WORK/parmsukh/storage" -type f | wc -l)"
[ "$EXPECTED" = "$FOUND" ]
[ -s "$WORK/parmsukh/app.env" ]

# The backed-up key must open the backed-up data (PBS-SRS-REMEDIATION-001 WS3). Up to 5 sealed values and 2 sealed
# files are taken from the restored copy and opened with the restored HEALTH_DATA_KEY by node inside the app container
# (the host has no AES-GCM tool). The key travels only through a pipe: never on a command line, never in a file
# outside $WORK (private, deleted afterwards), never in any output. Prints counts only.
STEP="key-check"
APP_CONTAINER="${APP_CONTAINER:-parmsukh-parmsukh-1}"
cat > "$WORK/keycheck.py" <<'PY'
import base64, json, os, re, sqlite3, sys
root = sys.argv[1]
key = ""
for line in open(os.path.join(root, "app.env")):
    if line.startswith("HEALTH_DATA_KEY="):
        key = line.split("=", 1)[1].strip().strip('"').strip("'")
db = sqlite3.connect("file:%s?mode=ro" % os.path.join(root, "parmsukh.db"), uri=True)
pat = re.compile(r"^v1:[A-Za-z0-9_-]{16}:[A-Za-z0-9_-]{22}:[A-Za-z0-9_-]*$")
values = []
for (t,) in db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_prisma%'"):
    for col in db.execute('PRAGMA table_info("%s")' % t.replace('"', '""')).fetchall():
        if len(values) >= 5 or not col[1].endswith("Enc"):
            continue
        r = db.execute('SELECT "%s" FROM "%s" WHERE "%s" LIKE ? LIMIT 1' % (col[1], t, col[1]), ("v1:%",)).fetchone()
        if r and isinstance(r[0], str) and pat.match(r[0]):
            values.append(r[0])
files = []
store = os.path.join(root, "storage")
for name in (sorted(os.listdir(store)) if os.path.isdir(store) else []):
    if name.endswith(".enc") and len(files) < 2:
        files.append(base64.b64encode(open(os.path.join(store, name), "rb").read()).decode())
print(json.dumps({"key": key, "values": values, "files": files}))
PY
cat > "$WORK/keycheck.js" <<'JS'
const c = require("crypto");
let raw = "";
process.stdin.on("data", (d) => (raw += d)).on("end", () => {
  const j = JSON.parse(raw), v = (j.key || "").trim();
  const k = /^[0-9a-f]{64}$/i.test(v) ? Buffer.from(v, "hex") : Buffer.from(v, "base64");
  if (k.length !== 32) { console.log("no-valid-key"); process.exit(1); }
  const open = (iv, tag, data) => { try { if (iv.length !== 12 || tag.length !== 16) return false; const d = c.createDecipheriv("aes-256-gcm", k, iv, { authTagLength: 16 }); d.setAuthTag(tag); Buffer.concat([d.update(data), d.final()]); return true; } catch { return false; } };
  const b64u = (x) => Buffer.from(typeof x === "string" ? x : "", "base64url");
  let ok = 0, bad = 0;
  for (const s of j.values) { const [, iv, tag, data] = String(s).split(":"); if (open(b64u(iv), b64u(tag), b64u(data))) ok++; else bad++; }
  for (const f of j.files) { const b = Buffer.from(String(f), "base64"); if (b.subarray(0, 4).toString("latin1") === "PSF1" && open(b.subarray(4, 16), b.subarray(16, 32), b.subarray(32))) ok++; else bad++; }
  if (!j.values.length && !j.files.length) { console.log("valid, no sealed data in this backup to test"); process.exit(0); }
  console.log("values=" + j.values.length + " files=" + j.files.length + " opened=" + ok + " failed=" + bad);
  process.exit(bad ? 1 : 0);
});
JS
KEYCHECK="$(python3 "$WORK/keycheck.py" "$WORK/parmsukh" | docker exec -i "$APP_CONTAINER" node -e "$(cat "$WORK/keycheck.js")")"

trap - EXIT
rm -rf "$WORK"
echo "OK $(date -u +%FT%TZ) $(basename "$LATEST") $SUMMARY files=$FOUND key: $KEYCHECK" > "$STATUS_FILE"
ping_heartbeat ""
echo "$(date -u +%FT%TZ) restore test OK: $(basename "$LATEST") $SUMMARY files=$FOUND key: $KEYCHECK"

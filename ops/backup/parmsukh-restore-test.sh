#!/bin/sh
# PARMSUKH monthly restore test (production host, root, from cron).
# Opens the NEWEST backup into a throwaway folder and checks it can really be restored:
#   decrypts, unpacks, runs SQLite's integrity check, confirms every table has the row count recorded at backup time,
#   and checks the number of uploaded files matches what the backup recorded.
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

trap - EXIT
rm -rf "$WORK"
echo "OK $(date -u +%FT%TZ) $(basename "$LATEST") $SUMMARY files=$FOUND" > "$STATUS_FILE"
ping_heartbeat ""
echo "$(date -u +%FT%TZ) restore test OK: $(basename "$LATEST") $SUMMARY files=$FOUND"

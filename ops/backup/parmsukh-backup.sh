#!/bin/sh
# PARMSUKH nightly backup (runs on the production host as root, from cron).
#
# What it saves, in ONE encrypted archive:
#   - parmsukh.db  : a consistent copy taken with SQLite's online backup API (safe while the app is running)
#   - storage/     : every uploaded file (patient attachments, practitioner documents, product and diagram images)
#   - app.env      : the production .env (needed to read encrypted health data: HEALTH_DATA_KEY, AUTH_SECRET)
#   - docker-compose.vps.yml
# The live database and files are only READ, never changed.
#
# Encryption: gpg symmetric AES-256 with integrity check, key in $KEY_FILE (root-only). Without that key the
# backups cannot be opened — keep an offline copy of it (see ops/backup/RECOVERY.md).
# Retention: $KEEP_DAYS days. Result: $STATUS_FILE gets "OK <time> <file> <size>" or "FAIL <time> <step>".
# Optional: a heartbeat URL in $HEARTBEAT_FILE is pinged on success and "<url>/fail" on failure (healthchecks.io style).
set -eu
umask 077

VOLUME_DIR="${VOLUME_DIR:-/var/lib/docker/volumes/parmsukh_parmsukh-data/_data}"
APP_DIR="${APP_DIR:-/opt/parmsukh}"
BACKUP_DIR="${BACKUP_DIR:-/root/parmsukh-backups/daily}"
KEY_FILE="${KEY_FILE:-/root/.parmsukh-backup.key}"
STATUS_FILE="${STATUS_FILE:-/root/parmsukh-backups/last-backup-status}"
HEARTBEAT_FILE="${HEARTBEAT_FILE:-/root/parmsukh-ops/heartbeat-backup.url}"
KEEP_DAYS="${KEEP_DAYS:-30}"

STAMP="$(date -u +%Y%m%d-%H%M)"
WORK="$(mktemp -d /root/parmsukh-backup-work.XXXXXX)"
STEP="start"

ping_heartbeat() { # $1 = "" or "/fail"
  [ -s "$HEARTBEAT_FILE" ] && curl -fsS -m 15 --retry 2 "$(cat "$HEARTBEAT_FILE")$1" >/dev/null 2>&1 || true
}
fail() {
  echo "FAIL $(date -u +%FT%TZ) step=$STEP" > "$STATUS_FILE"
  echo "$(date -u +%FT%TZ) backup FAILED at step: $STEP" >&2
  rm -rf "$WORK"
  ping_heartbeat "/fail"
  exit 1
}
trap fail EXIT

STEP="checks"
[ -s "$KEY_FILE" ] || { echo "missing key file" >&2; false; }
[ -f "$VOLUME_DIR/parmsukh.db" ] || { echo "database not found" >&2; false; }
mkdir -p "$BACKUP_DIR"
chmod 700 "$(dirname "$BACKUP_DIR")" "$BACKUP_DIR"

STEP="database-copy"
mkdir -p "$WORK/parmsukh"
python3 - "$VOLUME_DIR/parmsukh.db" "$WORK/parmsukh/parmsukh.db" <<'PY'
import sqlite3, sys
src = sqlite3.connect(f"file:{sys.argv[1]}?mode=ro", uri=True, timeout=60)
dst = sqlite3.connect(sys.argv[2])
src.backup(dst)
ok = dst.execute("PRAGMA integrity_check").fetchone()[0]
if ok != "ok":
    sys.exit("integrity check failed on the copy")
# Row counts of every table, so the restore test can prove a restored copy is complete.
tables = [r[0] for r in dst.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")]
with open(sys.argv[2].rsplit("/", 1)[0] + "/table-counts.txt", "w") as f:
    for t in tables:
        n = dst.execute('SELECT COUNT(*) FROM "%s"' % t).fetchone()[0]
        f.write("%s %d\n" % (t, n))
dst.close(); src.close()
PY

STEP="files-copy"
cp -a "$VOLUME_DIR/storage" "$WORK/parmsukh/storage"
cp "$APP_DIR/.env" "$WORK/parmsukh/app.env"
[ -f "$APP_DIR/docker-compose.vps.yml" ] && cp "$APP_DIR/docker-compose.vps.yml" "$WORK/parmsukh/"
( cd "$WORK/parmsukh" && find storage -type f | wc -l > storage-count.txt && date -u +%FT%TZ > created-at.txt )

STEP="archive-encrypt"
OUT="$BACKUP_DIR/parmsukh-$STAMP.tar.gz.gpg"
tar -C "$WORK" -czf - parmsukh \
  | gpg --batch --yes --quiet --pinentry-mode loopback --passphrase-file "$KEY_FILE" \
        --symmetric --cipher-algo AES256 --s2k-digest-algo SHA512 --output "$OUT"
chmod 600 "$OUT"
sha256sum "$OUT" > "$OUT.sha256"
chmod 600 "$OUT.sha256"

STEP="verify-archive"
gpg --batch --quiet --pinentry-mode loopback --passphrase-file "$KEY_FILE" --decrypt "$OUT" | tar -tzf - >/dev/null

STEP="retention"
find "$BACKUP_DIR" -maxdepth 1 -name 'parmsukh-*.tar.gz.gpg*' -mtime +"$KEEP_DAYS" -delete

trap - EXIT
rm -rf "$WORK"
echo "OK $(date -u +%FT%TZ) $(basename "$OUT") $(stat -c %s "$OUT")" > "$STATUS_FILE"
ping_heartbeat ""
echo "$(date -u +%FT%TZ) backup OK: $(basename "$OUT")"

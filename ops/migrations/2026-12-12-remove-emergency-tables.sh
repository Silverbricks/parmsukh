#!/bin/sh
# One-off production step for the Emergency Services removal (2026-12-12). Run ONLY after the owner has approved the
# deployment, on the server, AFTER the new image is built and BEFORE the new container starts:
#
#   cd /opt/parmsukh && git pull && docker compose -f docker-compose.vps.yml build
#   sh ops/migrations/2026-12-12-remove-emergency-tables.sh          # checks only, changes nothing
#   sh ops/migrations/2026-12-12-remove-emergency-tables.sh --apply  # archives, then drops the four tables
#   docker compose -f docker-compose.vps.yml up -d
#
# Why: the container start-up runs `prisma db push`, which refuses to drop tables that still hold rows. The emergency
# directory table holds unpublished DRAFT records, so the tables are archived and dropped here, deliberately.
#
# Safety:
#   - Takes a fresh encrypted backup first (the daily backup script) and stops if it fails.
#   - Exports the four tables to an encrypted archive in the backup folder before dropping anything.
#   - STOPS without changing anything if a member-owned table (travel/location, emergency contacts, medical card)
#     holds any row: patient records are never deleted without a separate decision by the owner.
#   - Touches only these four tables. Nothing else in the database is changed.
set -eu
VOLUME_DIR="${VOLUME_DIR:-/var/lib/docker/volumes/parmsukh_parmsukh-data/_data}"
OPS_DIR="${OPS_DIR:-/root/parmsukh-ops}"
BACKUP_DIR="${BACKUP_DIR:-/root/parmsukh-backups}"
KEY_FILE="${KEY_FILE:-/root/.parmsukh-backup.key}"
DB="$VOLUME_DIR/parmsukh.db"
APPLY="${1:-}"

[ -f "$DB" ] || { echo "database not found: $DB" >&2; exit 1; }
[ -f "$KEY_FILE" ] || { echo "backup key not found" >&2; exit 1; }

echo "Row counts:"
python3 - "$DB" <<'PY'
import sqlite3, sys
db = sqlite3.connect(f"file:{sys.argv[1]}?mode=ro", uri=True)
names = {r[0] for r in db.execute("select name from sqlite_master where type='table'")}
member = 0
for t in ["EmergencyRecord", "UserEmergencyLocation", "EmergencyContact", "MedicalCard"]:
    n = db.execute(f'select count(*) from "{t}"').fetchone()[0] if t in names else None
    print(f"  {t}: {'absent' if n is None else n}")
    if t != "EmergencyRecord" and n:
        member += n
if member:
    print(f"STOP: {member} member-owned row(s) found. Nothing was changed. Ask the owner what to do with them.")
    sys.exit(3)
PY

if [ "$APPLY" != "--apply" ]; then
  echo "Checks passed. Nothing changed (run again with --apply to archive and drop the tables)."
  exit 0
fi

echo "1/3 Fresh encrypted backup"
sh "$OPS_DIR/parmsukh-backup.sh"

echo "2/3 Archive the four tables"
STAMP="$(date +%Y%m%d-%H%M)"
OUT="$BACKUP_DIR/emergency-tables-$STAMP.sql.gpg"
umask 077
python3 - "$DB" <<'PY' | gpg --batch --yes --quiet --pinentry-mode loopback --passphrase-file "$KEY_FILE" --symmetric --cipher-algo AES256 -o "$OUT"
import sqlite3, sys
db = sqlite3.connect(f"file:{sys.argv[1]}?mode=ro", uri=True)
names = {r[0] for r in db.execute("select name from sqlite_master where type='table'")}
for t in ["EmergencyRecord", "UserEmergencyLocation", "EmergencyContact", "MedicalCard"]:
    if t not in names:
        continue
    print(db.execute("select sql from sqlite_master where name=?", (t,)).fetchone()[0] + ";")
    cols = [c[1] for c in db.execute(f'pragma table_info("{t}")')]
    for row in db.execute(f'select * from "{t}"'):
        vals = ", ".join("NULL" if v is None else str(v) if isinstance(v, (int, float)) else "'" + str(v).replace("'", "''") + "'" for v in row)
        print(f'insert into "{t}" ({", ".join(cols)}) values ({vals});')
PY
chmod 600 "$OUT"
echo "   archive: $OUT"

echo "3/3 Drop the four tables"
python3 - "$DB" <<'PY'
import sqlite3, sys
db = sqlite3.connect(sys.argv[1])
for t in ["EmergencyRecord", "UserEmergencyLocation", "EmergencyContact", "MedicalCard"]:
    db.execute(f'drop table if exists "{t}"')
db.commit()
print("   integrity:", db.execute("pragma integrity_check").fetchone()[0])
PY
echo "Done. Start the new container: docker compose -f docker-compose.vps.yml up -d"

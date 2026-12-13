#!/bin/sh
# Rehearse the database upgrade for the 13 Dec 2026 release on a THROWAWAY COPY of the live database.
#
# Never touches the live database, the live volume or the running container:
#   1. takes a consistent copy of /data/parmsukh.db with SQLite's online backup method (live file opened read-only),
#      into a root-only temporary folder;
#   2. counts the rows in every table;
#   3. applies the new schema to the COPY with `prisma db push` inside a throwaway container of the current image
#      (without --accept-data-loss, so Prisma refuses anything that would lose data);
#   4. runs SQLite's integrity check and compares row counts table by table;
#   5. deletes the copy. Only table names and counts are printed; no records.
#
# Usage on the server (as root), with the release's schema file copied next to this script:
#   sh 2026-12-13-rehearse-upgrade.sh /path/to/new/schema.prisma
# Exit code 0 = safe to apply; anything else = do not deploy, read the output.
set -eu

SCHEMA="${1:?give the path to the new prisma/schema.prisma}"
VOLUME_DB="${VOLUME_DB:-/var/lib/docker/volumes/parmsukh_parmsukh-data/_data/parmsukh.db}"
IMAGE="${IMAGE:-parmsukh-parmsukh}"
WORK="$(mktemp -d /root/parmsukh-rehearsal.XXXXXX)"
chmod 700 "$WORK"
trap 'rm -rf "$WORK"' EXIT

cp "$SCHEMA" "$WORK/schema.prisma"
python3 - "$VOLUME_DB" "$WORK/copy.db" <<'PY'
import sqlite3, sys
src = sqlite3.connect(f"file:{sys.argv[1]}?mode=ro", uri=True, timeout=60)
dst = sqlite3.connect(sys.argv[2])
src.backup(dst)
dst.close(); src.close()
PY

count() {
  python3 - "$WORK/copy.db" <<'PY'
import sqlite3, sys
db = sqlite3.connect(sys.argv[1])
for (t,) in db.execute("select name from sqlite_master where type='table' and name not like 'sqlite_%' and name not like '_prisma%' order by name"):
    print(f'{t} {db.execute(f"select count(*) from \"{t}\"").fetchone()[0]}')
PY
}
count > "$WORK/before.txt"
echo "Before: $(wc -l < "$WORK/before.txt") tables, $(awk '{s+=$2} END {print s}' "$WORK/before.txt") rows"

# The copy belongs to root; the container runs the image's own prisma CLI against it.
docker run --rm --user 0 --entrypoint "" -v "$WORK:/r" -e DATABASE_URL=file:/r/copy.db "$IMAGE" \
  sh -c './node_modules/.bin/prisma db push --schema /r/schema.prisma --skip-generate' > "$WORK/push.log" 2>&1 || {
  echo "FAIL: prisma db push refused or failed on the copy:"; grep -v "^\s*$" "$WORK/push.log" | tail -20; exit 2; }
grep -E "in sync|Done" "$WORK/push.log" | tail -2

count > "$WORK/after.txt"
INTEGRITY="$(python3 -c "import sqlite3,sys; print(sqlite3.connect(sys.argv[1]).execute('pragma integrity_check').fetchone()[0])" "$WORK/copy.db")"
echo "After: $(wc -l < "$WORK/after.txt") tables, $(awk '{s+=$2} END {print s}' "$WORK/after.txt") rows; integrity_check=$INTEGRITY"

# Every table that existed before must still exist with the same number of rows. New tables are listed.
FAIL=0
while read -r t n; do
  m="$(awk -v t="$t" '$1==t {print $2}' "$WORK/after.txt")"
  if [ -z "$m" ]; then echo "LOST TABLE: $t ($n rows)"; FAIL=1
  elif [ "$m" != "$n" ]; then echo "ROW COUNT CHANGED: $t $n -> $m"; FAIL=1; fi
done < "$WORK/before.txt"
awk 'NR==FNR {seen[$1]=1; next} !($1 in seen) {print "new table: " $1 " (" $2 " rows)"}' "$WORK/before.txt" "$WORK/after.txt"
[ "$INTEGRITY" = "ok" ] || FAIL=1
if [ "$FAIL" = 0 ]; then echo "OK: upgrade is additive; no table or row lost."; else echo "FAIL: do not deploy."; exit 1; fi

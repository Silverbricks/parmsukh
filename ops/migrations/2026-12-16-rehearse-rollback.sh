#!/bin/sh
# Rehearse a ROLLBACK of the CMS Phase 0 release (16 Dec 2026) on a THROWAWAY COPY of the live database: what happens if the new
# release is deployed (schema upgraded, new data written) and the previous image (a79a354, the live one) is then started again.
#
# Never touches the live database, the live volume or the running container. Steps:
#   1. consistent copy of the live database (SQLite online backup, live file opened read-only) into a root-only folder;
#   2. upgrade the copy to the new schema (as the deployment would), then write one row into a NEW table and set one
#      NEW column, to stand for data entered after the release;
#   3. run the OLD image's own start-up schema step (`prisma db push` with the schema built into that image, no
#      --accept-data-loss) against the copy and record whether it refuses;
#   4. start the OLD application against the upgraded copy WITHOUT that schema step, inside a container with no
#      network, and call its health endpoint and a page that reads the rebuilt tables;
#   5. integrity check, then delete the copy. Only table names, counts and status codes are printed.
#
# Usage on the server (as root): sh 2026-12-16-rehearse-rollback.sh /path/to/new/schema.prisma
set -eu

SCHEMA="${1:?give the path to the new prisma/schema.prisma}"
VOLUME_DB="${VOLUME_DB:-/var/lib/docker/volumes/parmsukh_parmsukh-data/_data/parmsukh.db}"
OLD_IMAGE="${OLD_IMAGE:-parmsukh-parmsukh}"
WORK="$(mktemp -d /root/parmsukh-rollback.XXXXXX)"
chmod 700 "$WORK"
trap 'rm -rf "$WORK"' EXIT
cp "$SCHEMA" "$WORK/schema.prisma"

python3 - "$VOLUME_DB" "$WORK/copy.db" <<'PY'
import sqlite3, sys
src = sqlite3.connect(f"file:{sys.argv[1]}?mode=ro", uri=True, timeout=60)
dst = sqlite3.connect(sys.argv[2]); src.backup(dst); dst.close(); src.close()
PY
count() { python3 - "$WORK/copy.db" <<'PY'
import sqlite3, sys
db = sqlite3.connect(sys.argv[1])
for (t,) in db.execute("select name from sqlite_master where type='table' and name not like 'sqlite_%' and name not like '_prisma%' order by name"):
    print(f'{t} {db.execute(f"select count(*) from \"{t}\"").fetchone()[0]}')
PY
}

echo "== 1. upgrade the copy to the new schema"
docker run --rm --user 0 --entrypoint "" -v "$WORK:/r" -e DATABASE_URL=file:/r/copy.db "$OLD_IMAGE" \
  sh -c './node_modules/.bin/prisma db push --schema /r/schema.prisma --skip-generate' > "$WORK/up.log" 2>&1 || { echo "FAIL: upgrade"; tail -5 "$WORK/up.log"; exit 2; }
echo "upgraded: $(count | wc -l) tables"

echo "== 2. data entered after the release (synthetic)"
python3 - "$WORK/copy.db" <<'PY'
import sqlite3, sys, datetime
db = sqlite3.connect(sys.argv[1]); now = datetime.datetime.utcnow().isoformat(timespec="milliseconds") + "Z"
db.execute("insert into EmailDelivery (id, tag, toMasked, toHash, status, error, attempts, createdAt, lastEvent) values ('rollback-test','security','ro***@example.com','0'||'0000000000000000000000000000000','SENT','',1,?,'')", (now,))
db.execute("insert into ContentRevision (id, entity, entityId, version, status, data, userName, reason, savedByName, createdAt) values ('rollback-test','KnowledgeArticle','x',1,'DRAFT','{}','','EDIT','',?)", (now,))
db.commit(); print("1 row in EmailDelivery, 1 row in ContentRevision")
PY
count > "$WORK/upgraded.txt"

echo "== 3. OLD image start-up schema step against the upgraded copy"
if docker run --rm --user 0 --entrypoint "" -v "$WORK:/r" -e DATABASE_URL=file:/r/copy.db "$OLD_IMAGE" \
  sh -c './node_modules/.bin/prisma db push --skip-generate' > "$WORK/down.log" 2>&1; then
  echo "RESULT: old schema step SUCCEEDED (it changed the copy):"
else
  echo "RESULT: old schema step REFUSED (nothing changed):"
fi
grep -iE "drop|data loss|warning|error|in sync" "$WORK/down.log" | head -8
count > "$WORK/after-down.txt"
if cmp -s "$WORK/upgraded.txt" "$WORK/after-down.txt"; then echo "tables and row counts unchanged by the old schema step"; else echo "CHANGED by the old schema step:"; diff "$WORK/upgraded.txt" "$WORK/after-down.txt" || true; fi

echo "== 4. OLD application on the upgraded copy, schema step skipped (no network)"
docker run --rm --user 0 --network none --entrypoint "" -v "$WORK:/r" -e DATABASE_URL=file:/r/copy.db -e NODE_ENV=production \
  -e AUTH_SECRET="$(head -c 48 /dev/urandom | base64 | tr -d '\n/+=' | cut -c1-48)" -e STORAGE_DIR=/r/storage "$OLD_IMAGE" sh -c '
  mkdir -p /r/storage
  ./node_modules/.bin/next start -p 3999 -H 127.0.0.1 > /r/app.log 2>&1 &
  for i in $(seq 1 60); do node -e "fetch(\"http://127.0.0.1:3999/api/health\").then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" && break; sleep 1; done
  for p in /api/health / /conditions /practitioners /knowledge /staff-login; do
    node -e "fetch(\"http://127.0.0.1:3999\"+process.argv[1]).then(r=>console.log(\"  \"+r.status+\" \"+process.argv[1])).catch(()=>console.log(\"  ERR \"+process.argv[1]))" "$p"
  done
  grep -ciE "prisma.*error|PrismaClient.*Error|no such column|no such table" /r/app.log | sed "s/^/  prisma errors in app log: /"
' 2>&1 | grep -E "^  " || true

INTEGRITY="$(python3 -c "import sqlite3,sys; print(sqlite3.connect(sys.argv[1]).execute('pragma integrity_check').fetchone()[0])" "$WORK/copy.db")"
echo "== 5. integrity_check=$INTEGRITY; copy deleted on exit"

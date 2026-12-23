#!/bin/sh
# PARMSUKH release deployment with checks and a full log (release readiness 13 Dec 2026).
# RUN ONLY AFTER THE OWNER'S WRITTEN INSTRUCTION ("DEPLOY PARMSUKH RELEASE <commit>"). Never stops or reloads nginx.
#
# Usage on the server, as root:   sh ops/deploy/deploy-release.sh <approved-commit>
# (run it from a checkout of the approved commit, or copy it to the server; it works in /opt/parmsukh)
#
# Steps, each logged to /root/parmsukh-backups/deploy-<time>.log, stopping at the first failure:
#   1. preconditions: the approved commit exists on origin/main; the live site answers; disk space;
#   2. fresh backup + restore test of that backup (both status files must say OK);
#   3. the current image is tagged parmsukh-parmsukh:<live commit> for rollback (ops/deploy/rollback-*.yml);
#   4. schema and row counts recorded BEFORE (copy of the live database, read-only);
#   5. upgrade rehearsed on a copy (ops/migrations/2026-12-17-rehearse-upgrade.sh, or REHEARSE_PATH): must print OK;
#   6. git checkout of the approved commit, build, start (the entrypoint applies the schema; Prisma refuses data loss);
#   7. health: /api/health and key pages must answer 200 within 3 minutes;
#   8. AFTER: integrity check, schema comparison and row counts (no table lost, no row count lower);
#   9. other sites on the server still answer.
# DRY_RUN=1 runs only the read-only checks (1, 4, 5) and changes nothing: no backup, tag, checkout, build or start.
#   With NEW_SCHEMA and REHEARSE set to local files, a commit that is not pushed yet can be checked, e.g.
#   DRY_RUN=1 NEW_SCHEMA=/tmp/x/schema.prisma REHEARSE=/tmp/x/rehearse-upgrade.sh LOGDIR=/tmp/x sh deploy-release.sh 6f75765
# On a failure after step 6 the log says how to roll back (§6 of ops/DEPLOYMENT-READINESS.md); it does not roll back
# by itself, so a person decides with the log in front of them.
set -eu

COMMIT="${1:?give the approved commit, e.g. 6f75765}"
APP_DIR="${APP_DIR:-/opt/parmsukh}"
COMPOSE="docker compose -f docker-compose.vps.yml"
VOLUME_DB="${VOLUME_DB:-/var/lib/docker/volumes/parmsukh_parmsukh-data/_data/parmsukh.db}"
DRY_RUN="${DRY_RUN:-0}"
LOGDIR="${LOGDIR:-/root/parmsukh-backups}"
STAMP="$(date -u +%Y%m%d-%H%M%S)"
LOG="$LOGDIR/deploy-$STAMP.log"
WORK="$(mktemp -d /root/parmsukh-deploy.XXXXXX)"; chmod 700 "$WORK"
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$LOGDIR"
log() { echo "$(date -u +%FT%TZ) $*" | tee -a "$LOG"; }
fail() { log "FAIL: $*"; log "Nothing further was changed by this script. See ops/DEPLOYMENT-READINESS.md §6 if the new version is running."; exit 1; }
code() { curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$1" || true; }

snapshot() { # $1 = output prefix: copy of the live db (read-only open), schema hash and row counts, no records
  python3 - "$VOLUME_DB" "$WORK/$1.db" <<'PY'
import sqlite3, sys
src = sqlite3.connect(f"file:{sys.argv[1]}?mode=ro", uri=True, timeout=60); dst = sqlite3.connect(sys.argv[2]); src.backup(dst); dst.close(); src.close()
PY
  python3 - "$WORK/$1.db" "$WORK/$1" <<'PY'
import sqlite3, sys
db = sqlite3.connect(sys.argv[1]); out = sys.argv[2]
rows = db.execute("select type, name, sql from sqlite_master where name not like 'sqlite_%' order by type, name").fetchall()
open(out + ".schema", "w").write("\n".join(f"{t} {n}: {s}" for t, n, s in rows) + "\n")
with open(out + ".counts", "w") as f:
    for (t,) in db.execute("select name from sqlite_master where type='table' and name not like 'sqlite_%' and name not like '_prisma%' order by name"):
        f.write(f'{t} {db.execute(f"select count(*) from \"{t}\"").fetchone()[0]}\n')
print(db.execute("pragma integrity_check").fetchone()[0])
PY
}

cd "$APP_DIR"
log "== PARMSUKH deployment of $COMMIT (log: $LOG)"
LIVE="$(git rev-parse --short HEAD)"
log "live commit: $LIVE"

log "== 1. preconditions"
if [ "$DRY_RUN" = 1 ] && [ -n "${NEW_SCHEMA:-}" ]; then log "dry run: commit check skipped (local schema file given)"
else git fetch -q origin main; git merge-base --is-ancestor "$COMMIT" origin/main || fail "$COMMIT is not on origin/main (push it first)"; fi
[ "$(code http://127.0.0.1:3150/api/health)" = 200 ] || fail "the live site does not answer /api/health before deploying"
FREE_KB="$(df -Pk /var/lib/docker | awk 'NR==2 {print $4}')"; [ "$FREE_KB" -gt 3000000 ] || fail "less than 3 GB free for the build"
log "ok: commit on origin/main, live site healthy, ${FREE_KB} KB free"

if [ "$DRY_RUN" != 1 ]; then
log "== 2. fresh backup and restore test"
/root/parmsukh-ops/parmsukh-backup.sh >> "$LOG" 2>&1 || fail "backup script"
/root/parmsukh-ops/parmsukh-restore-test.sh >> "$LOG" 2>&1 || fail "restore test script"
B="$(cat "$LOGDIR/last-backup-status")"; R="$(cat "$LOGDIR/last-restore-test-status")"
log "backup: $B"; log "restore test: $R"
case "$B" in OK*) ;; *) fail "backup status is not OK";; esac
case "$R" in OK*) ;; *) fail "restore test status is not OK";; esac

log "== 3. tag the current image for rollback"
docker tag parmsukh-parmsukh "parmsukh-parmsukh:$LIVE"
log "tagged parmsukh-parmsukh:$LIVE ($(docker image inspect "parmsukh-parmsukh:$LIVE" --format '{{.Id}}' | cut -c1-19))"
else log "dry run: steps 2 (backup) and 3 (image tag) skipped"; fi

log "== 4. schema and row counts before"
INT_BEFORE="$(snapshot before)"
log "before: $(wc -l < "$WORK/before.counts") tables, $(awk '{s+=$2} END {print s}' "$WORK/before.counts") rows, integrity=$INT_BEFORE"
[ "$INT_BEFORE" = ok ] || fail "integrity check failed BEFORE deploying: investigate first"

log "== 5. rehearse the upgrade on a copy"
if [ -n "${NEW_SCHEMA:-}" ]; then cp "$NEW_SCHEMA" "$WORK/new-schema.prisma"; cp "${REHEARSE:?REHEARSE too}" "$WORK/rehearse.sh"
else git show "$COMMIT:prisma/schema.prisma" > "$WORK/new-schema.prisma"; git show "$COMMIT:${REHEARSE_PATH:-ops/migrations/2026-12-17-rehearse-upgrade.sh}" > "$WORK/rehearse.sh"; fi
sh "$WORK/rehearse.sh" "$WORK/new-schema.prisma" >> "$LOG" 2>&1 || fail "upgrade rehearsal (see log)"
grep -q "OK: upgrade is additive" "$LOG" || fail "upgrade rehearsal did not print OK"
log "ok: rehearsal passed"
if [ "$DRY_RUN" = 1 ]; then log "== DRY RUN complete: checks 1, 4, 5 passed; nothing was changed."; exit 0; fi

log "== 6. build and start $COMMIT"
git -c advice.detachedHead=false checkout -q "$COMMIT"
$COMPOSE build >> "$LOG" 2>&1 || { git checkout -q "$LIVE"; fail "build failed (live version untouched, checkout restored)"; }
$COMPOSE up -d >> "$LOG" 2>&1 || fail "start failed: roll back (§6)"
log "started; waiting for health"

log "== 7. health"
OK=0; for i in $(seq 1 36); do [ "$(code http://127.0.0.1:3150/api/health)" = 200 ] && { OK=1; break; }; sleep 5; done
[ "$OK" = 1 ] || { docker logs --tail 40 parmsukh-parmsukh-1 2>&1 | grep -viE "key|secret|password|token" >> "$LOG"; fail "no healthy answer in 3 minutes: roll back (§6)"; }
for p in / /health-library /treatments/ayurveda /treatments/herbal-care /find-care/practitioners /knowledge /anatomy /staff-login /login; do
  c="$(code "http://127.0.0.1:3150$p")"; log "  $c $p"; [ "$c" = 200 ] || fail "$p answered $c: roll back (§6)"
done

log "== 8. after: integrity, schema comparison, row counts"
INT_AFTER="$(snapshot after)"
log "after: $(wc -l < "$WORK/after.counts") tables, $(awk '{s+=$2} END {print s}' "$WORK/after.counts") rows, integrity=$INT_AFTER"
[ "$INT_AFTER" = ok ] || fail "integrity check failed AFTER deploying: roll back (§6) and restore if needed"
LOST=0
while read -r t n; do
  m="$(awk -v t="$t" '$1==t {print $2}' "$WORK/after.counts")"
  if [ -z "$m" ]; then log "LOST TABLE: $t ($n rows)"; LOST=1; elif [ "$m" -lt "$n" ]; then log "FEWER ROWS: $t $n -> $m"; LOST=1; fi
done < "$WORK/before.counts"
[ "$LOST" = 0 ] || fail "data check failed: roll back (§6) and restore the step-2 backup"
log "schema changes (objects added/changed):"
diff "$WORK/before.schema" "$WORK/after.schema" | grep -E "^>" | cut -c1-160 | sed 's/^/  /' >> "$LOG" || true
log "  $(diff "$WORK/before.schema" "$WORK/after.schema" | grep -c '^>' || true) schema lines added or changed, $(diff "$WORK/before.schema" "$WORK/after.schema" | grep -c '^<' || true) removed or replaced (table rebuilds show as replaced)"

log "== 9. other sites on this server"
for host in sidebooster.com rudracoin.com; do log "  $(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "https://$host/" || true) https://$host/"; done

log "== DONE: $COMMIT is live (previous: $LIVE, rollback image parmsukh-parmsukh:$LIVE)."
log "Next: production checks in ops/DEPLOYMENT-READINESS.md §4 (sign-in, dashboards, plans, notifications), then the release sign-off."

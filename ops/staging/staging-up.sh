#!/bin/sh
# Deploy a commit to STAGING (never production). Usage on the server:  sh ops/staging/staging-up.sh <commit>
#   - checks out <commit> in /opt/parmsukh-staging (its own clone; production in /opt/parmsukh is not touched);
#   - first run: creates /opt/parmsukh-staging/.env.staging with fresh random secrets (mode 600, never printed);
#   - builds and starts the parmsukh-staging project (app on 127.0.0.1:3160 + email/SMS sandbox);
#   - loads TEST data (prisma/seed-staging.ts) and checks that key pages answer.
# Does not touch nginx, DNS, production containers, volumes or backups.
set -eu
COMMIT="${1:?usage: staging-up.sh <commit>}"
DIR=/opt/parmsukh-staging
ENVF="$DIR/.env.staging"
COMPOSE="docker compose -f $DIR/ops/staging/docker-compose.staging.yml"
log() { echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) $*"; }

if [ ! -d "$DIR/.git" ]; then
  log "first run: cloning into $DIR"
  git clone -q "$(git -C /opt/parmsukh remote get-url origin)" "$DIR"
fi
cd "$DIR"
git fetch -q origin
git checkout -q --detach "$COMMIT"
log "staging checkout: $(git rev-parse --short HEAD)"

if [ ! -f "$ENVF" ]; then
  umask 077
  {
    echo "AUTH_SECRET=$(openssl rand -hex 32)"
    echo "HEALTH_DATA_KEY=$(openssl rand -base64 32)"
    echo "SEED_SUPERADMIN_EMAIL=test-super-admin@example.com"
    echo "SEED_SUPERADMIN_PASSWORD=$(openssl rand -base64 18 | tr -d '/+=')"
    echo "STAGING_TEST_PASSWORD=$(openssl rand -base64 18 | tr -d '/+=')"
  } > "$ENVF"
  log "created $ENVF with fresh staging-only secrets (not printed; read it on the server when you need to sign in)"
fi

$COMPOSE build -q app
$COMPOSE up -d
log "waiting for health"
i=0
until [ "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3160/)" = "200" ]; do
  i=$((i + 1)); [ $i -gt 60 ] && { log "FAIL: staging did not become healthy"; $COMPOSE logs --tail 30 app | grep -v -iE "secret|password|key="; exit 1; }
  sleep 5
done
$COMPOSE exec -T app ./node_modules/.bin/tsx prisma/seed-staging.ts
for p in / /shop /login /staff-login /verify-email /reset-password /robots.txt; do
  log "  $(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:3160$p") $p"
done
log "DONE: staging runs $(git rev-parse --short HEAD) on 127.0.0.1:3160 (production untouched)"

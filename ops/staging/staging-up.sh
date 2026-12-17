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

# Online payments (17 Dec 2026): unless the owner has put the providers' own TEST keys in .env.staging, staging uses the
# sandbox's Razorpay and Stripe stand-ins (tests/helpers/fake-pay.mjs; published on 127.0.0.1:3162 for the browser,
# tunnel it with -L 3162:127.0.0.1:3162). Live keys are refused here, whatever the file says.
if ! grep -q '^RAZORPAY_KEY_ID=' "$ENVF" && ! grep -q '^STRIPE_SECRET_KEY=' "$ENVF"; then
  {
    echo "PAYMENTS_ALLOW_TEST=on"
    echo "RAZORPAY_KEY_ID=rzp_test_FAKE00000000001"
    echo "RAZORPAY_KEY_SECRET=rzp-fake-key-secret-for-tests-only"
    echo "RAZORPAY_WEBHOOK_SECRET=rzp-fake-webhook-secret-for-tests-only"
    echo "RAZORPAY_API_BASE=http://sandbox:2632"
    echo "RAZORPAY_CHECKOUT_JS=http://localhost:3162/rzp/checkout.js"
    echo "STRIPE_SECRET_KEY=sk_test_FAKE0000000000000000000001"
    echo "STRIPE_WEBHOOK_SECRET=whsec_FAKEtestsonly0000000000000001"
    echo "STRIPE_API_BASE=http://sandbox:2632"
  } >> "$ENVF"
  log "online payments on staging: TEST stand-ins (no real provider, no real money)"
fi
if ! grep -q '^PAYPAL_CLIENT_ID=' "$ENVF"; then
  {
    echo "PAYPAL_CLIENT_ID=FAKE-paypal-client-id-tests-only"
    echo "PAYPAL_CLIENT_SECRET=FAKE-paypal-client-secret-tests-only"
    echo "PAYPAL_WEBHOOK_ID=FAKE-PAYPAL-WEBHOOK-ID-0001"
    echo "PAYPAL_ENV=sandbox"
    echo "PAYPAL_API_BASE=http://sandbox:2632/pp"
  } >> "$ENVF"
  log "PayPal on staging: TEST stand-in (no real provider, no real money)"
fi
if grep -qE '^(RAZORPAY_KEY_ID=rzp_live_|STRIPE_SECRET_KEY=(sk|rk)_live_|PAYPAL_ENV=live)' "$ENVF"; then
  log "FAIL: live payment keys in $ENVF; staging takes TEST keys only"; exit 1
fi

$COMPOSE build -q app
$COMPOSE up -d
# The payment and mail stand-ins read tests/helpers from a mounted folder: restart so they run the new code.
$COMPOSE restart sandbox >/dev/null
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

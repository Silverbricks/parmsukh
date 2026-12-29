#!/bin/sh
# PARMSUKH server monitor. Runs every 5 minutes from root's crontab:
#   */5 * * * * /root/parmsukh-ops/parmsukh-monitor.sh >> /root/parmsukh-backups/monitor.log 2>&1
#
# Checks: the site and its database answer /api/health; the app container is running and not restart-looping;
# disk, memory and CPU load; the daily backup and the monthly restore test succeeded recently; a burst of server
# errors in the app log; email sending works (the "mail" field of /api/health, 29 Dec 2026).
#
# Alerts: an email through the site's own Resend account (key and sender read from /opt/parmsukh/.env, never
# printed) to ALERT_EMAIL in /root/parmsukh-ops/monitor.conf. One email when a check fails, a reminder every
# REMIND_HOURS while it stays failed, and one when it recovers. Optional: HEARTBEAT_URL (e.g. healthchecks.io) is
# pinged every run, so an outside service alerts if this server stops running the monitor at all.
# When email itself is broken the alert email cannot arrive either: the failure is still logged, written to
# last-monitor-status and sent to HEARTBEAT_URL/fail, and an uptime keyword check on "mail":"ok" alerts independently.
#
# Privacy: alerts and logs contain check names and numbers only. Never patient data, log lines, keys or passwords.
set -u
CONF="${CONF:-/root/parmsukh-ops/monitor.conf}"
APP_DIR="${APP_DIR:-/opt/parmsukh}"
STATE_DIR="${STATE_DIR:-/root/parmsukh-backups/monitor-state}"
BACKUP_DIR="${BACKUP_DIR:-/root/parmsukh-backups}"
CONTAINER="${CONTAINER:-parmsukh-parmsukh-1}"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:3150/api/health}"
ALERT_EMAIL=""; HEARTBEAT_URL=""
DISK_MAX=85; MEM_MIN_PCT=10; LOAD_FACTOR=2; ERRORS_MAX=20; BACKUP_MAX_HOURS=26; RESTORE_MAX_DAYS=32; REMIND_HOURS=6
[ -f "$CONF" ] && . "$CONF"
umask 077
mkdir -p "$STATE_DIR"
NOW=$(date +%s)
HOST=$(hostname)
FAILS=""

fail() { FAILS="$FAILS$1|$2
"; }

# 1. Site and database
body=$(curl -s -m 10 -w '\n%{http_code}' "$HEALTH_URL" 2>/dev/null)
code=$(printf '%s' "$body" | tail -n1)
json=$(printf '%s' "$body" | head -n1)
if [ "$code" != "200" ]; then
  db=$(printf '%s' "$json" | grep -o '"database":"[a-z]*"' | cut -d'"' -f4)
  st=$(printf '%s' "$json" | grep -o '"storage":"[a-z]*"' | cut -d'"' -f4)
  fail site "Health check returned HTTP ${code:-none} (database: ${db:-unknown}, storage: ${st:-unknown})"
fi

# 1b. Email sending (patients need it for sign-in and registration codes)
mail=$(printf '%s' "$json" | grep -o '"mail":"[a-z_]*"' | cut -d'"' -f4)
case "$mail" in
  failing) fail email "Email sending is failing: patients cannot receive sign-in or registration codes (check the Resend key and sender)";;
  not_configured) fail email "Email sending is not configured: patients cannot receive sign-in or registration codes";;
esac

# 2. Container running and not restart-looping
running=$(docker inspect -f '{{.State.Running}}' "$CONTAINER" 2>/dev/null || echo missing)
restarts=$(docker inspect -f '{{.RestartCount}}' "$CONTAINER" 2>/dev/null || echo 0)
[ "$running" = "true" ] || fail container "App container is not running (state: $running)"
prev=$(cat "$STATE_DIR/restarts" 2>/dev/null || echo "$restarts")
echo "$restarts" > "$STATE_DIR/restarts"
[ "$restarts" -gt "$prev" ] 2>/dev/null && fail restarts "App container restarted $((restarts - prev)) time(s) in the last 5 minutes"

# 3. Disk, memory, CPU
disk=$(df -P / | awk 'NR==2 {gsub("%","",$5); print $5}')
[ "${disk:-0}" -ge "$DISK_MAX" ] && fail disk "Disk ${disk}% full (limit ${DISK_MAX}%)"
mem=$(awk '/MemTotal/ {t=$2} /MemAvailable/ {a=$2} END {printf "%d", a*100/t}' /proc/meminfo)
[ "${mem:-100}" -lt "$MEM_MIN_PCT" ] && fail memory "Only ${mem}% memory available (limit ${MEM_MIN_PCT}%)"
cpus=$(nproc)
load=$(awk '{print $2}' /proc/loadavg)
awk -v l="$load" -v c="$cpus" -v f="$LOAD_FACTOR" 'BEGIN {exit !(l > c*f)}' && fail cpu "CPU load ${load} (5-min average) on ${cpus} CPUs"

# 4. Backups
age_hours() { [ -f "$1" ] && echo $(( (NOW - $(stat -c %Y "$1")) / 3600 )) || echo 99999; }
b="$BACKUP_DIR/last-backup-status"
if ! head -c 2 "$b" 2>/dev/null | grep -q OK; then fail backup "Last backup FAILED or never ran (see backup.log)"
elif [ "$(age_hours "$b")" -gt "$BACKUP_MAX_HOURS" ]; then fail backup "No backup for $(age_hours "$b") hours"; fi
r="$BACKUP_DIR/last-restore-test-status"
if [ -f "$r" ]; then
  if ! head -c 2 "$r" | grep -q OK; then fail restore "Last monthly restore test FAILED (see restore-test.log)"
  elif [ "$(age_hours "$r")" -gt $((RESTORE_MAX_DAYS * 24)) ]; then fail restore "No restore test for $(( $(age_hours "$r") / 24 )) days"; fi
fi

# 5. Burst of server errors (counted only; the lines themselves are never copied anywhere)
errors=$(docker logs --since 5m "$CONTAINER" 2>&1 | grep -c '^\[error\]\|⨯' || true)
[ "${errors:-0}" -gt "$ERRORS_MAX" ] && fail errors "${errors} server errors in the last 5 minutes (limit ${ERRORS_MAX})"

# --- Alerts -------------------------------------------------------------------------------------------------------
send_mail() { # $1 subject, $2 text
  [ -n "$ALERT_EMAIL" ] || { echo "$(date -u +%FT%TZ) no ALERT_EMAIL set: $1"; return 0; }
  key=$(grep -E '^RESEND_API_KEY=' "$APP_DIR/.env" | tail -1 | cut -d= -f2-)
  from=$(grep -E '^RESEND_FROM_EMAIL=' "$APP_DIR/.env" | tail -1 | cut -d= -f2-)
  [ -n "$key" ] && [ -n "$from" ] || { echo "$(date -u +%FT%TZ) email not configured: $1"; return 0; }
  payload=$(python3 -c 'import json,sys; print(json.dumps({"from":sys.argv[1],"to":[sys.argv[2]],"subject":sys.argv[3],"text":sys.argv[4]}))' "$from" "$ALERT_EMAIL" "$1" "$2")
  rc=$(printf '%s' "$payload" | curl -s -m 15 -o /dev/null -w '%{http_code}' -X POST https://api.resend.com/emails \
    -H "Authorization: Bearer $key" -H 'Content-Type: application/json' --data-binary @-)
  echo "$(date -u +%FT%TZ) alert email \"$1\" -> HTTP $rc"
}

active=""
printf '%s' "$FAILS" | while IFS='|' read -r name text; do
  [ -n "$name" ] || continue
  f="$STATE_DIR/fail-$name"
  if [ ! -f "$f" ]; then
    echo "$NOW" > "$f"; echo "$NOW" > "$f.sent"
    send_mail "[PARMSUKH ALERT] $text" "PARMSUKH monitor on $HOST found a problem:

  $text

Checked at $(date -u '+%Y-%m-%d %H:%M UTC'). You will get one email when it is fixed. Server guide: ops/monitor/MONITORING.md"
  elif [ $(( NOW - $(cat "$f.sent") )) -ge $(( REMIND_HOURS * 3600 )) ]; then
    echo "$NOW" > "$f.sent"
    send_mail "[PARMSUKH ALERT – still failing] $text" "Still failing since $(date -u -d "@$(cat "$f")" '+%Y-%m-%d %H:%M UTC'):

  $text"
  fi
done

# Recoveries: a check that was failing and is no longer in FAILS
for f in "$STATE_DIR"/fail-*; do
  [ -f "$f" ] || continue
  case "$f" in *.sent) continue;; esac
  name=${f##*/fail-}
  if ! printf '%s' "$FAILS" | grep -q "^$name|"; then
    since=$(date -u -d "@$(cat "$f")" '+%Y-%m-%d %H:%M UTC')
    rm -f "$f" "$f.sent"
    send_mail "[PARMSUKH OK] $name recovered" "The \"$name\" check on $HOST is passing again (failing since $since)."
  fi
done

n=$(printf '%s' "$FAILS" | grep -c '|' || true)
status="OK"; [ "$n" -gt 0 ] && status="FAIL $n"
echo "$status $(date -u +%FT%TZ) disk=${disk}% mem_free=${mem}% load=${load} errors5m=${errors} http=${code:-none} mail=${mail:-none}" > "$BACKUP_DIR/last-monitor-status"
[ "$n" -gt 0 ] && printf '%s' "$FAILS" | sed "s/^/$(date -u +%FT%TZ) FAIL /"

# Outside heartbeat (only when everything passed; the service alerts if pings stop or a /fail ping arrives)
if [ -n "$HEARTBEAT_URL" ]; then
  if [ "$n" -gt 0 ]; then curl -fsS -m 10 "$HEARTBEAT_URL/fail" >/dev/null 2>&1 || true
  else curl -fsS -m 10 "$HEARTBEAT_URL" >/dev/null 2>&1 || true; fi
fi
exit 0

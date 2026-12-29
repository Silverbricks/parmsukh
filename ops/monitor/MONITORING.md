# PARMSUKH monitoring and alerts

What watches the live site, what triggers an alert, and what to do when one arrives.
No patient information is ever written to monitoring logs or sent in alerts: only check names and numbers.

## The pieces

| Piece | Where | What it does |
|---|---|---|
| Health check | `https://www.parmsukh.com/api/health` | Answers `{"status":"ok","database":"ok","storage":"ok",…}` with HTTP 200 when the app, the database and document storage respond; HTTP 503 and `"status":"error"` otherwise. Also `"mail":"ok"`, `"failing"`, `"not_configured"` or `"unknown"`: whether email sending works (see below); it never changes the HTTP status. No data, settings or secrets. |
| Server monitor | `/root/parmsukh-ops/parmsukh-monitor.sh`, every 5 minutes (root cron) | Health check, app container running / restart loop, disk, memory, CPU load, last backup and restore test, bursts of server errors. Emails `ALERT_EMAIL` once when a check fails, every 6 hours while it stays failed, and once when it recovers. |
| Outside uptime monitor | UptimeRobot (owner's account) | Calls the health check from outside every 5 minutes; alerts if the site is unreachable even when the server itself is down. |
| Server heartbeat (optional) | healthchecks.io (owner's account) | The monitor pings it every run; it alerts if the pings stop (server down or cron broken). |
| Error log lines | app log (`docker compose logs`) | Each server error is one line: `[error] METHOD /path route=… name=… digest=…`. No message text, form data, headers or cookies. |
| Log rotation | Docker (`/etc/docker/daemon.json`) | 3 files × 10 MB per container, so logs never fill the disk. |
| Backups | see `ops/backup/RECOVERY.md` | Daily 03:15 UTC; the monitor alerts if the newest successful backup is older than 26 hours or the monthly restore test failed. |

Status files (root only, in `/root/parmsukh-backups/`): `last-monitor-status`, `last-backup-status`, `last-restore-test-status`, and `monitor.log`.

## Alert limits

Defaults, changeable in `/root/parmsukh-ops/monitor.conf` (example: `ops/monitor/monitor.conf.example`):

| Check | Alerts when |
|---|---|
| Site / database / storage | `/api/health` is not HTTP 200 |
| Container | the app container is not running, or restarted since the last check |
| Disk | 85 % or more used |
| Memory | less than 10 % available |
| CPU | 5-minute load average above 2 × number of CPUs |
| Backup | last backup failed, or none in 26 hours |
| Restore test | last monthly test failed, or none in 32 days |
| Errors | more than 20 server errors in 5 minutes |
| Email | `/api/health` says `"mail":"failing"` or `"not_configured"` |

**Email check (29 Dec 2026).** `"mail":"failing"` when Resend refuses the key (checked at most every 10 minutes without sending anything), when the latest email was refused for its key or sender (Resend 401 / 403), or when the last 3 emails all failed. A repaired key reads `ok` again within 10 minutes. The admin area shows a red banner to every staff member while it is failing. Because the monitor's own alert emails go through the same Resend key, an email failure cannot be reported by email: set up the second UptimeRobot keyword monitor below (and `HEARTBEAT_URL`) so it reaches you another way.

## Setting up (owner)

1. **Alert email**: on the server, `cp ops/monitor/monitor.conf.example /root/parmsukh-ops/monitor.conf`, set `ALERT_EMAIL`, `chmod 600`. Alerts are sent through the site's Resend account, so parmsukh.com must show **Verified** in Resend.
2. **UptimeRobot** (free): New monitor → type **Keyword**, URL `https://www.parmsukh.com/api/health`, keyword `"status":"ok"` (alert when keyword *not* present), interval 5 minutes, alert contact = your email (and the mobile app for push alerts).
2b. **UptimeRobot email check**: a second Keyword monitor on the same URL with keyword `"mail":"ok"` (alert when *not* present), interval 15 minutes. It alerts through UptimeRobot (its email or mobile app), not through the site's Resend account, so it still works when the site's email is broken. Use a personal address that is not on parmsukh.com.
3. **healthchecks.io** (optional, free): create a check with period 5 minutes and grace 10 minutes, copy its ping URL into `HEARTBEAT_URL`. Optionally also put a second check's URL in `/root/parmsukh-ops/heartbeat-backup.url` so backups report there too.

## When an alert arrives

| Alert | First steps |
|---|---|
| Health check returned HTTP 503 / none | `cd /opt/parmsukh && docker compose -f docker-compose.vps.yml ps` and `… logs --tail 100`. If the container is stopped: `… up -d`. If `database: error`, check disk space (`df -h /`). |
| Container not running / restarted | `… logs --tail 200` for the start-up error; `… up -d`. Repeated restarts after a deploy: roll back to the previous commit (see deployment checklist). |
| Disk full | `docker system df`; remove old images with `docker image prune` (never `docker volume prune`: the volume holds the database and documents). Check `/root/parmsukh-backups` size. |
| Memory / CPU | `top` or `docker stats --no-stream`; other sites share this server, so check which container is busy. |
| Backup / restore test | Read `/root/parmsukh-backups/backup.log` or `restore-test.log`; run the script by hand; see `ops/backup/RECOVERY.md`. |
| Email sending failing | Admin → Email delivery shows the reason of the latest failures. `401` = the key is wrong or revoked: create a new **sending access** key in Resend, put it in `/opt/parmsukh/.env` as `RESEND_API_KEY`, then `docker compose -f docker-compose.vps.yml up -d --no-deps --no-build --force-recreate parmsukh` (recreates only the app container with the new setting, no rebuild; a plain `restart` does not reread `.env`). `403` = the sender domain is not verified in Resend. Then: failed notifications retry automatically (3 tries); those past their tries need **Retry now** in Admin → Notifications → History. Failed sign-in codes are not resent: patients ask for a new code. |
| Server errors | `… logs --since 15m | grep '^\[error\]'` shows which pages fail; the `digest` matches the full error Next.js printed just before it. |

Never stop nginx: it serves other sites on this server too.

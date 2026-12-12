# PARMSUKH – Backups and recovery

## What is backed up

One encrypted archive per night contains everything needed to rebuild the site:

| Item | Where it lives in production | Why it matters |
|---|---|---|
| Database (`parmsukh.db`) | Docker volume `parmsukh_parmsukh-data` → `/data/parmsukh.db` | All accounts, bookings, orders, content, audit log |
| Uploaded files (`storage/`) | same volume → `/data/storage` | Patient attachments, practitioner documents, product and anatomy images |
| `app.env` (copy of `/opt/parmsukh/.env`) | `/opt/parmsukh/.env` | **HEALTH_DATA_KEY** (without it encrypted addresses, emergency contacts and medical cards cannot be read), AUTH_SECRET, email settings |
| `docker-compose.vps.yml` | `/opt/parmsukh/` | Port and volume settings |

The database copy is taken with SQLite's online backup method, so it is consistent even while the site is in use. Live data is only read.

## Schedule, location and retention

| Job | When (server time, UTC) | Script |
|---|---|---|
| Backup | every night 03:15 | `/root/parmsukh-ops/parmsukh-backup.sh` |
| Restore test | 1st of each month 04:45 | `/root/parmsukh-ops/parmsukh-restore-test.sh` |

- Files: `/root/parmsukh-backups/daily/parmsukh-YYYYMMDD-HHMM.tar.gz.gpg` plus a `.sha256` checksum.
- Kept for 30 days; older ones are deleted automatically.
- Folders are `700` and files `600`, owned by root. Nobody else on the server can read them.
- Logs: `/root/parmsukh-backups/backup.log`, `/root/parmsukh-backups/restore-test.log`.
- Last result: `/root/parmsukh-backups/last-backup-status` and `last-restore-test-status` (`OK …` or `FAIL … step=…`).

## Encryption key – keep an offline copy

Archives are encrypted with GPG (AES-256, with an integrity check). The key is `/root/.parmsukh-backup.key` (read-only, root only).
**If the server is lost and you have no copy of this key, the backups cannot be opened.** Copy it once to a safe place
(a password manager or an encrypted USB drive), never into email, chat or GitHub:

```sh
scp root@<server>:/root/.parmsukh-backup.key ./parmsukh-backup.key   # then store it in your password manager and delete the local file
```

For off-site safety, also copy recent archives off the server from time to time (they are useless without the key):

```sh
scp root@<server>:/root/parmsukh-backups/daily/parmsukh-*.tar.gz.gpg* ./parmsukh-offsite/
```

## What the monthly restore test proves

It takes the newest archive, checks its checksum, decrypts and unpacks it **into a temporary folder**, runs SQLite's
integrity check, confirms every table has the same number of rows as when the backup was made, and that the number of
uploaded files matches. It then deletes the temporary folder. It never touches the live database, the live upload folder
or the running site.

## Checking backups by hand

```sh
cat /root/parmsukh-backups/last-backup-status
cat /root/parmsukh-backups/last-restore-test-status
ls -la /root/parmsukh-backups/daily | tail
/root/parmsukh-ops/parmsukh-restore-test.sh    # safe to run at any time
```

## Recovery procedure (restore production from a backup)

Only do this when the live data is damaged or lost, and only with the owner's approval. Total time: about 10 minutes.

1. **Save the current state first** (even if damaged), so nothing is lost by the restore:
   ```sh
   /root/parmsukh-ops/parmsukh-backup.sh
   ```
2. **Choose the archive** to restore (normally the newest good one) and unpack it into a temporary folder:
   ```sh
   F=/root/parmsukh-backups/daily/parmsukh-YYYYMMDD-HHMM.tar.gz.gpg
   (cd /root/parmsukh-backups/daily && sha256sum -c "$(basename $F).sha256")
   R=$(mktemp -d /root/parmsukh-restore.XXXXXX)
   gpg --batch --pinentry-mode loopback --passphrase-file /root/.parmsukh-backup.key --decrypt "$F" | tar -C "$R" -xzf -
   python3 -c "import sqlite3;print(sqlite3.connect('$R/parmsukh/parmsukh.db').execute('PRAGMA integrity_check').fetchone())"
   ```
3. **Stop only the PARMSUKH container** (never stop nginx – it serves other sites):
   ```sh
   cd /opt/parmsukh && docker compose -f docker-compose.vps.yml stop
   ```
4. **Put the data back** into the volume (the app runs as the `parmsukh`/node user):
   ```sh
   V=/var/lib/docker/volumes/parmsukh_parmsukh-data/_data
   cp "$R/parmsukh/parmsukh.db" "$V/parmsukh.db"
   rm -rf "$V/storage" && cp -a "$R/parmsukh/storage" "$V/storage"
   chown -R --reference="$V" "$V/parmsukh.db" "$V/storage"
   ```
   If the server itself was rebuilt, also restore `/opt/parmsukh/.env` from `$R/parmsukh/app.env` (`chmod 600`).
   The HEALTH_DATA_KEY in `.env` must be the one from the same backup, or encrypted fields cannot be read.
5. **Start and check**:
   ```sh
   docker compose -f docker-compose.vps.yml up -d
   curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3150/
   ```
   Then sign in at `/staff-login`, open a few pages, and check that sidebooster.com and rudracoin.com still answer.
6. **Clean up** the temporary folder: `rm -rf "$R"`. Record the restore (date, archive used, reason) in the change log.

## Rebuilding on a new server

Install Docker, `git clone` the repository to `/opt/parmsukh`, restore `.env` and `docker-compose.vps.yml` from the
archive, create the volume by running `docker compose -f docker-compose.vps.yml up -d` once, stop it, then follow steps
4–5 above. Re-create the nginx site and certificate for www.parmsukh.com (proxy to `127.0.0.1:3150`).

## Older backups

Backups made by hand before 12 Dec 2026 (`/root/parmsukh-backups/data-*.tgz`) are **not encrypted**; their permissions
were tightened to root-only (`600`). They can be deleted once the owner is satisfied the encrypted nightly backups work.

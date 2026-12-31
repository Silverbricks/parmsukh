# Health-data key rotation (HEALTH_DATA_KEY)

PBS-SRS-REMEDIATION-001, Workstream 3 item 3. This is the procedure for replacing the key that seals health data, and how it was tested.

**When to rotate:** only when the key may have been exposed. Examples: it appeared in a log, chat, screenshot or repository, or someone who knew it has left. There is no routine schedule. A rotation changes production data, so the owner approves each one.

## Production today (checked 31 Dec 2026, counts only)

The newest backup (parmsukh-20261231-0315) and the live database hold **no sealed data**:

- 0 sealed values;
- 0 sealed files;
- 0 private enquiries;
- 0 patients.

So a rotation today would re-seal nothing. The restore test's key check reports "valid, no sealed data in this backup to test": it confirms the backed-up key is a valid key, but it cannot yet prove the key opens real data. That proof starts with the first sealed record.

**The off-server copy of the key must exist before the first real patient record is stored.** From that record onward, losing the key means losing the data.

## What the key protects

- **Sealed text values** (`v1:<iv>:<tag>:<data>`, AES-256-GCM), in every `…Enc` column and in sealed JSON columns.
  - On the test database this was 34 columns.
- **Sealed files** in the storage folder (`<32 hex>.enc`, which start with "PSF1"): clinical and practitioner documents.
- **Two keyed lookup columns.** They are recomputed from the sealed value in the same row:
  - `PrivateEnquiry.emailHash`, from `emailEnc`;
  - `PushSubscription.endpointHash`, from `endpointEnc`.

The other `…Hash` columns are not affected by this key. They are either one-way hashes of secrets (passwords, codes, tokens) or keyed with AUTH_SECRET. A unit test lists every hash column. A new hash column fails that test until someone classifies it.

## How the app behaves during a rotation

While `HEALTH_DATA_KEY_PREVIOUS` is set:

- the app reads values and files sealed with either key;
- it finds enquiries and push subscriptions by either key's lookup value;
- it seals everything new with `HEALTH_DATA_KEY`.

This means the app keeps working normally from the restart until the re-sealing is finished.

## Tools

`scripts/rotate-health-key.ts` runs inside the app container and takes its keys from the container's environment only:

- `HEALTH_DATA_KEY` is the new key;
- `HEALTH_DATA_KEY_PREVIOUS` is the old key.

It prints counts per table and column. It never prints keys, values, names or addresses.

| Command | What it does |
|---|---|
| `node_modules/.bin/tsx scripts/rotate-health-key.ts` | Dry run. Counts what would change and changes nothing. |
| `… --apply --backup-taken` | Re-seals values and files and recomputes the lookups. Safe to run again: anything already under the new key is skipped. |
| `… --verify` | Checks that everything opens with the new key alone. Exit code 0 means no problems. |

Built-in safety:

- A value or file that opens with neither key is left exactly as it is and counted as "unopenable".
- A lookup that neither key produced is reported as "mismatch" and never overwritten.
- A clash on the unique push lookup is reported as "collision" and never forced.
- Files are replaced by writing a new copy and renaming it over the old one, so a file is never half-written.
- `--apply` refuses to run without `--backup-taken`.

## Before any production rotation (owner safeguards, 31 Dec 2026)

- A verified, restorable production backup: the restore test, including its key check, reports OK.
- The new key is stored in the owner's password manager **before** the re-sealing starts (step 3, before step 6). The new key must exist somewhere other than the application server.
- The old key is kept, labelled and dated, until every backup made with it has expired. See "Keys and backups" below.
- A production inventory, made before and after: the dry run gives the per-column counts before, and `--verify` gives them after.
- The post-rotation report: the counts from `--apply` and `--verify`, each with its exit code.
- The app must be on a version that understands `HEALTH_DATA_KEY_PREVIOUS` (F8 or later) for the whole rotation. An older image reads only `HEALTH_DATA_KEY`. Between steps 4 and 7 it would fail on values not yet re-sealed. After step 7 it is safe.

## Procedure (production)

Each step waits for the one before it to succeed. Stop at the first problem: the old key still opens everything.

1. **Backup.** Run the backup and then the restore test (`/root/parmsukh-ops/parmsukh-backup.sh`, then `parmsukh-restore-test.sh`). Both must report OK. The restore test also confirms that the backed-up key opens the backed-up data (see "Restore test" below).
2. **Keep the old key safe.** Every backup made before the rotation contains the old key in its `app.env`. The password manager must keep the old key, labelled with the date it stopped being used, until the last of those backups has expired (30 days on the server, longer for weekly off-server copies).
3. **Set the keys**, as root in `/opt/parmsukh`, without printing either key:
   ```sh
   cp -p .env /root/env-before-rotation && chmod 600 /root/env-before-rotation
   OLD="$(sed -n 's/^HEALTH_DATA_KEY=//p' .env)"; NEW="$(openssl rand -hex 32)"
   { grep -v '^HEALTH_DATA_KEY=\|^HEALTH_DATA_KEY_PREVIOUS=' .env; echo "HEALTH_DATA_KEY=$NEW"; echo "HEALTH_DATA_KEY_PREVIOUS=$OLD"; } > .env.new
   chmod 600 .env.new && mv .env.new .env; unset OLD NEW
   ```
   **Gate:** the owner copies the new key into the password manager themselves (`grep '^HEALTH_DATA_KEY=' .env` in their own session), and confirms the copy, before step 4.
4. **Restart** with the new settings: `docker compose -f docker-compose.vps.yml up -d`. Then check that `/api/health` reports ok and that a staff page showing sealed data opens normally.
5. **Dry run:** `docker exec parmsukh-parmsukh-1 node_modules/.bin/tsx scripts/rotate-health-key.ts`. Continue only if it shows `unopenable 0`, `mismatch 0` and "no problems".
6. **Apply:** `docker exec parmsukh-parmsukh-1 node_modules/.bin/tsx scripts/rotate-health-key.ts --apply --backup-taken`.
7. **Verify:** `docker exec parmsukh-parmsukh-1 node_modules/.bin/tsx scripts/rotate-health-key.ts --verify` must end in "no problems".
8. **Remove the old key from the server**, but not just because `--verify` passed. First confirm that the old key is in the password manager (see "Keys and backups"). Delete the `HEALTH_DATA_KEY_PREVIOUS=` line from `.env`, restart (step 4), and run `--verify` again.
9. **Back up again.** Run the backup and the restore test, which must open the data with the new key. Delete `/root/env-before-rotation` only after this backup is verified.

**Rolling back:**

- Before step 6: restore `/root/env-before-rotation` to `.env` and restart. Nothing has been re-sealed yet.
- After step 6: keep both keys set. Every value opens with one or the other, so nothing is lost, and the rotation can be finished later.

## Keys and backups

- **What a backup holds:** the database, the files and `app.env`, all encrypted with the backup key (/root/.parmsukh-backup.key, which this procedure does not change).
- **Old backups stay restorable without help:** a backup made before the rotation carries the old key inside its own `app.env`. A backup made during steps 3 to 8 carries both keys. One made after step 8 carries only the new key.
- **The off-server copies are the safety net:** if the server and its backup key are lost, an off-server backup copy can only be read with the backup key, and its health data only with the key that was in use when it was made. So the password manager keeps:
  - the backup key;
  - the current health-data key;
  - every earlier health-data key, until the last backup made with it has expired (30 days on the server, and as long as weekly off-server copies are kept).

## If a key becomes unavailable

| Situation | What happens | Recovery |
|---|---|---|
| Old key lost **before** step 6 | Nothing has been re-sealed. Reading needs the old key. | `/root/env-before-rotation`, the password-manager copy, or `app.env` inside any recent backup |
| Old key lost **after** step 7 | Nothing needs it any more, except older backups. | Older backups carry it in their own `app.env` |
| New key lost **after** step 6 | Values re-sealed with it cannot be read. | Restore the last pre-rotation backup with the old key. Anything written after the rotation is lost. **This is why the step 3 gate exists.** |
| Apply interrupted (crash, restart) | Some values are under the new key and some under the old. With both keys set, the app reads all of them. | Run `--apply` again: it re-seals only what is left |

## Restore test

`ops/backup/parmsukh-restore-test.sh` has a step named `key-check`:

1. It takes up to 5 sealed values and 2 sealed files from the restored copy.
2. It opens them with the HEALTH_DATA_KEY from the restored `app.env`, using node inside the app container, because the host has no AES-GCM tool. The key passes only through a pipe: never on a command line, never in a file outside the private work folder, never in output.
3. The status line gains `key: values=<n> files=<n> opened=<n> failed=0`. When a backup holds no sealed data, it says `key: valid, no sealed data in this backup to test`. Any failure fails the restore test.

**Not yet installed:** the installed server copy (`/root/parmsukh-ops/`) and its monthly cron are unchanged. They change only with owner approval.

**Trial run, 31 Dec 2026:**
- I ran the new version once from the repository copy against the newest real backup, with its status written to a throwaway file and no heartbeat. Result: OK, 109 tables, 1,960 rows, `key: values=0 files=0`. That run used the earlier wording; the message for an empty backup was added afterwards.
- Its work folder was deleted. The installed checker, its status file and the cron were not touched.
- The six checker cases were also run with the production container's own Node, with the same results as locally.

## How it was tested (31 Dec 2026, local copies of the browser-test database)

**Rollback and recovery rehearsal** (96 sealed values):

| Case | Result |
|---|---|
| Before any change, old key only | All 96 opened |
| Apply interrupted (3 columns put back to old-key values), both keys | All 96 opened |
| Same, new key only | 33 unreadable, and `--verify` refused. Re-running `--apply` re-sealed exactly those 33 |
| After the full rotation, new key only (what an older image also sees) | All 96 opened |
| New key lost: the pre-rotation copy with the old key | All 96 opened |


Unit tests (`tests/unit/key-rotation.test.mts`, 11 tests) cover:

- re-sealing, including values inside JSON;
- running twice;
- values and files under a foreign key left untouched;
- files;
- dual-key reads and lookups;
- lookup recompute rules;
- every lookup call site and every hash column classified;
- new files sealed with the new key only, and every place that seals files writes where the rotation looks;
- the runner never prints keys, and its error line is redacted.

Rehearsal on a copy of the database:

- Before re-sealing:
  - with the new key alone, `--verify` failed as expected (114 problems);
  - with both keys set, the app found the enquiry and push lookups and opened the sealed endpoint.
- Re-sealing:
  - the dry run changed nothing;
  - `--apply` without `--backup-taken` refused;
  - `--apply` re-sealed 119 values and 2 files and recomputed 1 enquiry and 2 push lookups, with 0 unopenable, mismatch or collision;
  - a second `--apply` re-sealed nothing.
- After re-sealing:
  - with the new key alone, `--verify` reported no problems;
  - with the old key alone, `--verify` failed as expected;
  - with the new key alone, the app found all lookups.

Restore-test checker: tested on its own. Good data passed with hex and base64 keys. Data sealed with another key, a malformed value, a tampered file and a missing key all failed. The database half of the check (Python) has not run yet: it runs for the first time on the server once approved.

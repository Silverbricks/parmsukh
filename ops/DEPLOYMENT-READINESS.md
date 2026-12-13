# PARMSUKH: deployment readiness report (13 Dec 2026)

For Dr Parmsukh and whoever performs the deployment. Status: **ready for deployment once the owner actions in §3 are
done. Not deployed.** Production is still on 722bd3a.

## 1. What would be deployed

Local commits on `main`, not pushed:

| Commit | Contents |
|---|---|
| ec0812c | Patient Registry update and Manage Practitioners module |
| 6813514 | Practitioner permissions: seven clinical functions and the approved category matrix |
| 7b13e88 | Find a Practitioner: filters, symptom matching with red-flag screen, verified badge, next available, expiry hiding |
| 56f23b5 | Clinical Management: consent, care assignment and transfer, records, recommendations, break-glass |
| ac7b5e9 | Patient documents, My care portal, practitioner dashboard and follow-up reminders |
| bd02c5a | Herbal Library, Ayurveda Knowledge Centre, condition libraries, admin roles, SEO report |
| 5f01e5c | Completion report and progress file |
| (this release) | Owner decisions of 13 Dec: six-state clinical workflow, configurable condition groups, Platform Admin and Verification Team scopes, patient treatment plans, deployment documents |

No change to `package.json`, `package-lock.json`, `Dockerfile` or `docker-entrypoint.sh` since 722bd3a. There are no new
dependencies, and nothing related to payments or AI.

## 2. Mandatory checks

| # | Check | Status | Evidence |
|---|---|---|---|
| 1 | Complete database backup and restore | **Passed** (re-run on the day) | Nightly encrypted backup 13 Dec 03:15 UTC OK. Restore test run on 13 Dec at 03:50 UTC on that backup: decrypted, integrity checked, 57 tables / 1,028 rows matched. Take a fresh backup immediately before deploying (§4 step 2) |
| 2 | Review commits and database changes | **Passed** | `ops/migrations/2026-12-13-DATABASE-CHANGES.md`: all additive. The upgrade was rehearsed on a copy of the live database (57 → 69 tables, 1,028 rows kept, integrity ok) |
| 3 | Rotate leaked keys, credentials and passwords | **Owner action: open** | Secrets pasted in chat earlier (Resend API key, super admin passwords) must be replaced. See §3 |
| 4 | Production environment variables and secrets | **Owner action: open** | Server `.env` has no `RESEND_API_KEY` and no super admin seed. `HEALTH_DATA_KEY` must be present before any clinical feature is used. See §3 |
| 5 | Build, migration, security and regression tests | **Passed** (local) | Production build OK; 439 unit tests; 254 / 254 passed, including the new tablet checks (768 and 1024 px: no public page or admin dashboard scrolls sideways). Typecheck clean. Dependency audit: 4 high advisories in the Prisma CLI's tooling (§5) |
| 6 | Authentication, role permissions, patient data isolation | **Passed** (local) | Browser tests cover staff two-step sign-in, every admin role's allowed and refused pages, practitioner-only clinical records, consent, patients seeing only their own records, and read-only treatment plans |
| 7 | Rollback procedure | **Ready** | §6. No database restore needed to go back |
| 8 | Final deployment confirmation | **Waiting** | After 3 and 4, the owner confirms in writing: "deploy" |

Clinical content: no unapproved clinical page is published by this release. New herb, Ayurveda and condition structures
are empty until qualified authors write and reviewers approve them.

## 3. Owner actions before deployment

1. **Rotate secrets.** Create a new Resend API key and delete the old one. Change every super admin password that was ever
   shared in chat. Keep them only in the server `.env` (chmod 600) and a password manager.
2. **Resend DNS.** Verify the sending domain in Resend; the GoDaddy `send` CNAME conflict must be resolved. Until then no
   emails go out: invitations, reminders, alerts, verification requests.
   **Staff two-step sign-in switches itself off when email is not configured.** Staff then sign in with a password only.
   Configure email so the emailed sign-in code is required again.
3. **Server `.env`.** Add `RESEND_API_KEY` (sending access only) and `RESEND_FROM_EMAIL`. Confirm `AUTH_SECRET` and `HEALTH_DATA_KEY` are set and backed
   up (the nightly backup includes `.env`; also keep an offline copy of `HEALTH_DATA_KEY`). Set `ALERT_EMAIL` in
   `/root/parmsukh-ops/monitor.conf`.
4. **Uptime monitoring.** Create an UptimeRobot (or similar) check on `https://www.parmsukh.com/api/health`.
5. **Legal.** Have a lawyer review the privacy policy, terms, consent wording and record-retention periods (clinical
   records, audit logs, backups) before real patients use clinical features.
6. **Write the go-ahead.** Confirm "deploy" in writing.

## 4. Deployment steps (after the go-ahead)

1. Push `main` to GitHub.
2. On the server, take and verify a fresh backup:
   `/root/parmsukh-ops/parmsukh-backup.sh && /root/parmsukh-ops/parmsukh-restore-test.sh`. Both status files must say OK.
3. Rehearse the upgrade on a copy (`ops/migrations/2026-12-13-DATABASE-CHANGES.md`). It must print "OK: upgrade is
   additive".
4. `cd /opt/parmsukh && git pull && docker compose -f docker-compose.vps.yml up -d --build`. The entrypoint applies the
   schema; Prisma refuses anything that would lose data.
5. Check:
   - `/api/health` returns 200.
   - The home page, `/conditions`, `/treatments/ayurveda`, `/treatments/herbal-care` and `/find-care/practitioners`
     return 200.
   - Staff sign-in works and asks for the emailed code.
   - `/admin/approvals` loads.
   - `/admin/conditions/groups` shows 10 / 8 / 6 groups.
   - The other sites on the server still answer (sidebooster.com, rudracoin.com).
6. Watch `/root/parmsukh-backups/monitor.log` for 30 minutes.

**Never stop or reload nginx** as part of this deployment. It serves other sites.

## 5. Security status

- **Server-side permissions.** Every server action and API route checks permissions on the server (audit of 13 Dec, plus
  today's changes). Role matrix: `ops/ROLES-AND-PERMISSIONS.md`.
- **Encryption.** Clinical text, documents, change reasons and status reasons are encrypted at rest (`HEALTH_DATA_KEY`).
  Emails contain no clinical information.
- **Sign-in and limits.** Staff use two-step sign-in by email code once email is configured (until then, password
  only: §3), with sessions of 8–10 hours. Rate limits and security
  headers are in place (live since 12 Dec).
- **Dependency audit.** 4 high-severity advisories, all in the Prisma command-line tool's configuration loader
  (`deepmerge-ts`, `effect`, via `@prisma/config`). That tool runs only at build and start-up on PARMSUKH's own schema,
  never on visitor input. The same versions are already live. The fix is Prisma 7, a major upgrade planned for the next
  release with full testing. No advisories affect the web application's runtime dependencies.
- **Lint.** The project has no ESLint configuration. Type checking (`tsc --noEmit`) is the static check and is clean.
  Adding ESLint is a recommended follow-up, not a release blocker.

## 6. Rollback

The release only adds tables, columns and status values, so the previous version runs on the upgraded database:

```sh
cd /opt/parmsukh && git checkout 722bd3a && docker compose -f docker-compose.vps.yml up -d --build
```

Restore the pre-deployment backup (`ops/backup/RECOVERY.md`) only if data was damaged. That restore loses anything
entered after the backup, so it is a last resort.

## 7. Deferred to the next release

- Payment gateway (Razorpay/Stripe).
- AI features.

Both have a design only (`ops/ARCHITECTURE-PAYMENTS-AI.md`). This release has no dependency on either.

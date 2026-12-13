# PARMSUKH: deployment readiness report (13 Dec 2026)

For Dr Parmsukh and whoever performs the deployment. Status: **development complete and tested; deployment NOT
authorised.** Production is still on 722bd3a. Deployment happens only after the owner actions in §3 and the written
instruction `DEPLOY PARMSUKH RELEASE <commit>`.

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
| 6f75765 | Owner decisions of 13 Dec: six-state clinical workflow, condition groups, role scopes, patient treatment plans |
| (release readiness) | Authenticator sign-in for all staff, security alerts, session revocation, audit search and export, plan-change and review notifications, approval history, email failure warning, patched Prisma tool dependencies, deployment and rollback scripts |

The release commit to name in the go-ahead is the **last** commit of this list (the release-readiness commit, written
after this report). `6f75765` alone would deploy without the security work below.

Dependencies: no new packages. `package.json` pins two patched sub-dependencies of the Prisma command-line tool
(`effect` 3.22.6, `deepmerge-ts` 8.0.2) and updates the development tool `tsx` to 4.23.16. Nothing related to payments
or AI.

## 2. Mandatory checks

| # | Check | Status | Evidence |
|---|---|---|---|
| 1 | Backup and restore | **Passed**; repeated automatically at deployment | Nightly encrypted backup 13 Dec 03:15 UTC OK; restore test 03:50 UTC: 57 tables / 1,028 rows matched. `deploy-release.sh` takes a fresh backup and restore-tests it before changing anything |
| 2 | Commits and database changes reviewed | **Passed** | `ops/migrations/2026-12-13-DATABASE-CHANGES.md`. All changes add tables or columns; every new column is optional or has a default. Upgrade rehearsed on copies of live data three times (latest 05:20 UTC: 57 → 69 tables, 1,028 rows kept, integrity ok) |
| 3 | Leaked credentials rotated | **Owner action: open** | §3.1. The live Super Admin password is the one in the server's `SEED_SUPERADMIN_PASSWORD` setting (checked 13 Dec without revealing it); it must be changed and the setting removed |
| 4 | Git history and environment checked | **Passed**, with owner actions | Full Git history scanned: no real keys or passwords, only test placeholders (`re_test_…`, test `AUTH_SECRET`, test `HEALTH_DATA_KEY`). Live settings checked by name and length only: `AUTH_SECRET` 64 chars, `HEALTH_DATA_KEY` 32 bytes, `RESEND_API_KEY` and `RESEND_FROM_EMAIL` present, `DEV_SHOW_OTP=false`, `NODE_ENV=production`. To fix: `STAFF_MFA=off` and `SEED_SUPERADMIN_PASSWORD` (§3.1, §3.3) |
| 5 | Build, migration, security and regression tests | **Passed** (local) | Production build OK; unit and browser suites all passing (numbers in `ops/COMPLETION-REPORT.md` §4); typecheck clean; `npm audit`: 0 vulnerabilities |
| 6 | Authentication, permissions, patient data isolation | **Passed** (local) | Browser tests: authenticator set-up and sign-in, replay refused, recovery codes single-use, lock after 5 wrong codes, Super Admin reset (not own), sign-out everywhere; every admin role's allowed and refused pages; patients see only their own records; treatment plans read-only for patients |
| 7 | Rollback | **Rehearsed** | §6. Rehearsed on a copy of live data on 13 Dec: the previous version runs on the upgraded database (all pages 200, no database errors) when started with the rollback file |
| 8 | Email | **Owner action: open** | DKIM and DMARC records are published; the Resend SPF/MX records are not (`send.parmsukh.com` points to another provider). No email has been sent from production in 14 days, so delivery is unproven. §3.2 |
| 9 | Final confirmation | **Waiting** | After §3, the owner writes `DEPLOY PARMSUKH RELEASE <commit>` |

Clinical content: no unapproved clinical page is published by this release. The herb, Ayurveda and condition structures
are empty until qualified authors write and reviewers approve them (`ops/CLINICAL-GOVERNANCE.md`).

## 3. Owner actions before deployment

1. **Rotate credentials.**
   - Create a new Resend API key (sending access only), put it in the server `.env`, delete the old key in Resend.
   - Change the Super Admin password (after deployment, from the admin area; or before, with a new value in the
     setting below and a restart), then **remove `SEED_SUPERADMIN_PASSWORD`** from `/opt/parmsukh/.env`. The start-up
     seed is skipped when it is empty and never changes an existing password.
   - Delete the old copies `/opt/parmsukh/.env.save` and `/opt/parmsukh/.env.save.1` (they hold earlier secrets).
   - Any password ever pasted into a chat or email: change it.
2. **Email (Resend).**
   - In GoDaddy DNS, replace the `send` CNAME (now pointing to `send.forge.rmta.net`) with the MX and TXT (SPF) records
     Resend shows for the domain. DKIM (`resend._domainkey`) and DMARC (`_dmarc`, `p=quarantine`) are already there.
   - In Resend, the domain must show **Verified**.
   - After deploying: Admin → Settings → **Send test email** must arrive; then test a password reset, a staff sign-in
     code, a practitioner invitation and a security alert (§4 step 4).
3. **Server settings (`/opt/parmsukh/.env`).** Remove `STAFF_MFA=off` so new staff must also confirm their work mailbox
   before setting up an authenticator. The authenticator itself does not depend on this setting.
4. **Security alerts.** Decide the alert address (for example a shared admin mailbox). After deployment, set it in Admin →
   Settings → Security alerts (Super Admin only). Until then alerts go to every Super Admin. Also set `ALERT_EMAIL` in
   `/root/parmsukh-ops/monitor.conf` for the server monitor.
5. **Authenticator app.** Every staff member needs one on their phone (Google Authenticator, Microsoft Authenticator,
   1Password or similar). The Super Admin sets theirs up at the first sign-in after deployment and must store the 8
   recovery codes safely: with only one Super Admin, the recovery codes are the only way back in if the phone is lost.
   Creating a second Super Admin account is recommended.
6. **Uptime monitoring.** An external check (UptimeRobot or similar) on `https://www.parmsukh.com/api/health`.
7. **Legal.** Lawyer review of the privacy policy, terms, consent wording and retention periods before real patients use
   clinical features.
8. **Go-ahead.** In writing: `DEPLOY PARMSUKH RELEASE <commit>`.

## 4. Deployment steps (after the go-ahead)

1. Push `main` to GitHub.
2. On the server: `cd /opt/parmsukh && git fetch && git show origin/main:ops/deploy/deploy-release.sh > /root/deploy-release.sh && sh /root/deploy-release.sh <commit>`.
   The script stops at the first failure and logs everything to `/root/parmsukh-backups/deploy-<time>.log`:
   1. preconditions (commit on `origin/main`, live site healthy, disk space);
   2. fresh backup and restore test (both must be OK);
   3. current image tagged `parmsukh-parmsukh:722bd3a` for rollback;
   4. schema and row counts recorded before;
   5. upgrade rehearsed on a copy (must print "OK: upgrade is additive");
   6. checkout, build, start (the entrypoint applies the schema; Prisma refuses anything that would lose data);
   7. health: `/api/health` and nine key pages answer 200 within 3 minutes;
   8. after: integrity check, schema comparison, row counts (no table lost, no table with fewer rows);
   9. the other sites on the server still answer.
   A dry run of steps 1, 4 and 5 ran on the server on 13 Dec 05:20 UTC: passed, nothing changed.
3. Production checks by a person (record results in the sign-off):
   - Super Admin signs in: password, then (with `STAFF_MFA` removed) the emailed code, then sets up the authenticator and
     saves the recovery codes. A second sign-in asks only for the authenticator code.
   - Admin → Staff shows the authenticator as "Set up"; Admin → Audit log shows `STAFF_TOTP_ENROLLED`.
   - Admin → Settings → Send test email arrives; set the security-alert address; an alert arrives there.
   - `/admin/approvals`, `/admin/conditions/groups` (10 / 8 / 6), `/admin/practitioners`, `/admin/patients` load.
   - A practitioner account signs in and opens its dashboard.
   - A test patient account: sign in, My care page loads.
   - Password reset email arrives (test account).
4. Watch `/root/parmsukh-backups/monitor.log` for 30 minutes; the admin area shows a red banner if emails fail.
5. Release sign-off: live commit, deployment log file name, migration result, test emails received, open items.

**Never stop or reload nginx.** It serves other sites.

## 5. Security status

- **Staff sign-in.** Every staff account (all roles except patients) must use an authenticator app (RFC 6238 codes),
  set up at the first sign-in after the password (and after the emailed code when email works). No setting switches it
  off. Codes cannot be reused; 5 wrong codes stop sign-in for 15 minutes and alert the admins; 8 single-use recovery
  codes are shown once and stored only as hashes; the secret is encrypted with `HEALTH_DATA_KEY`. A Super Admin can
  reset another person's authenticator (with a reason; never their own), which also signs that person out everywhere.
  Passkeys are not included in this release (they need a new dependency); the authenticator meets the requirement.
- **Limits and lockout.** Per-address limits on every sign-in and form; per-account lockout after 8 wrong passwords in
  15 minutes (staff) with an alert; patient accounts have their own lockout.
- **Sessions.** Staff 8–10 hours, patients 7 days; signed cookies checked against the database on every request.
  Password change, password reset, deactivation, authenticator reset and the new "Sign out on every device" end all
  sessions of that account at once.
- **Audit.** Sign-ins, failures (wrong password, wrong code, wrong authenticator code), password changes and resets,
  staff creation, activation and deactivation, authenticator set-up and reset, recovery-code use, sign-out everywhere,
  security setting changes, exports and all clinical access are recorded. The audit log can be searched by action,
  staff member, role, dates, record and text; Super Admin and Platform Admin can export it as CSV (the export is
  itself recorded). Nobody can edit or delete audit entries from the application.
- **Security alerts** (email, no patient data): staff lockout, failing authenticator codes, authenticator set-up and
  reset, recovery code used, staff account created or re-activated, staff password reset, alert address changed,
  emergency record access.
- **Encryption.** Clinical text, documents, reasons and authenticator secrets are encrypted at rest (`HEALTH_DATA_KEY`).
  Emails never contain clinical information.
- **Dependencies.** `npm audit`: 0 vulnerabilities. The four high advisories reported earlier were in the Prisma
  command-line tool (`deepmerge-ts`, `effect` via `@prisma/config`), which runs only at build and start-up on PARMSUKH's
  own schema, never on visitor input, so they were not reachable from the website. They are now fixed without Prisma 7
  by pinning the patched versions (`effect` 3.22.6, `deepmerge-ts` 8.0.2); `prisma validate`, `db push`, `generate`,
  the build and all tests pass with them. The moderate `esbuild` advisory (development server only) is fixed by `tsx`
  4.23.16. Prisma 7 stays a planned upgrade, no longer a security dependency.
- **Lint.** No ESLint configuration; `tsc --noEmit` is the static check and is clean. ESLint is a recommended
  follow-up, not a blocker.

## 6. Rollback

**Rehearsed on 13 Dec** (`ops/migrations/2026-12-13-rehearse-rollback.sh`, on a copy of live data):

- Starting the previous image normally does **not** work after the upgrade: its start-up schema step would remove the
  new tables and columns, Prisma refuses because they hold data, and the container stops. (Nothing is changed.)
- The previous application **does** run on the upgraded database when that step is skipped: every page answered 200 and
  there were no database errors. Data entered after the release stays in the database (unused by the old version) and
  is there again when the release is re-deployed.

Rollback (keeps all data), using the image tagged by `deploy-release.sh`:

```sh
cd /opt/parmsukh && git checkout 722bd3a
docker compose -f docker-compose.vps.yml -f <path>/rollback-722bd3a.yml up -d --no-build
```

`rollback-722bd3a.yml` is in `ops/deploy/` of the release (copy it out before checking out 722bd3a). It was validated on
the server with `docker compose config`. After a rollback, staff sign in with a password only (the old version has no
authenticator step) until the release is re-deployed.

Last resort, only if data was damaged: restore the backup taken in step 2 (`ops/backup/RECOVERY.md`). That loses
anything entered after the backup.

## 7. Deferred to the next release

- Payment gateway (Razorpay/Stripe) and AI features: design only (`ops/ARCHITECTURE-PAYMENTS-AI.md`). This release has
  no dependency on either.
- Passkeys for staff sign-in; Prisma 7 upgrade; ESLint.

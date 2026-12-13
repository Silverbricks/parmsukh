# PARMSUKH: development completion report

Date: 13 December 2026 · Branch: main (local) · Production: unchanged on 722bd3a

For Dr Parmsukh and the development team. Nothing has been pushed, merged or deployed. No production data, DNS,
environment variable or payment setting was changed. On the server only read-only checks and throwaway rehearsals ran
(listed in §7 and §8); every temporary copy was deleted.

## Final release report (release readiness instruction, 13 Dec 2026)

### 1. Completed development checklist

Owner decisions of 13 Dec (commit 6f75765), all built and tested: six-state clinical content workflow; configurable
condition groups (10 / 8 / 6); separate Homoeopathy, Ayurveda and herbal sections and relevant anatomy on condition
pages; Platform Admin and Verification Team scopes; patient treatment plans (Active, Paused, Completed, Discontinued).

Release readiness (this commit):

| Requirement | Delivered |
|---|---|
| MFA for privileged and sensitive accounts, not email alone | Authenticator app (RFC 6238) required for **every staff role**; set up at first sign-in; codes single-use; 8 single-use recovery codes stored as hashes; secret encrypted; no setting turns it off; staff sessions without it are refused |
| Rate limiting and lockout | Existing per-address limits and per-account password lockout kept; new: 5 wrong authenticator codes stop sign-in for 15 minutes |
| Record failed logins, password changes, security activity | Existing records kept; new: authenticator failures, set-up, reset, recovery-code use, sign-out everywhere, alert-address change, audit export |
| Sessions expire and can be revoked | Existing expiry (staff 8–10 h, patients 7 days); new: "Sign out on every device" and authenticator reset end all sessions |
| Security alerts to a dedicated admin address | Super Admin sets the address in Settings (else every Super Admin); alerts for lockouts, failing codes, authenticator changes, recovery codes, new or re-activated staff, staff password resets, emergency record access. No patient data |
| Failed email delivery monitoring | Red banner in admin when emails failed in the last 7 days, linking to the delivery log |
| Clinical review notifications; reviewer identity, timestamps, approval history | Reviewers told of submissions; authors told of decisions; history panel on every content item (person, role, time, status change, note) |
| Treatment plan version history and change notifications | Versions and reasons existed; new: patient notified (app and email, by preference) of every plan save or status change, practitioner's name only |
| Audit log search, filters, export permissions | Search by action, staff member, role, dates, record, text; CSV export for Super Admin and Platform Admin only, itself audited |
| Prisma warnings investigated | Identified, judged not reachable from the website, and fixed anyway by pinning patched versions (`npm audit`: 0) |
| Deployment and rollback | `ops/deploy/deploy-release.sh` (backup, restore test, rollback tag, rehearsal, health, before/after checks, log; dry run passed on the server); rollback override rehearsed on live-data copy |
| Wider QA | Phone width (390 px) checks; new tests for practitioner suspension and reinstatement and for notification preferences |

Functional review of the areas you listed:

| Module | Status |
|---|---|
| Practitioner management: suspension, reinstatement, expiry | Existed; suspension and reinstatement now browser-tested; expired registrations hidden from search, profile and booking (tested) |
| Clinical governance: reviewer identity, timestamps, approval history | Added history panel and notifications (tested) |
| Treatment plans: versions and change notifications | Notifications added (tested, including preferences) |
| Patient consent and privacy controls | Existed: versioned treatment and sharing consent, withdrawal stops new records, privacy page, data download (tested) |
| Patient dashboard: current and previous plans | Existed (tested) |
| Condition library: search, categories, related conditions | Existed (tested) |
| Anatomy links to conditions | Existed (tested) |
| Notifications: in-app and email preferences | Existed; now browser-tested |
| Audit logs | Search, filters and export added (tested) |
| Admin role-based access | Every role's allowed and refused pages tested |
| Multilingual | English, Hindi, Punjabi interface complete; all Hindi and Punjabi text, including today's new screens, still needs a qualified translator's review |
| Responsive | Desktop, tablet (768, 1024) and phone (390) checked; see §5 |

### 2. Security audit results

- **Git history** (37 commits, all branches): no real keys, passwords or private keys. Only test placeholders.
  The only environment file ever committed is `.env.example`.
- **Live settings** (names and lengths only, values never printed): `AUTH_SECRET` 64 characters, `HEALTH_DATA_KEY` 32
  bytes, `RESEND_API_KEY` and `RESEND_FROM_EMAIL` present, `DEV_SHOW_OTP=false`, `NODE_ENV=production`. Findings:
  - `STAFF_MFA=off` is set: emailed sign-in codes are off in production today. Remove it (§3.3 of the readiness report).
  - `SEED_SUPERADMIN_PASSWORD` is still set, and the only live account (the Super Admin) still uses that password
    (checked by comparison, without revealing it). Change it and remove the setting.
  - `/opt/parmsukh/.env.save` and `.env.save.1` hold older copies of the settings: delete them.
  - No live account uses the public demo password from the seed file.
- **Permissions**: every server action and API route checks permissions on the server; the new actions were added the
  same way and are covered by tests.
- **Open**: credential rotation (owner); a professional penetration test before real patients use clinical features
  (recommended); passkeys (next release).

### 3. Dependency audit results

| Advisory | Package (via) | Reachable from the website? | Action |
|---|---|---|---|
| GHSA-ggr8-5vv4-36mx, high (stack exhaustion on recursive objects) | `deepmerge-ts` 7.1.5 (prisma → @prisma/config) | No: only the Prisma command-line tool loads it, at build and start-up, on PARMSUKH's own configuration | Pinned 8.0.2 |
| GHSA-38f7-945m-qr2g, high (context mix-up under concurrent RPC) | `effect` 3.16.12 (same) | No: Prisma's tool does not run an RPC server | Pinned 3.22.6 |
| GHSA-7589-6fvf-x4pw, high (ReDoS in Schema.TemplateLiteral) | `effect` (same) | No: no visitor input reaches it | Pinned 3.22.6 |
| GHSA-67mh-4wv8-2f99, moderate (development server) | `esbuild` (tsx) | No: development only | `tsx` 4.23.16 |

Result: `npm audit` reports **0 vulnerabilities**. Prisma 7 is not needed for security; it stays a planned upgrade.
Verified with the pinned versions: `prisma validate`, `db push`, `generate`, production build and both test suites.

### 4. Test results (13 Dec 2026, final run)

| Check | Result |
|---|---|
| Typecheck (`tsc --noEmit`) | Clean, 0 errors |
| Unit tests | **449 / 449 passed** |
| Production build (`next build`) | Passed |
| Browser tests (Playwright, fresh test database, one worker) | **264 / 264 passed** in 22.7 min, including phone 390 px, tablet 768 and 1024 px |
| Dependency audit (`npm audit`) | 0 vulnerabilities |
| Database upgrade rehearsal (copy of the live database) | Passed: 57 → 69 tables, 1,028 rows kept, integrity ok |
| Rollback rehearsal (old version on the upgraded copy) | Passed: all pages 200, 0 database errors, integrity ok |

No test was disabled or skipped to obtain a pass. Changed existing tests: the shared staff sign-in helper now completes
the authenticator step (set-up on first sign-in, then codes); notification and history assertions were added.

### 5. Desktop, tablet and mobile QA

- Desktop: the whole browser suite runs at desktop size (every page, form, dashboard and workflow under test).
- Tablet: every public page at 768 and 1024 px with no sideways scrolling; staff dashboards measured at 768 px.
- Phone (390 px): staff sign-in including the authenticator set-up screen, the patient's account pages (home, care,
  profile, notifications, appointments, orders, privacy, family) and the practitioner portal must not scroll sideways
  (tested); admin dashboards at 390 px are measured and reported (`tmp-e2e/responsive-report.csv`). Public pages at
  375 px are covered by the SEO report.
- Not done: testing on physical iPads and phones. Recommended before launch with real patients.

### 6. Database migration results

- All changes add tables or columns; every new column is optional or has a default (`prisma migrate diff` against
  722bd3a). Details: `ops/migrations/2026-12-13-DATABASE-CHANGES.md`.
- Rehearsed on copies of the live database: 57 → 69 tables, 1,028 → 1,028 rows, integrity ok (03:55, 04:00 and, with the
  final schema, 05:20 UTC as the deployment script's dry run).

### 7. Backup verification

- Nightly encrypted backup 13 Dec 03:15 UTC: OK. Restore test 03:50 UTC: 57 tables and 1,028 rows matched.
- The deployment script takes a fresh backup and restore-tests it before changing anything, and stops if either fails.

### 8. Email delivery test results

- DNS (public lookup, 13 Dec): DKIM (`resend._domainkey`) published; DMARC published (`p=quarantine`); the Resend
  SPF/MX records are **missing**: `send.parmsukh.com` is a CNAME to another provider. Resend cannot verify the domain
  until it is replaced.
- Production has sent no email in the last 14 days, so delivery is **not yet proven**. No test email was sent from
  production (that is an owner step after the DNS fix: Admin → Settings → Send test email).
- In the test environment (fake mail server), every email path passes: sign-in codes, verification, password reset,
  practitioner invitations, security alerts, plan and review notifications.

### 9. Deployment and rollback instructions

`ops/DEPLOYMENT-READINESS.md` §3 (owner actions), §4 (deployment with `ops/deploy/deploy-release.sh`), §6 (rollback).
Important finding from the rollback rehearsal: rebuilding the previous version normally does **not** work after the
upgrade (its start-up schema step refuses), so rollback uses the tagged previous image with
`ops/deploy/rollback-722bd3a.yml`. Rehearsed on a live-data copy: every page 200, no database errors, all data kept.

### 10. Remaining known issues

| Item | Owner |
|---|---|
| Credential rotation; remove `SEED_SUPERADMIN_PASSWORD`, `STAFF_MFA=off` and the `.env.save` files | Owner |
| Resend SPF/MX DNS records; Resend domain verified; first test emails | Owner |
| Security-alert address and server monitor `ALERT_EMAIL`; UptimeRobot | Owner |
| Authenticator apps for staff; safe storage of the Super Admin's recovery codes; a second Super Admin recommended | Owner |
| Clinical content (herb monographs, Ayurveda articles, ~40 pages per condition library, recommendation templates) | Qualified authors and reviewers |
| Hindi and Punjabi review of all interface and content text | Qualified translators |
| Legal review and record-retention policy | Owner, lawyer |
| Penetration test; testing on physical devices | Recommended before real patients |
| Passkeys, Prisma 7, ESLint | Next release |
| Business or organisation verification | No business onboarding exists yet |
| Payments, subscriptions, AI | Next release (design only) |

## Three completion measures

| Measure | Status |
|---|---|
| Development | Complete for everything approved and technically achievable. Payments and AI are designs only, by your instruction |
| Verification | Complete: typecheck clean, 449/449 unit, 264/264 browser (desktop, tablet, phone), build passed, upgrade and rollback rehearsed on a copy of the live database, 0 known vulnerabilities. Live email delivery from the production domain is verified only after the owner fixes the Resend SPF/MX records |
| Approvals | Development approved (13 Dec). Clinical approval: none yet; only qualified reviewers can give it. Production deployment: **not authorised**; waits for the owner actions and the written instruction `DEPLOY PARMSUKH RELEASE <commit>` |

---

## Detail by area (parts 4–18 of the original command)

### 4. Patient journey
Find a practitioner, using filters and symptom matching that stops at red-flag symptoms. Practitioners show a verified
badge and their next available time; those whose registration has expired are hidden automatically. Then book, consent
to treatment, receive care and get follow-up reminders.

### 5. Practitioner workspace
- The dashboard shows the permissions in force, registration expiry warnings, workload and recent activity.
- Patient records show only the practitioner's own patients, and only after consent.
- Treatment plans can be versioned, paused, resumed, completed or discontinued, with reasons.

### 6. Patient portal ("My care")
Patients see:
- Consultations.
- Shared recommendations.
- Their treatment plan, with status, history and reasons (read-only).
- Follow-ups and documents.
- Who opened their record.

They can also upload encrypted documents with versions, manage consents and download all their data.

### 7. Treatment and recommendation engine
- Remedy, diet, supplement, exercise, yoga and lifestyle recommendations, limited to the approved practitioner categories.
  There is no category-default prescribing.
- Recommendations are drafts until issued, and an amendment creates a new version.

### 8. Knowledge centres
- **Homoeopathy:** existing.
- **Herbal Library:** each entry has parts used, preparation, contraindications and interactions; the last two are
  required.
- **Ayurveda:** 8 sections in English, Hindi and Punjabi.

All of them use the six-state workflow and separate traditional knowledge, scientific evidence and clinical review
status. No clinical text was invented.

### 9. Condition libraries
- Groups are configurable in admin (approved defaults 10 / 8 / 6).
- Pages have sections for risk factors, assessment, conventional care (no doses), prevention, FAQs, separate
  Homoeopathic, Ayurvedic and herbal information, and relevant anatomy, and show the
  reviewer's name.
- Category pages filter by group.

### 10. Bookings and notifications
- Booking flows are unchanged.
- Follow-up reminders and verification evidence requests contain no medical details.
- Real emails need Resend DNS.

### 11. Central administration and roles
Super Admin, Platform Admin, Clinical Reviewer, Verification Team, Support Team (Receptionist), Practitioner, Patient.
The full matrix is in `ops/ROLES-AND-PERMISSIONS.md`.

### 12. Existing modules audit
No duplicate modules. Today's work extends the existing library, condition, knowledge, practitioner and clinical modules.

### 13. SEO, web addresses and mobile
All 91 fixed public pages are OK. Five page descriptions are 162–199 characters and should be shortened when edited.

### 14. Security
See part 5 above.

### 15. AI and payments
Designs only (part 9 above).

### 16. Testing
See part 4 above.

### 17. Database changes
`ops/migrations/2026-12-13-DATABASE-CHANGES.md`: 12 new tables, new columns with defaults, new status values. Nothing is
removed. Rehearsed on a copy of live data.

### 18. Owner action register

1. Rotate the Resend API key and every super admin password ever shared in chat.
2. Resolve the Resend DNS (GoDaddy `send` CNAME) and add `RESEND_API_KEY` and `RESEND_FROM_EMAIL` to the server `.env`.
3. Set `ALERT_EMAIL` in the monitor configuration and create the UptimeRobot check on `/api/health`.
4. Write "deploy" once 1–3 are done (readiness report §4).
5. Appoint qualified clinical authors and reviewers (Clinical/Content Reviewer role) for herbs, Ayurveda and conditions.
6. Arrange Hindi and Punjabi review by qualified translators.
7. Arrange legal review: privacy, consent, record retention, shared care.
8. Next release: payments (Razorpay, Stripe) and AI, with accounts and credentials added last.

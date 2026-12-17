# PARMSUKH – development progress (persistent)

PARMSUKH is the platform brand. Dr Parmsukh is the owner and founder.
Production: https://www.parmsukh.com on commit a79a354 (deployed 13 Dec 2026 06:39 UTC on the owner's written instruction). **Production is read-only.** No push, merge, deploy,
production migration or production data change without separate written approval from Dr Parmsukh.

On resumption: read this file, continue from "Next steps", and do not repeat finished work.

## Completion measures (tracked separately)

| Measure | Meaning |
|---|---|
| Development | Code implemented for every technically achievable requirement |
| Verification | Unit, typecheck and full browser suites pass |
| Approvals | Clinical, legal and owner approvals obtained (never assumed) |

## Local commits not yet deployed

- ec0812c Patient Registry and Manage Practitioners
- 6813514 Practitioner permission matrix
- (later commits are listed by `git log 722bd3a..HEAD`)

## Status by phase

| # | Phase | Development | Verification | Approval |
|---|---|---|---|---|
| 1 | Repo audit; ec0812c / 6813514 validated | Done | Full suite 226/226 before new modules | n/a |
| 2 | Find a Practitioner (filters, symptoms with red-flag screen, verified badge, services, next available, expiry hiding) | Done (7b13e88) | unit + 4 e2e; full 226/226 | n/a |
| 3 | Clinical management (consent, case history, consultations, plans, follow-ups, transfer, break-glass) | Done (56f23b5) | 6 e2e; full 232/232 | Legal review, retention, shared-care policy |
| 4 | Recommendation engine (remedy, diet, supplements, exercise, yoga, lifestyle; permission-gated, versioned) | Done (in 56f23b5) | covered by clinical e2e | Clinical approval of templates |
| 5 | Patient documents (encrypted, versions, access log) and My care portal, data export | Done (ac7b5e9) | 6 e2e + unit; full 238/238 | Decision: should patients see the active treatment plan (currently yes) |
| 6 | Practitioner dashboard (permissions, expiry, workload, activity) | Done (ac7b5e9) | e2e in care-portal spec | n/a |
| 7 | Bookings and notifications | Existing; follow-up reminders added (ac7b5e9, date and name only) | e2e | Resend DNS |
| 8 | Herbal Library (parts used, preparation, contraindications and interactions required, A–Z directory, reviewer shown) | Done (structure; uses the existing library review workflow) | unit + e2e; full 246/246 | Clinical approval of every herb monograph |
| 9 | Ayurveda Knowledge Centre (8 sections on the knowledge engine, traditional / scientific / reviewed labels, en/hi/pa) | Done (structure; no articles invented) | unit + 4 e2e | Clinical authoring and approval of all pages; hi/pa review |
| 10 | Condition libraries (General, Digestive, Bones/Joints/Muscles): groups, risk factors, assessment, conventional care, prevention, FAQs, reviewer shown | Done (structure; no conditions invented) | unit + 2 e2e | ~40 pages per library to be written and clinically reviewed; group taxonomy for owner review |
| 11 | Central admin roles: Platform Admin and Verification Team added (server-side); Clinical Reviewer = Content Reviewer; Support Team = Receptionist (no duplicate role) | Done | 3 unit + 2 e2e; full 246/246 | Owner to confirm the role scopes |
| 12 | SEO, URL, responsive reports | Done: tmp-e2e/seo-report.csv (91 pages: all 200, one H1, description, canonical, no mobile overflow; site description shortened to 158 characters; 5 page descriptions still 162–199 characters) and tmp-e2e/redirect-report.csv | e2e | URL migration sheet D1–D11 |
| 13 | Security audit and full regression | Every server action and API route checked for a server-side permission or token check: none missing. Full suite 246/246 | unit + e2e | Penetration test before go-live (recommended) |
| 14 | AI (separate release) | Architecture document ops/ARCHITECTURE-PAYMENTS-AI.md | n/a | Credentials, owner approval |
| 15 | Razorpay then Stripe (separate release) | Architecture document ops/ARCHITECTURE-PAYMENTS-AI.md | n/a | Credentials, owner approval |
| 16 | Owner decisions of 13 Dec 2026: six-state clinical workflow (Draft, Under review, Changes requested, Approved, Published, Archived) for library, conditions, knowledge, FAQs and anatomy; condition groups in the database (ConditionGroup, /admin/conditions/groups); Platform Admin scope widened (practitioners, content editing, audit log; never content:review); Verification Team: request more evidence (MORE_INFO), escalate, history tab; treatment plans Active/Paused/Completed/Discontinued with reasons and a read-only patient view | Done | 439/439 unit (owner-decisions.test.mts); owner-decisions.spec.ts + updated specs; full browser suite 254/254 browser tests | Approved 13 Dec (development). Clinical content still needs qualified reviewers |
| 17 | Release preparation | ops/DEPLOYMENT-READINESS.md, ROLES-AND-PERMISSIONS.md, CLINICAL-GOVERNANCE.md, migrations/2026-12-13-DATABASE-CHANGES.md, migrations/2026-12-13-rehearse-upgrade.sh. Server checks (read-only): backup 13 Dec 03:15 OK, restore test OK (57 tables, 1,028 rows), upgrade rehearsed on a copy (57→69 tables, rows kept, integrity ok) | Done | Deployment waits for credential rotation, email settings and written "deploy" |
| 18 | Release readiness 13 Dec: authenticator sign-in for all staff (recovery codes, admin reset, lockout), sign-out everywhere, security alerts to a set address, audit search and export, plan-change and review notifications, approval history, email failure banner, patched Prisma tool dependencies (npm audit 0), phone-width checks, functional review tests, deployment script with dry run, rollback rehearsed | Done | see COMPLETION-REPORT §4 | Deployment not authorised |
| 19 | Content check 15 Dec (owner instruction, against the owner's 16 reference PDFs): headings in sentence case (7 Homoeopathy titles, 19 SEO titles), "homoeopathy" lower case mid-sentence, principles 1–5 in order, "Where to go next" on 7 articles in en/hi/pa, Patanjali definition and eight aids added to Yoga and breathing basics; 8 Ayurveda English drafts (one per section). Applied to production by ops/content/2026-12-15-content-fixes.ts and 2026-12-15-load-ayurveda.ts after fresh backups; seeds updated to match | Done; production verified (80/80 translations current, 38 audit entries) | unit 450/450 | Ayurveda drafts: reviewed by the owner (see row 21); then Hindi/Punjabi translation and language review |
| 20 | Check and fix all (15 Dec): SEO titles of all 257 in-review articles (58 physio, 126 lifestyle, 73 men's health) converted to sentence case with ops/content/sentence-case.ts (names, acronyms, vitamin letters and eponyms kept); applied by ops/content/2026-12-15-seo-title-case.ts after a fresh backup (257 audit entries; re-run plans 0 writes); seeds updated and a unit test now enforces sentence case. Server: AUTH_SECRET rotated, SEED_SUPERADMIN_PASSWORD removed, .env.save copies shredded, temporary scripts removed | Done; production verified | unit 452/452 | Email: Resend reports parmsukh.com not verified (send.parmsukh.com points at another mail service), so no sign-in, reset or alert emails are delivered until the owner fixes DNS; STAFF_MFA stays off until then |
| 21 | Reviewer decision (owner, 15 Dec): the owner states they are a qualified Homoeopathic, Ayurveda and natural medicine practitioner and will be the reviewer for Ayurveda, Lifestyle (nutrition) and Men's health articles, as well as Homoeopathy. No code change: the Super Admin role already has content:review. Each article is approved only when the owner reads and approves it in Admin > Knowledge; nothing is approved automatically. Recommended, not required: a medical doctor to second-check men's health pages on conventional treatment (STI testing, prostate screening, testosterone, ED medicines) | Recorded | — | Owner reviews in the admin panel; Hindi and Punjabi still need language review; physiotherapy still needs a physiotherapist |
| 22 | Men's Health scope (owner decision 15 Dec: "we need only men's sexual related problems"): kept 46 pages in Sexual health, Penis & genital health (incl. STIs), Reproductive health and Testosterone & hormones (diabetes-and-sexual-health, sexual-wellness-education and relationship-wellbeing moved to Sexual health); archived 27 pages (general health, lifestyle & fitness, prostate & urinary, mental wellness) and the 10 FAQs that pointed at them; those 4 groups switched off; links to archived pages removed from kept pages. Nothing deleted: restore from Admin > Knowledge. Applied by ops/content/2026-12-15-mens-sexual-scope.ts after a fresh backup; seeds skip archived pages (prisma/knowledge/mens-scope.ts); hub wording updated in en/hi/pa | Done on production (data); wording change needs a deploy | unit 453/453 | Owner reviews the 46 pages; Hindi/Punjabi wording change needs language review |
| 23 | CMS Phase 0 (plan approved 15 Dec) plus the owner's Super Admin dashboard reference: new roles Content Writer, Content Admin and SEO Manager; publishing split from reviewing (content:publish) and banners/categories moved to site:manage; Super Admin dashboard with real totals, quick actions, content workflow, recent activity and website health; grouped, collapsible admin menu (only modules that exist are listed); email delivery log at /admin/email (masked address + keyed hash, never the full address); "Previous versions" with restore for knowledge articles and FAQs | Built and tested locally; not deployed | unit 456+, e2e cms-phase0 4/4 | Push + `DEPLOY PARMSUKH RELEASE <commit>`; Hindi/Punjabi labels need language review; email still needs the Resend domain DNS |
| 24 | Phase 0 verification (owner checklist 16 Dec): Content Writers edit and submit only their own work and can no longer take published content off the site (archive / take down now need content:publish); web-address changes and condition groups need editing rights over everyone's content / site:manage; Content Administrator keeps no clinical approval (13 Dec rule, flagged for the owner); versions record who restored what and when, restores always stay drafts; email log gains result filters, type and period filters, tries, accepted time and Resend delivery updates (webhook, off until RESEND_WEBHOOK_SECRET is set; addresses redacted from reasons); dashboard medicines tile now counts only what the store shows, activity filtered in the database, loading and error states; migration and rollback rehearsed on live-data copies; restore test of the newest backup OK | Built and tested locally; not deployed | see the verification commit | Owner: confirm Content Admin approval rule; Resend `send` records; push + deploy phrase |
| 25 | DEPLOYED b9de831 (owner: "DEPLOY PARMSUKH RELEASE b9de831", controlled production testing): pushed 6 commits; ops/deploy/deploy-release.sh 16 Dec 03:06–03:13 UTC: backup parmsukh-20261216-0306 + restore test OK, rollback image parmsukh-parmsukh:a79a354, rehearsal OK, 69 → 71 tables, 1,446 rows kept, integrity ok, key pages 200, other sites 200; no errors in the app log | Live | 461 unit, 272 browser (local) | Owner: sign in, create tester accounts, run the live test checklist; email unavailable until the Resend `send` records are fixed; public launch and Phase 1 need separate approval |
| 26 | Operational readiness round (16 Dec, owner brief authorises fixes + deployment): live read-only checks – 197 public pages 200, no broken links/images, security headers, SSL to 7 Feb 2027, 375 px mobile OK, logs clean. Found: Resend refuses every email (403 parmsukh.com domain not verified; `send` CNAME points at another provider) – owner must add Resend's DNS records; live site has 0 practitioners and 0 products; Terms still marked draft and no refund/shipping policy. Fixed: Admin › Email delivery shows what really happened (working / not confirmed / NOT working + reason) instead of "set up" from settings alone; startup log no longer says email is OK; robots.txt Sitemap line used the build-time localhost URL (now built per request). Unit 461/461; e2e 266 + rerun of the affected 21 pass. |
| 27 | Commercial Launch SRS, release 1 (16 Dec, owner: build both SMS providers, switch accounts to codes, then push and deploy): account emails (confirm address, reset password, change email, staff-sent access) now carry a 6-digit code instead of a link – valid 5 minutes, 5 wrong tries burn it, a new code at most once a minute and 5 per 15 minutes, a new code replaces the old, stored salted+hashed, checks audited by email hash, generic replies (no account enumeration); old emailed links redirect to the code pages; guest/staff codes also 5 minutes with the same limits; rate limits by IP and an anonymous device cookie; SMS through Twilio or MSG91 (SMS_PROVIDER), every text logged in SmsDelivery with a masked number and no text or code, Admin › Email delivery shows the SMS provider and log; customers can confirm their mobile by SMS code on My profile (shown only when SMS is set up); SMS is not forced at sign-in. DEPLOYED d977eae 16 Dec 08:01–08:06 UTC: backup parmsukh-20261216-0801 + restore test OK, rollback image parmsukh-parmsukh:6479096, rehearsal OK, 71 → 72 tables, 1,446 rows kept, integrity ok, key pages and other sites 200; live: code pages 200, old emailed links redirect to them | Live | 479 unit, 275 browser (local) | Owner: choose an SMS provider and add its keys (+ DLT registration in India); Resend DNS still needed for any email |
| 28 | Staging (owner approved 17 Dec): separate Docker project parmsukh-staging in /opt/parmsukh-staging, 127.0.0.1:3160 only (SSH tunnel: ssh -L 3160:127.0.0.1:3160 <server>, then http://localhost:3160), own volume and secrets (.env.staging, mode 600), every email and SMS caught by a sandbox container (ops/staging/inbox.sh), TEST data only (prisma/seed-staging.ts: TEST staff for every role, TEST customer PAR-TEST01, 6 TEST products incl. low stock, near expiry, prescription-only, equipment; coupon TEST10). Deploy a commit with ops/staging/staging-up.sh <commit>. Verified: pages 200, reset code caught by the sandbox, TEST customer signs in; production untouched | Live (staging) | 482 unit | Every release goes to staging before production from now on |
| 29 | Go-live step 2 (owner approved order 17 Dec): Admin › Store policies (Refund & returns, Shipping & delivery, Cancellation – owner wording only, last 10 versions kept, audited; /policies/<slug> 404 until published, then footer + checkout + sitemap); cash on delivery per country (Country.codEnabled default on, codMaxOrder 0 = no limit; enforced in placeOrder, explained at checkout). Fixed: Admin › Countries could not save any country (required provider list vs its empty "Not configured" value). First browser test of a full guest COD checkout. Commit 6fcd3c0: staging, then PRODUCTION 17 Dec on owner approval (backup parmsukh-20261217-0301 + restore test OK, rollback image d977eae, 72 tables / 1,446 rows kept, integrity ok) | Live | 487 unit, 278 browser | Owner: supply policy wording; approve production deploy of 6fcd3c0 |
| 30 | Go-live step 3, online payments for store orders (owner brief 17 Dec): Razorpay (India) and Stripe (other countries) behind one interface, REST only; provider per country (Admin › Countries); amount from the database; paid only after server-side confirmation (Razorpay signature + payment fetched and captured if authorised; Stripe session fetched; signed webhooks) – never from a browser redirect; webhook de-duplication (PaymentEvent); stock held 30 min then released by a 5-minute job after a last provider check; late payment on a cancelled order flagged for refund; refunds full/partial from Admin › Orders through the provider (Refund table, audited, customer emailed when processed); reconciliation (per payment and "check all"); Admin › Online payments (status per provider, webhook addresses, payments list); order workflow (unpaid online orders can only be cancelled; cancellation notifies the customer); TEST/LIVE from the key, TEST marked everywhere, live only with PAYMENTS_LIVE=on, test only with PAYMENTS_ALLOW_TEST=on. Local Razorpay/Stripe stand-ins (tests/helpers/fake-pay.mjs) for tests and staging. Commit e6ae290: staging verified (TEST customer paid ORD-260002 with the Razorpay stand-in; unsigned/duplicate webhooks handled), then PRODUCTION 17 Dec 04:09–04:12 UTC (backup parmsukh-20261217-0409 + restore test OK, rollback image 6fcd3c0, 74 tables / 1,446 rows kept, integrity ok). Production has no payment keys and no country provider: online payment stays off until the owner's go-live (ops/ARCHITECTURE-PAYMENTS-AI.md runbook; webhook addresses on www.parmsukh.com) | Live (payments off) | 501 unit, browser suite incl. 8 payment tests | Owner: Razorpay/Stripe accounts + KYC, test keys on staging, live approval |
| 31 | Release 3, payment methods (Master Completion Directive 17 Dec): several methods per country (Country.paymentMethods: Razorpay, Stripe, PayPal, bank transfer, PayID; Admin › Countries), offered only when ready; PayPal Orders v2 (server capture, amount and order checked, webhooks verified by PayPal, refunds); bank transfer and PayID with the order number as reference, stock held 1–14 days, signed link to the details (email + Account › Orders), encrypted receipt upload that never pays, staff mark paid only with exact amount + bank reference + date (audited), manual refunds recorded with their reference; bank/PayID details Super Admin only (audited, security alert); store-alerts email; one receipt email per payment. PayID unavailable while the store prices in INR (owner decision). Tests: unit 510, new e2e payments-methods (4). All payment methods stay OFF in production (no keys, no bank details). | Built and tested; deploy below |

## Database changes awaiting deployment approval

All additive, with defaults, applied by `prisma db push` at container start (no data loss):

- Online payments (row 30): Order.paymentDueAt; Payment: provider, mode, currency, providerOrderId, providerPaymentId, error, paidAt, updatedAt (+ 3 indexes); new tables Refund and PaymentEvent. Rehearsal: ops/migrations/2026-12-17-rehearse-upgrade.sh

- PatientCareAssignment: reasonEnc, endedById, endReasonEnc
- CarePrescription: kind, system
- CareConsultation: safetyFlags
- CareDocument: doctorId, version, previousId, replaced
- LibraryEntry: partsUsed, preparation, contraindications, interactions
- HealthCondition: subgroup, riskFactors, diagnosis, conventionalCare, prevention, faqs
- KnowledgeCategory rows for AYURVEDA are seeded (8 categories, translation drafts) when the seed runs
- ConditionGroup table (new; 24 approved groups created on first read); Doctor.verificationEscalated; TreatmentPlan.statusReasonEnc, statusChangedAt
- User: totpSecretEnc, totpPendingEnc, totpEnabledAt, totpLastStep, totpRecovery (authenticator sign-in)
- EmailDelivery and ContentRevision tables (new, CMS Phase 0; empty until used). Rehearsed 16 Dec on a copy of live data
  with ops/migrations/2026-12-16-rehearse-upgrade.sh (69 → 71 tables, 1,446 rows kept, integrity ok, second start "already in
  sync", indexes present) and 2026-12-16-rehearse-rollback.sh (rollback with ops/deploy/rollback-a79a354.yml: all pages 200)
- Full list against production, rehearsed on live data: ops/migrations/2026-12-13-DATABASE-CHANGES.md

## Owner action register

- DNS records for Resend (GoDaddy) and sender verification
- Backup alert email address; UptimeRobot account
- Rotation of API keys and the Super Admin password
- Remove SEED_SUPERADMIN_PASSWORD and STAFF_MFA=off from the server .env; delete .env.save files; change the Super Admin password
- Every staff member needs an authenticator app; the Super Admin keeps the 8 recovery codes safe (a second Super Admin is recommended)
- Written instruction "DEPLOY PARMSUKH RELEASE <commit>" after the above (database changes approved 13 Dec, subject to the backup and rehearsal, both done)
- Clinical approval: physiotherapy scope, condition and herbal/Ayurveda content, recommendation templates
- Legal review of health-data handling; record retention period
- Practitioner review policy; shared-care policy; Nurse role
- Hindi and Punjabi translation review
- Payment gateway (Razorpay, Stripe) and AI provider approval and credentials

## Decisions recorded 13 Dec 2026

Approved: seven commits for release preparation; database changes (subject to backup and rehearsal: done); condition
groups 10/8/6, configurable; Platform Admin and Verification Team scopes; patients see their treatment plans; Hindi and
Punjabi need review before publishing; payments and AI in the next release. Clinical content: structure approved, text
needs qualified authors and reviewers.

## Next steps

1. Done: owner decisions (6f75765) and release readiness (phase 18) implemented, tested, documented
   (ops/COMPLETION-REPORT.md, ops/DEPLOYMENT-READINESS.md).
2. Waiting for the owner: ops/DEPLOYMENT-READINESS.md §3 (credentials, Resend SPF/MX DNS, .env clean-up, alert address,
   authenticator apps), then the written instruction "DEPLOY PARMSUKH RELEASE <commit>".
3. On that instruction: push, then run ops/deploy/deploy-release.sh <commit> on the server (backup + restore test, image
   tag for rollback, rehearsal, build, health, before/after checks, log), then the manual checks in §4. Never touch nginx.
4. Content work waits on qualified clinical authors and reviewers.

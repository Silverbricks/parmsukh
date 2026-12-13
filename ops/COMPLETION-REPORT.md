# PARMSUKH: development completion report

Date: 13 December 2026 · Branch: main (local) · Production: unchanged on 722bd3a

For Dr Parmsukh. Nothing has been pushed, merged or deployed. No production data, DNS, environment variable or payment
setting was changed. On the server, only read-only checks ran: backup status, the restore test (into a temporary
folder) and an upgrade rehearsal on a throwaway copy of the database. Both temporary copies were deleted.

## Final report (owner decisions of 13 Dec 2026)

### 1. Completed features

Everything approved on 13 Dec is built and tested:

- **Clinical content workflow, six states.** Draft → Under review → Changes requested / Approved → Published → Archived,
  for herb and library entries, condition pages, Knowledge Centre articles (Homoeopathy, Ayurveda, Natural Wellness),
  FAQs and anatomy pages.
  - Approval is separate from publication; the content rules are checked again at publication.
  - Only drafts and pages with requested changes can be edited.
  - The author can never approve their own work.
  - The review queue lists items under review and approved items waiting for publication.
- **Condition libraries: configurable groups.** The approved groups (General 10, Digestive by organ 8,
  Bones/Joints/Muscles 6) are stored in the database.
  - They can be added, renamed in English, Hindi and Punjabi, reordered and switched off in `/admin/conditions/groups`,
    without code changes.
  - They are created automatically on first use.
- **Platform Admin (approved scope).** Platform settings, staff accounts and permissions, practitioners, organisation
  settings, content editing, reports and the audit log.
  - It cannot approve or publish clinical content.
  - It has no patient registry, patient records or private enquiries, and cannot create roles with more rights than its
    own.
- **Verification Team (approved scope).** Reviews documents and can request more evidence (the practitioner is emailed
  what is needed, with no clinical content).
  - Decides applications: approve, send back, or escalate to a senior admin. Escalated applications wait for someone who
    manages practitioners.
  - Has a verification history tab.
  - Cannot suspend, reinstate, edit profiles or set clinical permissions, and has no patients, prescriptions or finance.
- **Patient treatment plans.** Practitioners can pause, resume, complete or discontinue a plan; a reason is required except
  to resume, and the patient sees it. Patients see:
  - The plan status (Active, Paused, Completed, Discontinued).
  - Practitioner, start date, last update and review date.
  - The approved instructions.
  - Follow-up schedule and progress.
  - Every change with its reason.
  - Their previous plans.

  The plan is read-only for patients and included in their data download. Every change is audited and encrypted.
- **Release preparation.** `ops/DEPLOYMENT-READINESS.md`, `ops/ROLES-AND-PERMISSIONS.md`, `ops/CLINICAL-GOVERNANCE.md`,
  `ops/migrations/2026-12-13-DATABASE-CHANGES.md`, and an upgrade rehearsal script
  (`ops/migrations/2026-12-13-rehearse-upgrade.sh`).

Built earlier in this programme, all tested (parts 4–15 below):
- Patient Registry and Manage Practitioners.
- Practitioner permissions.
- Find a Practitioner.
- Clinical management: consent, care assignment, records, recommendations, break-glass access.
- Patient documents and My care.
- Practitioner dashboard and follow-up reminders.
- Herbal Library fields.
- Ayurveda Knowledge Centre.
- Condition library structure.
- SEO and mobile report.
- Security audit.

### 2. Outstanding features

| Item | Why it is outstanding | Who |
|---|---|---|
| Clinical content: herb monographs, Ayurveda articles, ~40 pages per condition library, recommendation templates | Must be written and approved by qualified people; the software is ready | Clinical authors and reviewers |
| Hindi and Punjabi review | All translations are drafts | Qualified translators |
| Resend DNS and email sender | GoDaddy `send` CNAME conflict; needs the domain owner | Owner |
| Alert email and UptimeRobot | Needs an address and an account | Owner |
| Legal review and record-retention policy | Needs a lawyer | Owner |
| Credential rotation | Needs the owner's accounts | Owner |
| Business or organisation verification | No business onboarding exists in this release (a single organisation), so there is nothing to verify yet | Future release |
| Subscriptions | Part of the payments release | Next release |
| Prisma 7 upgrade (fixes 4 tooling advisories) | Major upgrade; not safe to slip into a release candidate | Next release |
| ESLint | The project has no lint configuration; typecheck is the static check | Recommended follow-up |

### 3. Commits included

ec0812c, 6813514, 7b13e88, 56f23b5, ac7b5e9, bd02c5a, 5f01e5c, plus the commit containing this report (owner decisions
of 13 Dec). Details: `ops/DEPLOYMENT-READINESS.md` §1.

### 4. Test results (13 Dec 2026, this release)

| Check | Result |
|---|---|
| TypeScript typecheck | Clean |
| Unit tests | 439 / 439 passed (8 new for the owner decisions) |
| Production build | Passed |
| Browser tests (desktop, full suite) | 254 / 254 passed, including the new tablet checks (768 and 1024 px: no public page or admin dashboard scrolls sideways) |
| Database upgrade rehearsal (copy of live data) | 57 → 69 tables, 1,028 → 1,028 rows, integrity ok |
| Dependency audit | 4 high, all in the Prisma CLI's tooling (not the web runtime); same as live |

No test was disabled or skipped to obtain a pass. Existing tests were changed only where the behaviour you approved
changed them:
- Approval now needs a separate Publish step.
- "In review" now reads "Under review".
- Platform Admin can now open the practitioner, audit and content pages.
- The Verification Team now has a history tab.

### 5. Security status

- Every server action and API route checks permissions on the server.
- The new actions (condition groups, request evidence, escalate, plan status) were added with the same checks and are
  covered by tests.
- Clinical text, documents and reasons are encrypted at rest. Emails carry no clinical information.
- Open items:
  - Credential rotation (owner).
  - Email configuration. Until it is done, staff sign-in is password-only because two-step codes need email.
  - The Prisma tooling advisories.
  - A professional penetration test before real patients use clinical features (recommended).

Details: `ops/DEPLOYMENT-READINESS.md` §5.

### 6. Backup verification

- Nightly encrypted backup of 13 Dec 03:15 UTC: OK.
- Restore test run on it on 13 Dec at 03:50 UTC: decrypted, integrity checked, 57 tables and 1,028 rows matched.
- Take and verify a fresh backup immediately before deploying (readiness §4).

### 7. Deployment readiness

**Ready, subject to owner actions; not deployed.**

| Check | Status |
|---|---|
| Backup and restore verified | Done |
| Commits and migrations reviewed and rehearsed | Done |
| Tests | Done |
| Rollback plan | Ready; no database restore needed |
| Leaked credentials rotated | **Open** (owner) |
| Production environment variables (email key and sender, alert email) | **Open** (owner) |
| Written "deploy" confirmation | **Open** (owner) |

### 8. Clinical content awaiting qualified approval

- Herb monographs, Ayurveda articles, condition pages and recommendation templates have not been written. The structures
  are empty.
- Starter Knowledge Centre articles enter production as "Under review" and need a reviewer to approve and publish them.
- Who counts as a qualified reviewer is the owner's decision, made by giving them the Clinical/Content Reviewer role (see
  `ops/CLINICAL-GOVERNANCE.md`).

### 9. Deferred payment and AI integrations

Payment gateway and AI accounts are deferred to the next release. This release adds no payment or AI dependency, and
`package.json` is unchanged since 722bd3a. Design: `ops/ARCHITECTURE-PAYMENTS-AI.md`.

## Three completion measures

| Measure | Status |
|---|---|
| Development | Complete for everything approved and technically achievable. Payments and AI are designs only, by your instruction |
| Verification | Typecheck clean; 439/439 unit; 254/254 browser tests; upgrade rehearsed on live-data copy; backup restore verified |
| Approvals | Development approved (13 Dec). Clinical approval: none yet; only qualified reviewers can give it. Production deployment: conditional, waiting for credential rotation, email configuration and your written go-ahead |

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

# SRS addendum: owner decisions of 13 Dec 2026

The SRS documents for PARMSUKH were supplied in conversation, not stored in this repository. This addendum records how
the owner's decisions of 13 Dec 2026 change those requirements. Where they conflict, this addendum wins.

| Area | Requirement (as now implemented) | Replaces |
|---|---|---|
| Clinical content workflow | Draft, Under review, Changes requested, Approved, Published, Archived (plus Paused for published pages). Approval and publication are separate steps by a qualified reviewer; the author can never approve. Only Draft and Changes requested are editable | Draft, In review, Published (approval published at once) |
| Condition categories | General 10, Digestive by organ 8, Bones/Joints/Muscles 6. Groups are configurable without code changes (add, rename en/hi/pa, reorder, switch off) | Fixed list in code |
| Condition page sections | Overview, symptoms, contributing factors, risk factors, assessment, conventional care (no doses), Homoeopathic/Ayurvedic/herbal information with evidence label, precautions, when to seek help, emergency signs, FAQs, references, review status. Homoeopathic, Ayurvedic and herbal information are separate sections. "Relevant anatomy" lists the published Anatomy pages that name the condition | — |
| Platform Admin | Platform-wide administration including practitioners, staff permissions, content editing, reports and audit log viewing. No clinical approval, no patient records, no erasing audit records | Settings-only scope |
| Verification Team | Verify credentials and documents, request more evidence, approve, send back or escalate, verification history. No clinical records, prescriptions or finance | Approve or send back only |
| Patient treatment plans | Patients see their current plan (Active or Paused) with practitioner, dates, instructions, follow-ups, progress, every change with its reason, and their previous plans (Completed or Discontinued). Read-only; only the treating practitioner changes it; all changes audited | Active plan only; statuses Active / Ended |
| Hindi and Punjabi | Must be reviewed by a qualified translator before publishing | — |
| Payments, AI | Deferred to the next release; no dependencies in this release | — |
| Deployment | Conditional: verified backup and restore, reviewed and rehearsed migrations, rotated credentials, verified production settings, passing tests, rollback plan, then written confirmation | — |

## Release readiness requirements (owner instruction, 13 Dec 2026)

| Area | Requirement (as now implemented) | Replaces |
|---|---|---|
| Staff sign-in | Every staff account must use an authenticator app (time-based codes) after the password, set up at the first sign-in (after an emailed code when email works). No setting turns it off. Codes are single-use; 5 wrong codes stop sign-in for 15 minutes; 8 single-use recovery codes. A Super Admin can reset another person's authenticator (reason required, never their own) | Emailed code only, and only while email works |
| Sessions | Admins can sign an account out on every device; authenticator reset, password change or reset and deactivation also end all sessions | Password change, reset and deactivation only |
| Security alerts | Emailed to a dedicated address set by a Super Admin (else every Super Admin): staff lockout, failing authenticator codes, authenticator set-up and reset, recovery code used, staff account created or re-activated, staff password reset, alert address changed, emergency record access. No patient data | Emergency access alert only |
| Audit log | Search by action, staff member, role, dates, record and text; CSV export for Super Admin and Platform Admin, itself audited | Filter by action and record only |
| Email monitoring | Red banner in admin when emails failed in the last 7 days, with a link to the delivery log | Delivery log only |
| Treatment plans | The patient is notified (app and email, by preference) when a practitioner saves or changes the status of their plan: practitioner's name only | No notification |
| Clinical review | Reviewers notified of submissions; authors notified of decisions; per-item approval history with reviewer identity, role, time, status change and note | Audit log only |
| Dependencies | Patched versions of the Prisma tool's sub-dependencies pinned (`npm audit`: 0 vulnerabilities) | 4 accepted tooling advisories |
| Deployment | Scripted: fresh backup and restore test, image tagged for rollback, schema and counts before and after, rehearsal, health checks, full log; rollback override rehearsed on live-data copy. Deployment only on the written instruction `DEPLOY PARMSUKH RELEASE <commit>` | Manual steps |

Implementation and evidence: `ops/COMPLETION-REPORT.md`, `ops/CLINICAL-GOVERNANCE.md`, `ops/ROLES-AND-PERMISSIONS.md`,
`ops/DEPLOYMENT-READINESS.md`.

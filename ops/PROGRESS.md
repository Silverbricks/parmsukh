# PARMSUKH – development progress (persistent)

PARMSUKH is the platform brand. Dr Parmsukh is the owner and founder.
Production: https://www.parmsukh.com on commit 722bd3a. **Production is read-only.** No push, merge, deploy,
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
| 5 | Patient documents (encrypted, versions, access log) and My care portal, data export | Done, committing | 4 e2e + unit | Decision: should patients see the active treatment plan (currently yes) |
| 6 | Practitioner dashboard | Pending | | |
| 7 | Bookings and notifications | Existing; reminders review pending | | Resend DNS |
| 8 | Herbal library | Pending | | Clinical content approval |
| 9 | Ayurveda centre | Pending | | Clinical content approval |
| 10 | Condition libraries (General, Digestive, Bones/Joints/Muscles) | Pending | | Clinical review |
| 11 | CMS and Super Admin | Partly existing | | |
| 12 | SEO, URL, responsive reports | Pending | | URL migration sheet D1–D11 |
| 13 | Security audit and full regression | Pending | | |
| 14 | AI (separate release) | Architecture only | | Credentials, owner approval |
| 15 | Razorpay then Stripe (separate release) | Architecture only | | Credentials, owner approval |

## Database changes awaiting deployment approval

All additive, with defaults, applied by `prisma db push` at container start (no data loss):

- PatientCareAssignment: reasonEnc, endedById, endReasonEnc
- CarePrescription: kind, system
- CareConsultation: safetyFlags

## Owner action register

- DNS records for Resend (GoDaddy) and sender verification
- Backup alert email address; UptimeRobot account
- Rotation of API keys and the Super Admin password
- Approval of database changes and of each production deployment
- Clinical approval: physiotherapy scope, condition and herbal/Ayurveda content, recommendation templates
- Legal review of health-data handling; record retention period
- Practitioner review policy; shared-care policy; Nurse role
- Hindi and Punjabi translation review
- Payment gateway (Razorpay, Stripe) and AI provider approval and credentials

## Next steps

1. Phase 6: practitioner dashboard (permissions in force, registration expiry, clinical workload, activity).
2. Phase 7: bookings and notifications review (reminders, follow-up reminders without medical details).
3. Continue with phase 8 onwards in order; full browser suite after each module, then commit locally.

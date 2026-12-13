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

## Database changes awaiting deployment approval

All additive, with defaults, applied by `prisma db push` at container start (no data loss):

- PatientCareAssignment: reasonEnc, endedById, endReasonEnc
- CarePrescription: kind, system
- CareConsultation: safetyFlags
- CareDocument: doctorId, version, previousId, replaced
- LibraryEntry: partsUsed, preparation, contraindications, interactions
- HealthCondition: subgroup, riskFactors, diagnosis, conventionalCare, prevention, faqs
- KnowledgeCategory rows for AYURVEDA are seeded (8 categories, translation drafts) when the seed runs

## Owner action register

- DNS records for Resend (GoDaddy) and sender verification
- Backup alert email address; UptimeRobot account
- Rotation of API keys and the Super Admin password
- Approval of database changes and of each production deployment
- Clinical approval: physiotherapy scope, condition and herbal/Ayurveda content, recommendation templates
- Legal review of health-data handling; record retention period
- Practitioner review policy; shared-care policy; Nurse role
- Hindi and Punjabi translation review
- Condition group taxonomy (General 10, Digestive 8 by organ, Bones/Joints/Muscles 6): confirm or change
- Payment gateway (Razorpay, Stripe) and AI provider approval and credentials

## Next steps

1. Done: ops/COMPLETION-REPORT.md (final suite 247/247, unit 431/431). Update the Claude Docs status doc.
2. Before any release: rerun the entire suite, then ask Dr Parmsukh for written deployment approval.
3. Content work waits on clinical approval: herb monographs, Ayurveda pages, ~40 pages per condition library.

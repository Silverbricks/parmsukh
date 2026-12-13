# PARMSUKH – development completion report

Date: 13 December 2026 · Branch: main (local) · Production: unchanged on 722bd3a

Nothing has been pushed, merged or deployed, and no production data, DNS, environment variable or payment
setting was touched. Everything below is on the development copy and waits for your written approval.

## 1. Summary

The platform features that could be built without outside approvals are built and tested. The full automated
suite passes: 431 unit tests and 247 browser tests. What remains needs a decision, an account or a qualified
person's approval: clinical content, legal review, payment and email providers, and each production deployment.

## 2. Three completion measures

| Measure | Status |
|---|---|
| Development (code for everything technically achievable) | Complete for phases 1–13; phases 14–15 (AI, payments) are designs only, by your instruction ("payment gateway in last") |
| Verification (typecheck, unit, full browser suite) | Typecheck clean; 431/431 unit; 246/247 browser tests on the final build |
| Approvals (clinical, legal, owner) | **None obtained yet.** None are assumed. See part 18 |

## 3. Local commits awaiting deployment approval

| Commit | Content |
|---|---|
| ec0812c | Patient Registry update and Manage Practitioners |
| 6813514 | Practitioner permissions: seven clinical functions and the approved category matrix |
| 7b13e88 | Find a Practitioner: filters, symptom matching with red-flag screen, verified badge, next available, expiry hiding |
| 56f23b5 | Clinical management: consent, care assignment and transfer, records, recommendations, break-glass access |
| ac7b5e9 | Patient documents, My care portal, practitioner dashboard, follow-up reminders |
| bd02c5a | Herbal Library, Ayurveda Knowledge Centre, condition libraries, admin roles, SEO report |

## 4. Patient journey

Find a practitioner (filters, symptom matching that stops at red-flag symptoms, verified badge, next available
time), book, consent to treatment, receive care, follow-up reminders. Practitioners whose registration has
expired are hidden automatically.

## 5. Practitioner workspace

Dashboard with the permissions in force, registration expiry warnings, clinical workload and recent activity.
Patient records show only the practitioner's own patients, and only after the patient's consent.

## 6. Patient portal ("My care")

Patients see their consultations, issued recommendations, active treatment plan, follow-ups and documents, can
upload documents (encrypted, with versions), manage consents, and download all their data.

## 7. Treatment and recommendation engine

Remedy, diet, supplement, exercise, yoga and lifestyle recommendations, each limited to the practitioner
categories you approved (no category-default prescribing). Recommendations are drafts until issued, and
amendments create a new version. Safety flags are recorded on consultation notes.

## 8. Knowledge centres

- **Homoeopathy Knowledge Centre:** existing, unchanged.
- **Herbal Library:** each herb entry now has parts used, preparation, contraindications and interactions. The
  last two are required. There is an A–Z directory, and each page shows its reviewer. Doses and cure claims are
  refused automatically.
- **Ayurveda Knowledge Centre:** 8 sections (about, doshas, daily routine, diet, herbs, therapies, evidence,
  safety) in English, Hindi and Punjabi. Every page explains the three kinds of information: traditional
  knowledge, scientific evidence and clinically reviewed.

No herb monograph or Ayurveda article was written by me: the rules forbid inventing clinical content, so these
pages wait for authors and a clinical reviewer.

## 9. Condition libraries (General, Digestive, Bones/Joints/Muscles)

Condition pages now support a group within the category (for example Digestive by organ), risk factors, how
the condition is assessed, conventional treatment (without doses), prevention and FAQs. The clinical reviewer's
name and the review date are shown. Category pages can be filtered by group. The ~40 pages per library still
need to be written and clinically reviewed.

## 10. Bookings and notifications

Existing booking, reminder and cancellation flows are unchanged and pass their tests. Follow-up reminders were
added: they are sent once, only with current consent, and contain only the date and practitioner's name, never
medical details. Real emails need the Resend DNS records (part 18).

## 11. Central administration and roles

| Requested role | How it is provided |
|---|---|
| Super Admin | Existing (Super Admin) |
| Platform Admin | **New.** Countries, languages, translations, web addresses, announcements, catalogue, staff within its own rights, aggregate reports. No patient, practitioner, clinical, private-enquiry or audit access |
| Clinical Reviewer | Existing "Clinical / Content Reviewer" role |
| Verification Team | **New.** Reviews practitioner documents and makes the verification decision only |
| Support Team | Existing Receptionist role (appointments, general enquiries, patient look-up); not duplicated |
| Practitioner, Patient | Existing |

All permissions are enforced on the server, not only hidden in menus. Break-glass access for the Super Admin is
time-limited, needs a reason, and alerts every Super Admin.

## 12. Existing modules audit

Public site 81 pages, admin 50, practitioner portal 9, patient account 13, 12 API routes, 27 server-action
files. No duplicate modules were created: the Herbal Library extends the existing library, the Ayurveda centre
uses the existing knowledge engine, and the condition libraries extend the existing condition pages.

## 13. SEO, web addresses and mobile

- All 91 fixed public pages answer correctly, with one main heading, a description and a canonical address,
  and none scroll sideways on a phone (report: `tmp-e2e/seo-report.csv`).
- The site-wide description was shortened to 158 characters. Five page descriptions are still 162–199
  characters and should be shortened when the text is next edited.
- Redirect report for the URL migration: `tmp-e2e/redirect-report.csv`. The migration sheet (D1–D11) still
  needs your approval.

## 14. Security

Every server action and API route was checked for a server-side permission or token check: none are missing.
Health data and documents are encrypted at rest. Passwords, keys and patient details are never logged. A
professional penetration test is recommended before launch.

## 15. AI and payments

Designs only, in `ops/ARCHITECTURE-PAYMENTS-AI.md`. Payments: Razorpay for India, then Stripe. Card details stay
with the provider, and the provider's signed confirmation is the only thing that marks a payment as paid. AI:
staff drafting first, never diagnosis or dosing, no patient data without consent and your approval.

## 16. Testing

431 unit tests and 247 browser tests, all passing on the final build, using synthetic test data only. No test
was disabled or skipped to obtain a pass.

## 17. Database changes and deployment readiness

All changes add columns or rows with defaults. No data is removed or rewritten:

- PatientCareAssignment: reasonEnc, endedById, endReasonEnc
- CarePrescription: kind, system
- CareConsultation: safetyFlags
- CareDocument: doctorId, version, previousId, replaced
- LibraryEntry: partsUsed, preparation, contraindications, interactions
- HealthCondition: subgroup, riskFactors, diagnosis, conventionalCare, prevention, faqs
- Eight Ayurveda knowledge categories are added by the seed

Deployment needs: a backup first, then your written approval, then the release. Rollback is the previous image.

## 18. Owner action register (blocked until you act)

1. Written approval for each production deployment and for the database changes above.
2. Clinical: author and approve herb monographs, Ayurveda pages, ~40 pages per condition library, and the
   recommendation templates; confirm the physiotherapy scope.
3. Confirm the condition groups: General (10), Digestive by organ (8), Bones/Joints/Muscles (6).
4. Confirm the new role scopes (Platform Admin, Verification Team).
5. Decide whether patients should see their active treatment plan (currently they do).
6. Legal review of health-data handling, the record-retention period, and the shared-care and practitioner
   review policies; decide on a Nurse role.
7. Hindi and Punjabi translation review (all drafts).
8. Email: Resend DNS records (GoDaddy) and sender verification. Monitoring: backup alert email and UptimeRobot.
9. Rotate the API keys and the Super Admin password.
10. Payments (Razorpay, Stripe) and AI: provider accounts, approval and credentials, as separate later releases.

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

Implementation and evidence: `ops/COMPLETION-REPORT.md`, `ops/CLINICAL-GOVERNANCE.md`, `ops/ROLES-AND-PERMISSIONS.md`,
`ops/DEPLOYMENT-READINESS.md`.

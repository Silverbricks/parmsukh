# PARMSUKH: clinical governance

How health content and clinical records are controlled in the software (13 Dec 2026). For the owner, clinical reviewers
and anyone writing content.

## 1. Who may write and who may approve

| Step | Who | Enforced by |
|---|---|---|
| Write or edit a draft | Content editors (`content:edit`): Super Admin, Platform Admin, Clinic Admin, Clinical/Content Reviewer | Server permission check |
| Approve (clinical sign-off) | Clinical reviewers (`content:review`): Super Admin, Clinic Admin, Clinical/Content Reviewer. **Never the author** | Server permission check and an author ≠ reviewer check |
| Publish | A clinical reviewer, after approval | Server permission check; the content rules are checked again at publication |

The software can only check that the reviewer holds the review permission. **Giving someone the Clinical/Content
Reviewer role is the owner's statement that they are appropriately qualified to review that kind of content.** Record
each reviewer's qualification and registration outside the software, and remove the role when they stop reviewing.
Reviewers' names are shown on published pages.

## 2. Workflow

Applies to herb monographs, Ayurveda and Homoeopathy articles, condition pages, health library entries, FAQs and anatomy
pages.

```
Draft ──submit──▶ Under review ──approve──▶ Approved ──publish──▶ Published ──archive──▶ Archived
  ▲                    │                       │                     │ pause/resume
  └─ Changes requested ◀┘ (reason required)    └──archive──▶ Archived  ▼
     (editable, resubmit)                                          Paused
```

- Only **Draft** and **Changes requested** can be edited. Text under review, approved or published cannot change
  unnoticed. To change a published page, archive or take it down and revise it as a new version, which goes through
  review again.
- **Approved** is not public. Publication is a separate, deliberate step, and the content rules run again at that point.
- Requesting changes, pausing and archiving need a written reason. It is shown to the author and kept in the audit log.
- Every transition is audited: who, when, from which state to which.
- Published pages are due for review again within 24 months (library and condition pages) or 12 months (Knowledge Centre
  articles).
- The review queue (`/admin/approvals`) lists everything under review or approved and waiting for publication.
- **Notifications** (release readiness, 13 Dec): when an item is sent for review, every active reviewer is told in the
  app and by email; when a reviewer approves it or asks for changes, the author is told. Messages carry only the title
  and the reviewer's name, never the reviewer's note (read it in admin) and nothing about patients.
- **Approval history** on each item's admin page (library entries, condition pages, Knowledge Centre articles and FAQs,
  anatomy pages): every action with the person, their role, the time, the status change and the reviewer's note, taken
  from the audit log, which cannot be edited. Shown to reviewers and to those who can read the audit log.

## 3. Content rules checked by the software

The software blocks submission, approval and publication when:
- Text contains a dose or dosing schedule (for example "5 drops twice daily" or "500 mg").
- Text makes a forbidden claim: cure, guaranteed, miracle, "no side effects".
- Text tells the reader they have a condition ("you have …", "diagnose yourself").
- A herbal entry has no contraindications or no interactions ("None known" is an acceptable answer).
- Required sections are missing: summary, safety, when to seek help, emergency signs, at least one source.
- A Homoeopathy entry is labelled "Established evidence".

Every page separates **traditional knowledge**, **scientific evidence** (with an evidence label) and **clinical review
status**.

**The software cannot judge whether content is clinically correct. That is the reviewer's job.**

## 4. What PARMSUKH has not written

No herb monographs, Ayurveda articles or condition pages have been written by the development team. The structures,
sections, rules and workflow exist; the clinical text must be written and approved by qualified people. Nothing has been
invented: no remedies, doses, contraindications, treatment claims or references. Starter Knowledge Centre articles
are general education. In production they are added to the review queue as "Under review" and are public only once a
reviewer approves and publishes them.

## 5. Condition library structure (approved 13 Dec 2026)

| Library | Groups (configurable in `/admin/conditions/groups`) |
|---|---|
| General conditions | 10 |
| Digestive system, by organ | 8 |
| Bones, joints and muscles | 6 |

Each condition page has these sections:
- Overview and other names.
- Group.
- Who is more likely to be affected.
- Causes.
- Common signs.
- How professionals usually assess it.
- Conventional care (no doses).
- Prevention.
- Self-care.
- Natural approaches: general text plus separate Homoeopathic, Ayurvedic and herbal sections, under one evidence label (Homoeopathy can never be labelled "Established").
- Relevant anatomy: links to published Anatomy pages that list this condition.
- Precautions.
- When to see a practitioner.
- Emergency signs.
- FAQs.
- Sources.
- Reviewer and review status.
- Practitioner types to suggest.

Groups can be added, renamed (English, Hindi, Punjabi) and switched off without code changes. A group's address key is
fixed once created.

## 6. Treatment plans (approved 13 Dec 2026)

- **Who changes plans.** Only the treating practitioner, with the treatment-plan permission, an active care assignment
  and the patient's consent. They can create a plan, replace it with a new version (a reason is required), pause it,
  resume it, mark it completed or discontinue it (a reason is required except when resuming).
- **What patients see.** Patients see their current plan:
  - Status: Active or Paused.
  - Practitioner.
  - Start date, last update and review date.
  - Goals, therapies, diet and lifestyle instructions.
  - Follow-up schedule and progress summary.
  - Every change the practitioner made, with its reason.
  - Earlier plans: Completed or Discontinued.
- **Read-only for patients.** Patients cannot edit anything a practitioner wrote. Their page has no forms for the plan,
  and the practitioner actions refuse anyone who is not the treating practitioner.
- **Records.** Plan text and reasons are encrypted in the database. Every change is in the audit log, and every opening
  of the record is shown to the patient.

## 7. Languages

Hindi and Punjabi interface text and content translations are drafts until a qualified translator reviews them. Content
translations go through their own review before they are shown, and they are marked out of date when the English
changes. Do not publish clinical translations that a reviewer fluent in the language has not checked.

## 8. Not in this release

No payment gateway and no AI features. There are no AI-generated clinical recommendations. See
`ops/ARCHITECTURE-PAYMENTS-AI.md` for the planned design.

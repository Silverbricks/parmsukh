# PBS-SRS-CONTACT-001: Contact Us, customer support and enquiry experience

Owner specification, 30 Dec 2026 (v1.0, "Proposed – owner review required"). Page: `/contact`, English, Hindi and
Punjabi. Principle: **one contact page, one enquiry form, several information sections.** This file records what was
built against the specification and what is waiting for an owner decision. Branch `feature/contact-redesign`; not
pushed or deployed without separate approval.

## Audit (before any change)

| Area | Found | Reused |
|---|---|---|
| Page | `src/app/(public)/contact/page.tsx`: header, CMS block, details card, form card, privacy promise, emergency notice | Kept every section and test id |
| Form | `contact-form.tsx`: name, email, mobile, category, subject, message, reply method, consent; honeypot, open-time check | Same fields and names |
| Endpoint | `submitEnquiry` (`src/app/actions/enquiry.ts`), shared with Ask/Knowledge/Lifestyle; rate limit, per-email hourly limit, emergency check, server validation | Unchanged except a caught save failure (below) |
| Inbox, emails | Enquiries inbox (L2), acknowledgement email (Release A), staff notification | Unchanged |
| Categories | 8 `CONTACT_TOPICS` (Appointment and booking, Practitioner enquiry, Ayurveda/Homoeopathy/Herbal Care, Physiotherapy appointments, Products and orders, Account and registration, Business and partnerships, Other) | Kept (see decision C-D1) |
| Testimonials | Health Stories: consent register, privacy/clinical/editorial/final review, `publicStories()` re-checks every rule on read; switched off until the owner's legal approval | Reused for "Your experience matters"; no new table |
| Analytics | No page-view or form-event analytics in the app | None added (category spread is visible in the inbox filter) |
| Canonical/hreflang | Set for every page by the root layout | Not duplicated on the page |

## Built

| SRS § | Item | Status |
|---|---|---|
| 3 | Hero: H1 "Contact PARMSUKH", "We're here to listen, guide and help.", owner's intro text | Done |
| 3 | Two columns from 1024 px (≈60/40); tablets and phones: panel after the form | Done |
| 4 | Placeholder and helper text for every field, linked with `aria-describedby`; description of the chosen category | Done |
| 4 | Phone call chosen → mobile required, with the reason; server still refuses a phone reply without a number | Done |
| 4 | Privacy warning under the message; consent links to Privacy Policy and Privacy Centre, says it is not marketing consent | Done |
| 4 | Loading state, no double send (existing), owner's success wording with the backend reference, entries kept after an error | Done |
| 4 | Failure message with the contact email when the save fails (new catch in `submitEnquiry`; nothing personal logged) | Done |
| 5 | Panel: intro, six support services each linking to an existing page, three steps, email and office hours | Done |
| 6 | Trust cards: Your privacy matters, Personal assistance, Clear communication; full privacy promise kept | Done |
| 7 | "Your experience matters": intro; genuine, consented, reviewed stories only while Health Stories is on; otherwise a support message, no empty cards | Done |
| 8 | FAQ, seven questions, native `<details>` (keyboard accessible, no script); answers name the real form categories | Done |
| 10 | All new text in en/hi/pa through the locale files (Hindi and Punjabi are machine drafts: professional review open) | Done (review open) |
| 13 | Title "Contact PARMSUKH Natural Cure Centre \| Enquiries & Support" (absolute, no brand suffix twice), owner's description | Done |
| 9 | Footer: verified unchanged | Done |

## Owner decisions

- **C-D1 Categories.** The specification lists 12 categories; 8 exist and cover most of them. Adding General enquiry,
  Find a practitioner, Practitioner registration and Feedback, or splitting "Ayurveda, Homoeopathy or Herbal Care",
  changes how the inbox and the enquiry emails sort messages and overlaps Release B decisions D-E1 and D-E2
  (`SRS-PBS-EMAIL-001`). Until decided, each existing category has a description and the FAQ points to it;
  practitioner registration is described under Business and partnerships, feedback under Other.
- **C-D2 Sunday.** The specification says "Office hours not listed"; the page keeps the owner's 29 Dec wording
  "Sunday: Closed" (also editable in Admin › Settings).
- **C-D3 Translations.** Hindi and Punjabi need a professional review before they count as final.

## Tests

`tests/e2e/contact-redesign.spec.ts` (layout at 1280/820/390 px, one form, guidance, category help, phone rule, FAQ by
keyboard, links resolve, hi/pa, stories shown only when genuine, consented and reviewed, withdrawn consent hides at
once) and the existing `location-privacy.spec.ts` (submission, too-fast drop, inbox, phone layout).

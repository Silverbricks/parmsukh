# SRS-PAR-BOOK-001: Patient Registration, Free First Consultation, Practitioner Matching & Patient Information Form

Including the update "Private Location Management & Contact Us". Owner approval: 29 Dec 2026. Status register at the end of this file.

This document maps the owner's specification onto the existing PARMSUKH modules, so nothing is built twice. Next.js + Prisma + SQLite only; no new services or dependencies.

## 1. What already exists (audit, 29 Dec 2026)

| Owner requirement | Existing module | Reuse / change |
|---|---|---|
| Patient account, email verification, password or email code, account recovery | `src/app/actions/account.ts`, `/register`, `/login`, `/verify-email` (patient-auth, easy-login tests) | Reuse as is. New booking fields are collected at the booking request, not added to registration (see B-D4) |
| Date of birth, gender, address | `Patient` model, `/account/profile`, `/account/address` | Reuse. Gender stays optional |
| Under-18 patients via a parent or guardian | `FamilyMember` model, `/account/family`; appointments already take `familyMemberId` | Reuse: a guardian books for a family member |
| Practitioners: qualifications, registration, verification, systems, experience, languages, online / in-person, status | `Doctor` model, practitioner management (invite, verify, approve) | Reuse as matching data |
| Practitioner availability and leave | `DoctorAvailability`, `DoctorLeave`, `/practitioner/availability` | Reuse for matching |
| Practitioner accept / decline | `Doctor.bookingMode` (INSTANT or REQUEST), `practitioner.ts` transitions | Reuse; in-person bookings always need acceptance (§4) |
| Appointments, reminders, cancellation, reschedule, decline reasons | `Appointment` model, `booking.ts`, `appointments.ts` | Extend with request and matching statuses (phase B1) |
| Practitioner clinic locations | `PractitionerLocation` (name, address, city, PIN, active) | Extend into the one location register (§3) |
| Enquiries | `Enquiry` model, `/ask-parmsukh`, `/admin/enquiries` (status New / In progress / Closed) | Extend for Contact Us (§5); no second inbox |
| Email sending, templates, delivery log | Email Centre, Communication Centre, service emails | Reuse for replies and notifications |
| Payments and receipts | Razorpay / Stripe / PayPal / bank / PayID (off in production), invoices | Reuse for paid consultations (phase B4); stays off until keys and approval |
| Coupons | `Coupon` (percentage, store / consultation scope) | Not used for the free offer: the offer is an entitlement record (B3) |
| Share links (no third-party scripts) | Article share component | Reuse for post-registration sharing (B5) |
| Audit log, roles and permissions, rate limits | `audit()`, roles editor, `hit()` limiter | Reuse; new permissions listed per phase |
| Privacy Centre, export, deletion requests | Privacy Centre | Reuse as is |

## 2. Address policy (owner update, 29 Dec 2026)

No physical street address appears on any public page, footer, search result, public API, structured data, analytics or notification preview by default.

| Where the address appears today | Change |
|---|---|
| Footer (`public-chrome.tsx`): "Bhatti Road, Bathinda, Punjab, India" | Replaced with the owner's footer: name, tagline, motto, "Contact Us: care@parmsukh.com", office hours, privacy promise, Contact Us and Privacy Policy links, emergency notice |
| Contact page: name, address, phone, email, hours | New English Contact Us page and form (§5); no address |
| About page introduction: "based on {address}" | Sentence without the address (English, Hindi, Punjabi) |
| Public practitioner profile: each clinic's full address | City only, with "The address is shared after your appointment is approved." |
| Booking page location choice: "name – address, city" | Name and city only |
| Patient's appointment page and appointment notifications | Full address only once the appointment is **confirmed** after practitioner approval (§4); before that, name and city |
| Admin order page (staff only), invoices | Unchanged: internal and legal use |
| Organisation JSON-LD | Already has no address; a test keeps it that way |

The business address setting (Admin › Settings) stays as an internal record for invoices. It is no longer shown publicly.

## 3. Organisation & Locations (Super Admin)

**Admin › Settings › Organisation & Locations** (`/admin/locations`), permission `clinic:manage` (Super Admin and Platform Admin).

To avoid two location tables, the existing `PractitionerLocation` becomes the one location register:

- A location has no practitioner (a Head Office, branch, consultation centre or partner location), or an owning practitioner (their clinic).
- Extra practitioners can be assigned to any location.
- Existing rows stay practitioner clinics (`kind = PRACTITIONER_CLINIC`).

| Field | Notes |
|---|---|
| Name, location type | HEAD_OFFICE, BRANCH, CONSULTATION_CENTRE, PRACTITIONER_CLINIC, PARTNER, OTHER |
| Internal address, city, state, country, PIN | Address internal; never public |
| Phone, email, operating hours | Internal; disclosed with the address after approval |
| Assigned practitioners | Owning practitioner plus extra assignments |
| Active / inactive | As today |
| Public visibility | **Default OFF.** When ON, only name, city and the contact form link are public; street address never |
| Appointment disclosure | Default ON: the address is shared with patients whose in-person appointment here is confirmed |

Every create, change, activation and deactivation is audited.

## 4. Face-to-face location disclosure

1. The patient asks for an in-person consultation.
2. The appointment is created as **Requested**, whatever the practitioner's instant-booking setting. In-person always needs the practitioner's approval; online bookings keep the practitioner's setting.
3. The practitioner accepts (or declines with a reason).
4. Only then is it **Confirmed**. The patient's appointment page, confirmation email and reminders include the location's address, phone and hours.
5. The first time the full address is shown or sent to that patient, an audit entry `LOCATION_DISCLOSED` is written (appointment, location, patient).
6. Before confirmation, and to anyone else, only the location name and city are shown.
7. For online consultations, the meeting instructions (existing video link) are shown after confirmation instead.

## 5. Contact Us (English page and form)

**Page `/contact`.** Content from the owner's text:

- heading, intro, email (`care@parmsukh.com`, from Admin › Settings), office hours (from Admin › Settings);
- the form;
- the privacy statement and emergency notice.

The managed CONTACT page text (if published) still shows above the form.

**Form fields:**
- full name*, email*, mobile (optional);
- enquiry type*: appointment and booking, practitioner enquiry, Ayurveda / Homoeopathy / Herbal Care, physiotherapy appointments, products and orders, account and registration, business and partnerships, other;
- subject*, message*;
- preferred response (email / phone call);
- consent checkbox*.

**Stored as an `Enquiry`** with `source = "contact"`, so it appears in the existing Enquiries inbox.

**Protection:**
- rate limit per address and per email;
- hidden honeypot field;
- minimum fill time;
- message length limits;
- no file upload;
- a reminder not to include medical records.
- An acknowledgement email goes to the sender. It contains the reference and subject only, never the message (no health details in emails).

**Enquiries inbox upgrades (`/admin/enquiries`):**

| Owner item | Implementation |
|---|---|
| Inbox, filters | Existing list plus filters by source, type, status, priority, assignee |
| Categories | The fixed list above (labels editable in Languages & translations) |
| Assign staff | `handledBy` (exists) set from staff with enquiry permission |
| Reply management | Reply by email from the enquiry page; stored as replies with history; status becomes Replied |
| Status | New, Open, Replied, Closed (existing In progress shown as Open) |
| Priority | Normal, High, Urgent |
| Response templates | Saved reply templates (name, subject, body with `{name}` and `{ref}`), editable by enquiry managers |
| Office hours | Admin › Settings (exists, now shown on the Contact page and footer) |
| Location management | §3 |
| Reports | Volume per type and status, and time to first reply, for a chosen period |

Permission: the existing `appointments:manage`, which already guards the Enquiries inbox (no new permission). Every assignment, status change and reply is audited.

## 6. Booking request, matching and the free first consultation (phases B1–B5)

The owner's specification §§1–15 applies. Mapping and phase order:

| Phase | Scope | Reuses |
|---|---|---|
| B1 | "Book Your Consultation" request form (steps 1–5): account (existing sign-up or sign-in), consultation category, concern summary and duration, preferences (online / in person, location, date, time of day, flexible), consent (processing, privacy policy, "a request is not a confirmed appointment", emergency notice). Request record and statuses: Request submitted → Email verified → Under review → Practitioner matching → Practitioner assigned → Patient contacted → Offer accepted → Payment pending (if any) → Appointment confirmed → Completed; plus Declined, Cancelled, No-show, Expired, Awaiting patient response. Patient dashboard: requests and status | Appointment, Patient, FamilyMember, Enquiry rules |
| B2 | Matching engine: requested service, verified qualifications and registration, scope (systems), experience, location, mode, availability; **no gender selection**; best available practitioner or the request stays queued. Admin Booking Management: overview, new requests, matching and assignment, practitioner availability, audit. Practitioner dashboard: assigned requests, permitted patient information only, accept / decline, propose dates, disclose fee, confirm | Doctor, DoctorAvailability, practitioner portal |
| B3 | Free First Consultation entitlement: one per patient; duplicate checks (verified email, mobile, date of birth + name match across accounts); Offer Manager in Super Admin (on/off, eligible categories, duration, participating practitioners, wording). **Built OFF** | New entitlement record |
| B4 | Paid consultations: fee disclosed and accepted before payment; free consultations never trigger payment; receipts; Cancellation Centre (cancellation and refund requests through the existing payment providers). Online payment stays off in production until keys and approval | Payments, invoices |
| B5 | Post-registration sharing (WhatsApp, Facebook, email, copy link; plain links, no third-party scripts); referral links with registration conversion counts (no health information, no tracking cookies); reports (requests, conversion, offer use) | Share links, first-party counts |

## 6A. The two patient forms (owner specification, 29 Dec 2026)

The owner's "Complete Patient Booking Form & Patient Information Form" specification applies in full. Form 1 is the booking request of phase B1. Form 2, the Patient Information Form (PIF), is new. Both are built on the existing Patient, FamilyMember, Appointment, PatientDocument, Consent, ClinicalAccessGrant and audit records. No second patient system is created.

### 6A.1 Form 1: Appointment Booking Form (phase B1)

| Specification | Implementation |
|---|---|
| Who is this appointment for? (8 choices) | Myself = the account holder's own Patient record. The other seven create or reuse a profile under the account (`FamilyMember`), with `relationship` CHILD, PARENT, SPOUSE, OTHER_FAMILY, FRIEND, WARD (legal guardianship) or CARED_FOR (authorised care). The column is a string, so the new values need no migration. Existing values SIBLING and GRANDPARENT stay valid |
| Booking person: name, email, mobile | Taken from the signed-in, email-verified account and shown read-only. A booking can only be submitted from a verified account (existing rule) |
| Patient details for another person | First name, last name and date of birth (required). Age is calculated |
| Patient location: city, country | Required; prefilled from the profile |
| Service (8 choices) | Ayurveda, Homoeopathy, Herbal, Natural wellness, Sexual and reproductive wellness, Lifestyle guidance, Physiotherapy, Other / not sure. Mapped to the practitioner systems used for matching (B2). "Other / not sure" goes to the team for matching |
| Reason for the consultation | Required; short free text (500 characters) with the existing "no detailed medical records here" note |
| Online / face-to-face / either; preferred date; morning / afternoon / evening / flexible | Stored on the request. A face-to-face address is shared only after approval (§4) |
| Free first consultation box | Shown only when the Offer Manager switch is ON (B3). **Built OFF**; with the offer off the box is not shown at all |
| Three declarations (accuracy and authority, privacy processing, not an emergency) | All required. Each is stored as a `Consent` row with the policy version |
| Third-party adults (parent, spouse, friend and others aged 18 or over) | The booking person declares their authority. The adult's own confirmation is decision B-D9 |
| Minors | Guardian declaration; date of birth decides the age. Form 2 Section 5 is never shown for a profile under 18 |
| Submission and matching rules | Request statuses and matching as in §6 (B1, B2). Requests are accepted even when every practitioner is busy and stay queued. A request is never shown as confirmed before the practitioner accepts and any fee is accepted. Fees are shown before acceptance |

### 6A.2 Form 2: Patient Information Form (PIF)

**Unlock rule.**
- A profile's PIF opens automatically when one of its appointments becomes CONFIRMED. One function is called from every path that confirms: online instant booking, practitioner Accept, admin Confirm and an admin-created booking.
- The patient gets an email and an in-app message: "Your Patient Information Form is ready". It carries no health details.
- Before confirmation, the account shows the PIF as locked, with the reason.

**Data (additive changes only; `prisma db push` applies them without a table rebuild).**

| Record | Purpose |
|---|---|
| `PatientInformationForm` (new) | One per profile: patientId and familyMemberId (empty = the account holder), status DRAFT / SUBMITTED, `sectionsEnc` (Sections 1–4 and 6–9 as encrypted JSON, sealed with the existing HEALTH_DATA_KEY), `sensitiveEnc` (Section 5 only, sealed separately), version, unlockedByAppointmentId, submittedAt, updatedAt |
| `PatientInformationFormVersion` (new) | A copy of both sealed fields on every submit and every edit after submission (version history) |
| `PatientDocument` | Reused for Section 10. Adds `familyMemberId String?` and the kinds IMAGING, CONSULTATION_NOTES and HISTORY. Uses the existing private storage and checks |
| `Consent` | Reused for Section 11. Adds `familyMemberId String?` and the types PIF_ACCURACY, INFO_SHARING (exists), SENSITIVE_DATA (exists), DOCUMENT_STORAGE and APPOINTMENT_COMMS. MARKETING (exists) stays separate and optional |
| `MedicalHistory` | Not duplicated. It stays the practitioner's structured record. The PIF is the patient's own account; height and weight are prefilled from MedicalHistory when it exists |

**Patient experience.**
- "My Health Profile" in the account lists each profile (myself and each family profile). Each shows its own appointments, PIF status and consents.
- The form has 11 expandable sections plus Save and submit (Section 12). Every question outside Section 1's required fields is optional. Questions follow the specification word for word, in English first, with Hindi and Punjabi machine drafts for review.
- Controls: save draft (per section and for the whole form), continue later, a review page, edit, and submit. Editing after submission creates a new version.
- Section 3 carries a prominent "do not stop prescribed medicines" instruction.
- Section 4 carries "not a diagnosis or emergency assessment". Answers are never scored or used for automatic diagnosis.
- Section 5:
  - Starts collapsed with its own confidentiality notice.
  - Has its own consent (SENSITIVE_DATA).
  - Is never shown in the ordinary PIF of a profile under 18 (that profile gets the guardian-assisted, age-appropriate form).
  - Skipping it never affects appointment access.
- The post-submission message is the owner's wording.
- Layout tested at 360, 768 and 1280 px.

**Who can read it.**
- **The patient** (the account holder) can read and edit every profile under their account.
- **The practitioner** can read a profile's PIF only while they have a CONFIRMED or COMPLETED appointment with that profile, or an active care assignment. Access is worked out on every request, so a cancelled or declined appointment ends it at once. Nothing is left exposed.
- **Section 5** also requires:
  - the patient's SENSITIVE_DATA consent;
  - a new practitioner clinical permission, SENSITIVE_HEALTH;
  - an audit entry (`PIF_SENSITIVE_VIEWED`) for every view.
- **Staff and Super Admin** cannot read the content. They see status only, except through the existing break-glass ClinicalAccessGrant (reason required, time-limited, audited).
- Every view and every change of a PIF is audited (`PIF_VIEWED`, `PIF_SAVED`, `PIF_SUBMITTED`).
- No PIF content is ever placed in an email, a notification, the search index, analytics or a public API.

**Super Admin: Patient Form Management (`/admin/patient-forms`).**
- Counts and a status list per profile (locked, draft, submitted, last updated). No content.
- Switches for the optional sections.
- The retention setting (B-D12).
- The question set is fixed in code in version 1 (decision B-D13).

**Under-18 profiles (owner correction, 29 Dec).** Minors are not excluded from Form 2. They get a guardian-assisted, age-appropriate PIF. The adult Section 5 questionnaire never appears in the ordinary minor PIF. Any specialist minor-care workflow needs legal and professional review before it is built.

### 6A.3 Build order

| Step | Scope |
|---|---|
| F1 | Form 1 inside B1: relationship selector, patient details, service list, preferences, declarations as Consent rows, third-party and minor rules |
| F2a | PIF records, the unlock function on every confirming path, notification, locked and unlocked states in the account |
| F2b | My Health Profile and Sections 1–4, 6–9 and 11–12: expandable sections, drafts, review, submit, versions |
| F2c | Section 5 with its own consent, permission, minor block and view audit |
| F2d | Section 10 uploads per profile (PDF, JPG, JPEG, PNG; size limit; private storage) |
| F2e | Practitioner read view (assigned patients only) and access ending on cancellation |
| F2f | Patient Form Management in Super Admin |
| T | Unit and browser tests. Cover self, child, parent and friend bookings; minor consent; Section 5 access (allowed, refused and audited); uploads; cancellation removing practitioner access; another patient never seeing the form; notifications without health details; responsive layouts. Then the full regression |

## 7. Decisions needed from the owner

| ID | Decision | Recommendation | Blocks |
|---|---|---|---|
| B-D1 | Free consultation duration and eligible service categories | Configurable in the Offer Manager; nothing is invented | Switching the offer ON |
| B-D2 | Practitioner compensation for free consultations | Business decision, outside the software | Switching the offer ON |
| B-D3 | Cancellation and no-show policy | Text and rules set in the Offer Manager / Cancellation Centre | Switching the offer ON |
| B-D4 | Registration fields | Keep sign-up short (as today). Ask for date of birth, country, state and city in the booking request (prefilled from the profile). Changing the existing sign-up form would affect all current flows | B1 |
| B-D5 | Direct slot booking (`/appointments/book`) beside the new request flow | Keep both: direct booking stays for practitioners who publish slots; "Book Appointment" opens the request flow | B1 |
| B-D6 | Physiotherapy in the request form (it is in the Contact form list, not in the booking list) | **Answered (29 Dec):** the owner's form specification lists Physiotherapy appointment as a service | — |
| B-D7 | Professional advertising review of the free offer (Ahpra advertising guidelines: an offer must state its terms clearly) | Offer stays OFF until the review is done | Switching the offer ON |
| B-D8 | Independent profiles for family members and others | **Decided 29 Dec: approved.** Additive approach: separate family-member profiles with their own booking information, consents and PIF; no rebuild of the patients table | F1, F2 |
| B-D9 | Consent of an adult booked by someone else | **Decided 29 Dec:** the adult patient's own permission is required before their health information is processed or their PIF is opened. A friend or relative never gets automatic access to another adult's private information | F1, F2a |
| B-D10 | Guardian verification for minors and wards | **Decided 29 Dec:** guardian identity and authority verification is required for children and for people with a legal representative | F1 |
| B-D11 | Malware scanning of uploads | **Decided 29 Dec: scanning approved.** Files stay unavailable to practitioners until the security checks pass | F2d |
| B-D12 | Keeping a PIF after a cancellation or account closure | **Decided 29 Dec:** configurable retention following legal, privacy and clinical record rules. A cancellation never deletes clinical records automatically | F2f |
| B-D13 | Editing PIF questions in Super Admin | **Decided 29 Dec: approved.** Super Admin manages questions, optional fields, sections and descriptions, with version history, permissions and audit. A change never alters a form already submitted | F2f |
| B-D14 | The line "thesamarpan.co.in" in the pasted specification | **Decided 29 Dec:** ignore; never introduce the domain | — |

## 8. Testing (per phase)

- **Unit:** rules (address redaction, disclosure, enquiry validation and limits, matching, entitlement duplicates).
- **Browser:** public address exposure on every public page, the sitemap and structured data. Role permissions; private location disclosure (patient A sees the address only after approval, and never patient B's); enquiry submission and replies; responsive layouts at 375 / 768 / 1280 px.
- **Regression:** the full suite.
- **Note:** staging is paused by the owner, so there are no staging role journeys until it is allowed again. Every production release needs the owner's approval.

## 9. Status register

| Phase | Status | Notes |
|---|---|---|
| L1: address removed from public pages, the footer and the translation bundle; English Contact Us page and form; in-person disclosure rule with audit | Tested (local), committed cc66648 (29 Dec) | Unit 753/753. Full browser run 432 passed, 2 failed, 13 not run (same specs); both failing specs rerun alone 43/43; the blog spec in run order 21/21. tsc, lint and build clean. Not deployed (owner approval needed) |
| L2: enquiry inbox upgrades: priority, assignment (appointments:manage only, checked on the server), statuses New / Open / Replied / Closed, email replies with history and live delivery status, replies recorded from the person, templates (clinic:manage), filters and search, per-enquiry audit history, report, export columns | Tested (local, 29 Dec) | Unit 759/759; enquiry-desk e2e 5/5; enquiry and email specs 52/52; full run 451/452, the one failure (scope-v12, staff sign-in timed out at the authenticator step) passed when rerun alone (26/26). Replies sent back by email are not read automatically: that needs an inbound email service (not authorised); staff record them |
| L3: Organisation & Locations in Super Admin | Not Started | Check production location rows before any schema change |
| B1 request form and statuses | Not Started | B-D4, B-D5, B-D6 (recommendations used unless the owner decides otherwise) |
| B2 matching, booking management, practitioner requests | Not Started | B1 |
| B3 free consultation entitlement (built OFF) | Not Started | B-D1–B-D3, B-D7 before switching ON |
| B4 paid consultations, receipts, cancellations | Not Started | Payments off until keys and approval |
| B5 sharing, referrals, reports | Not Started | — |
| F1 Form 1 (booking form, inside B1) | Not Started | B-D8, B-D9, B-D10 |
| F2a–F2f Form 2 (Patient Information Form) | Not Started | B-D8, B-D11, B-D12, B-D13. Unlocks only on CONFIRMED |

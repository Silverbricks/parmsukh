# PARMSUKH Master Feature Register

Full platform audit, 29 Dec 2026, on production commit **9562c5d** (live since 29 Dec 2026, 01:04 UTC). This is the one master register; it replaces the 18 Dec 2026 version (kept in git history).

## Statuses

Each feature has one status, from the owner's list:

| Status | Meaning |
|---|---|
| Not Started | No code yet. |
| Partially Built | Some of the approved scope exists; the rest is listed under "Missing". |
| Built | Code complete, not yet covered by passing tests. |
| Tested | Automated tests pass (unit and browser). |
| Verified | Tested, plus a real role journey or release check passed, but **not usable in production** (switched off, or waiting for keys or approval). |
| Production Live | Deployed **and** switched on in production, and checked there. |
| Blocked | Cannot go further without an owner decision or an outside party (named in the row). |

"Production Live" does not mean content exists. Where a live module is still empty in production (no products, no practitioners, articles still in review), the row says so.

## How this audit was done

- **Code inventory:** regenerated from the code with `node ops/feature-inventory.cjs ops/FEATURE-INVENTORY.md`.
  - 239 pages, 25 API routes and 265 server actions, each with its server-side access check and the browser tests that open it.
  - 107 database models.
- **Tests:**
  - 748 unit tests in 63 files.
  - 66 browser test files.
  - Last full browser run (27–28 Dec): 439 passed, 1 timeout, 3 not run. The timeout was `media.spec` while the computer slept: the run took 2 h instead of about 37 min. Independently rechecked 3 times with a fresh database: 9/9 each time. No unresolved failures.
- **Devices:** `site-audit.spec` opens every sitemap page and every page in the Super Admin menu at 375, 768 and 1280 px. It fails on errors, broken requests and sideways scrolling, and it passed in the last full run.
- **Production facts:** read-only queries on 29 Dec, with no personal data:
  - 1 user (the Super Admin).
  - 0 patients, practitioners, products, orders, appointments, banners, stories and campaigns.
  - Articles: 27 published (Homoeopathy 15, Wellness 12) and 317 in review (Sexual Health 125, Lifestyle 126, Physiotherapy 58, Ayurveda 8). Men's Health: 25 archived.
  - FAQs: 41 published and 66 in review.
  - Health Library conditions: 82, all in review. Anatomy pages: 13 drafts.
  - Managed pages: 0. Feature switches: none changed from the defaults.
  - Server keys present: email (Resend) and its webhook secret, and the health-data encryption key. No payment, SMS, push (VAPID), WhatsApp or AI keys.

## A. Public website and content

| # | Feature | Status | Evidence | Missing / notes | Depends on |
|---|---|---|---|---|---|
| A1 | Public pages: home, about, contact, help, treatments, policies, search | Production Live | home, navigation, site-audit (all sitemap pages, 3 widths), release health checks | `/about/our-approach`, `/about/practitioner-standards`, `/medical-disclaimer`, `/privacy/policy`, `/wellness/faq`, `/knowledge/evidence-guide` and the six `/shop/<category>` pages are only reached by site-audit through the sitemap, with no journey test | — |
| A2 | Homepage manager: section order and visibility, hero picture, draft, preview, publish, roll back | Production Live | homepage (3 e2e, 4 unit) | — | — |
| A3 | Knowledge Centre: articles and FAQs, six-state review workflow, revisions, scheduling, SEO fields | Production Live | knowledge, cms-phase0, owner-decisions, growth-reviews | Content: 317 articles and 66 FAQs await clinical review (unpublished by rule) | Clinical reviewer |
| A4 | Natural Health & Treatment Library: 82 conditions, premium access (manual grants), formula review | Production Live (code) | health-library, condition-libraries | 0 conditions published; 4 formula drafts await practitioner approval; paid unlock waits for payments (C2) | Clinical and practitioner review; C2 |
| A5 | Sexual Health and reproductive wellness | Production Live (code) | sexual-health, mens | 125 articles in review, 0 published | Clinical reviewer |
| A6 | Anatomy | Production Live (code) | anatomy | 13 drafts, 0 published | Clinical reviewer |
| A7 | Blog with editorial and clinical review, desk, corrections, withdrawals | Production Live (code) | blog (10 e2e, 8 unit) | 0 posts; Hindi and Punjabi category names are machine drafts | Owner writes posts |
| A8 | **Builder pages (F3)**: blocks, previews, settings, unpublish, duplicate, delete draft, versions, edit-conflict protection | Production Live | growth-builder (9 e2e, 8 unit); staging role journey; production read-only checks | 0 pages. Owner's own create-and-delete check pending | — |
| A9 | Managed fixed pages: About, Contact, Spiritual protection, Emergency information | Production Live (code) | managed-pages | 0 managed rows in production. About and Contact show their built-in text; Spiritual protection and Emergency information answer "not found" until content is written and (for emergency) clinically approved | Owner content |
| A10 | Health News (sources, clinical sign-off) | Verified, **off by owner decision** | growth-news | 4 categories, 0 items. Correction and removal workflow not built (E9) | Owner: editorial readiness |
| A11 | Health Stories (Patient Voice) with consent register | Verified, **off** | privacy-stories | Public stories off | **Blocked:** owner's written legal approval |
| A12 | Languages: Hindi and Punjabi, translation editor, English wording with second-person approval | Production Live | languages, english-wording, i18n unit | Hindi and Punjabi texts are machine drafts | **Blocked:** native-speaker review |
| A13 | SEO Centre, sitemap, robots, canonical, redirects, noindex for private pages | Production Live | growth-seo, urls, seo-report | Search Console and Bing submission is an owner task | — |
| A14 | Review-due dates and reading time | Production Live | growth-reviews | — | — |
| A15 | Share links (no third-party scripts) | Production Live | growth-site, blog | — | — |
| A16 | First-party visit counts (no cookies, private pages excluded) | Production Live | growth-visits | Privacy policy paragraph not published | **Blocked:** D6 |
| A17 | Media library: processed uploads, tags, usage tracking, safe delete | Production Live | media (5 e2e, 7 unit) | Product pictures and practitioner photos are not yet connected (C6) | — |
| A18 | Menus: header and footer editor, draft, history | Production Live | growth-site | Member, mobile and sidebar menus and Coming Soon items are not built (E5) | — |
| A19 | Site settings | Production Live | growth-site | — | — |
| A20 | Banners and promotions | Partially Built | home, cms-phase0, growth-members (banner claim check) | Approval step, preview and click counts (Platform plan P6) are not built; banners go live at once | — |
| A21 | Newsletter sign-up with double opt-in | Production Live | marketing | The newsletter box on articles is built but **off by owner decision** | — |

## B. Accounts, patients, practitioners and care

| # | Feature | Status | Evidence | Missing / notes | Depends on |
|---|---|---|---|---|---|
| B1 | Patient registration, password or email-code sign-in, reset, email change | Production Live | patient-auth, easy-login, release-security | Real email delivery from production should be confirmed with one real sign-up (Resend domain status) | Owner test |
| B2 | Patient account: profile, orders, appointments, notifications, privacy, export, deletion request | Production Live | care-portal, navigation, responsive-report | 0 patients. `/account/address` and `/account/guidance` have no browser test | — |
| B3 | Patient Registry, patient invitations | Production Live | patient-registry, users-comms | WhatsApp invitations wait for Meta (D6 of the comms list, external) | — |
| B4 | Members and premium-access reminders | Production Live | growth-members | — | — |
| B5 | Staff management, invitations, staff detail, login history | Production Live | admin-roles, users-comms | Only the Super Admin exists in production | Owner invites staff |
| B6 | Roles and permissions editor (locked core, editable permissions, custom roles) | Production Live | roles-editor, admin-roles | — | — |
| B7 | Staff two-step sign-in, step-up for high-risk actions, sign-in limits | Production Live | security, staff-email-mode, release-security | — | — |
| B8 | Practitioners: invite, verify, approve, Find a Practitioner | Production Live (code) | practitioner-management, find-practitioner | 0 practitioners | Owner data |
| B9 | Practitioner portal | Production Live (code) | care-portal, clinical | `/practitioner/availability` and `/practitioner/locations` have no browser test | B8 |
| B10 | Clinical records: consent, case history, consultations, plans, follow-ups, break-glass | Production Live (code) | clinical, care-portal, owner-decisions | Legal review, retention and shared-care policy | Owner and legal |
| B11 | Appointments and booking, reminders | Production Live (code) | scope-v12, scope-v13, functional-review | Nothing bookable until practitioners exist | B8 |
| B12 | Support conversations (Addendum AD P5) | Production Live | support | — | — |
| B13 | Privacy Centre: cases, incidents, export, deletion | Production Live | privacy-stories, navigation | — | — |
| B14 | Address privacy (SRS-PAR-BOOK-001 L1): no street address on public pages, the footer, the sitemap or the page translation bundle; in-person bookings always wait for the practitioner; the address is shown and emailed only after approval, recorded once (LOCATION_DISCLOSED) | Tested (local, 29 Dec), committed cc66648 | location-privacy (4), scope-v13 (updated), unit location-privacy (5) | Not deployed. The GST order page for staff still shows the clinic address (staff-only; invoices may need it) | Owner release approval |
| B15 | English Contact Us page and form (SRS-PAR-BOOK-001 §5): 8 enquiry types, subject, reply by email or phone, privacy statement, office hours, care@parmsukh.com, timing check and honeypot; saved in the Enquiries inbox (source Contact Us) | Tested (local, 29 Dec), committed cc66648 | location-privacy, knowledge, lifestyle | Inbox upgrades (assign, reply, priority, templates, reports) are L2, Not Started. Also fixed: the Ask and Knowledge forms cleared what people typed after an error | Owner release approval |
| B15a | Enquiries inbox L2: priority, assignment to staff with appointments:manage (server-checked), New / Open / Replied / Closed, email replies with history and delivery status, recorded replies, templates, filters, audit history, report | Tested (local, 29 Dec) | enquiry-desk (5), unit enquiry-desk (6) | Inbound email reading needs an external service (not authorised) | Owner release approval |
| B16 | Organisation & Locations in Super Admin (L3) | Not Started | — | Production location row count to check before any schema change | — |
| B17 | Booking request, matching, free first consultation (B1–B5) | Not Started | — | Free offer built OFF; B-D1–B-D3, B-D7 before it can be switched on | B8 |
| B18 | Form 1: Appointment Booking Form (relationship selector, third-party and minor rules) | Not Started | — | Decisions B-D8–B-D10 | B17 |
| B19 | Form 2: Patient Information Form (11 sections, drafts, versions, Section 5 restricted, uploads, practitioner access only while an appointment is confirmed) | Not Started | — | Decisions B-D8, B-D11–B-D13. Unlocks only on CONFIRMED | B18 |

## C. Store and payments

| # | Feature | Status | Evidence | Missing / notes | Depends on |
|---|---|---|---|---|---|
| C1 | Store: catalogue, product workflow, inventory, cart, checkout, orders, cash on delivery per country, store policies | Production Live (code) | scope-v12, policies-cod, functional-review | 0 products. `/admin/coupons` and `/admin/inventory` have no browser test | Owner data |
| C2 | Online payments: Razorpay, Stripe, PayPal, bank transfer, PayID, webhooks, refunds | Verified (sandbox), **off** | payments, payments-methods | — | **Blocked:** live keys, webhook secrets and owner approval |
| C3 | Shipping | Partially Built | scope-v12 (tracking) | Fee 60 and free-shipping threshold 999 are fixed in code (`src/lib/pricing.ts`); no zones, methods or carrier integration | — |
| C4 | Returns | Partially Built | payments (refunds) | Return request approve/reject workflow with reasons and notifications | — |
| C5 | Coupons | Partially Built | scope-v12 | Percentage only. Missing: fixed amount, usage limits, minimum order, once per customer | — |
| C6 | Product pictures from the media library | Partially Built | — | Products store picture addresses as text; not connected to the media library | — |

## D. Communications

| # | Feature | Status | Evidence | Missing / notes | Depends on |
|---|---|---|---|---|---|
| D1 | Email Centre: service emails, template library, second-administrator approval for security emails | Production Live | service-emails, users-comms | — | — |
| D2 | Communication Centre: individual and group email, statuses, delivery from the Resend webhook | Production Live | users-comms | — | — |
| D3 | Marketing Centre: templates, consent-only campaigns, suppression, one-click unsubscribe | Production Live (code) | marketing | 0 campaigns; template wording awaits the owner | Owner |
| D4 | Notification rules, automatic retry, delivery history, delivery analytics (no open tracking) | Production Live | delivery-analytics, monitoring | — | — |
| D5 | Announcements with audiences, approval, scheduling, withdrawal | Production Live | announcements | — | — |
| D6 | Browser push notifications | Verified, **off** | push-centre | No VAPID keys in production | **Blocked:** owner (keys on the server) |
| D7 | Text messages (Twilio / MSG91) | Verified (stand-in), **off** | sms unit, stand-in e2e | — | **Blocked:** provider keys and DLT templates |
| D8 | WhatsApp | Partially Built, **off** | — | Provider layer only; never tested against Meta | **Blocked:** WhatsApp Business account and templates |
| D9 | AI writing assistant | Not Started (architecture note only) | — | — | **Blocked:** AI key and owner approval |

## E. Administration and control (the owner's priority areas)

| # | Feature | Status | Evidence | Missing / notes | Depends on |
|---|---|---|---|---|---|
| E1 | Feature Control Centre: Active, Inactive, Coming Soon (with automatic start date), Maintenance, Unavailable, Archived; audience; enforced by the server | Production Live | feature-control | Covers the 31 modules defined in code only | — |
| E2 | CMS control centre, central content search, side-by-side language status | Production Live | control-centre, managed-pages, language-status | — | — |
| E3 | **Feature Registry** (SRS F1): records for any feature, including not-yet-built "Coming Soon" ones; separate development, publication and technical-readiness statuses; dependencies; launch checklist; owner; history | Not Started | — | Whole scope (SRS §3, §7) | D5 (recommended answer already applied in the SRS) |
| E4 | **Module Management and Launch Centre** (SRS F2): one screen for all features, bulk actions, launch checklist, dashboard counts, Built / Tested / Verified / Live tracker | Not Started | — | Whole scope (SRS §9) | E3 |
| E5 | **Menu management II** (SRS F6): member, mobile and sidebar menus, Coming Soon items, menu placement from the registry | Not Started | — | — | E3 |
| E6 | **Publishing and Approval Centre** (SRS F7): one queue for every clinical and editorial approval, schedule view | Not Started | Approvals exist per module (A3–A8, A10) | One combined queue and calendar | — |
| E7 | **Builder blocks II** (SRS F4): gallery, columns, cards, FAQ (with schema), divider, drag-and-drop | Not Started | — | Testimonials, video and free design wait for decisions | **Blocked in part:** D1, D2, D3 |
| E8 | **Templates and Design** (SRS F5): page templates, reusable blocks, brand presets | Not Started | — | — | D3 for design controls |
| E9 | Health News correction and removal workflow (SRS F8; news stays off) | Not Started | — | — | — |
| E10 | Global search scope and admin navigation regrouping (SRS F9) | Partially Built | Central search exists (E2) | Search does not cover every content type; menu regrouping | E3 |
| E11 | Version compare for pages and rollback of feature settings (SRS F10) | Not Started | Versions and restore exist (A3, A8) | Side-by-side compare; configuration rollback | E3 |
| E12 | **Analytics and Audit Centre**: dashboard widgets with filters, report filters and exports (Platform plan P7) | Partially Built | Fixed reports page; audit log view and export; visit counts (A16) | Date filters, exports by permission, content and feature-usage reports | — |
| E13 | Add-on Management Centre (Platform plan P7) | Not Started | — | — | — |
| E14 | Integrations status page | Partially Built | Settings page shows read-only status | Health of each provider in one place (secrets stay in server environment) | — |
| E15 | Patients CSV import and export | Partially Built | Bulk invitations exist (B3) | CSV import with validation; restricted, audited export | — |

## F. Platform and operations

| # | Feature | Status | Evidence | Missing / notes | Depends on |
|---|---|---|---|---|---|
| F1 | Security: headers, strict CSP, rate limits, session versioning, step-up, audit log, encryption of health data | Production Live | security, release-security, auth unit tests | Independent penetration test | **Blocked:** owner's choice of tester |
| F2 | Backups: encrypted backup and restore test before every release, rollback image | Production Live | Deploy logs (latest 29 Dec, parmsukh-20261229-0058) | Off-server backup copy | Owner decision |
| F3 | Monitoring: `/api/health` | Partially Built | monitoring | External uptime monitor and error alerts | Owner's choice of service |
| F4 | Staging with mail and payment sandboxes | Verified, **paused by the owner** (29 Dec) | Staging runs 3dc3079 | No staging deploys until the owner allows | Owner |
| F5 | Leftover Coolify container (20 Dec) | Blocked | Running, no public route | Removal needs the owner's approval | Owner |

## Security and permission audit (29 Dec)

- **Server actions:** every one of the 265 has a server-side check.
  - The inventory marks 10 as public. All 10 are public by design: registration, both sign-ins, booking slots, order tracking by email code, unsubscribe and email confirmation by signed link.
  - Two are false alarms of the inventory script: `requestEmailChange` checks for a signed-in patient inside its helper, and `privateStatusList` returns status names only.
- **API routes:** all 25 checked.
  - The public ones are public by design. Each is the health check, a signed or same-origin endpoint, a media file, or `/api/emergency` (answers "gone").
  - Document and banner file routes check the session.
- **Fixed during F3:**
  - SEO managers could not open Managed pages.
  - Saves to managed pages could silently overwrite another editor's save.
  - Homepage saves were already protected (0ee01ae).
  - Edit-conflict protection in the other editors (knowledge, library, anatomy, products) will be checked in each workstream.
- **Untested routes (29):** listed in ops/FEATURE-INVENTORY.md ("none found"). They get browser tests in the workstream that owns them.

## Decisions needed from the owner

| ID | Decision | Recommendation | Blocks |
|---|---|---|---|
| D1 | Testimonials block in the page builder (Ahpra s133 forbids testimonials in advertising regulated health services) | No testimonial block; a plain link card to Health Stories, shown only while Health Stories is on | Part of E7 |
| D2 | Video and outside embeds | Self-hosted video via the media library; optionally click-to-load youtube-nocookie / Vimeo with a notice; no raw HTML | Part of E7 |
| D3 | Design controls | Brand presets only (no free colours and fonts) | Part of E7, E8 |
| D4 | Builder page addresses | `/pages/{address}` (done); top-level addresses only with a migration plan | — (built as recommended) |
| D5 | Admin-created modules | Registry records only; new behaviour is always a development task | E3 (proceeding as recommended unless the owner says otherwise) |
| D6 | Privacy "Website Usage Statistics" wording | Approve the two clarifications in ops/SRS-FEATURE-MANAGEMENT-2026-12-27.md §12, then legal review | A16 |
| D7 | Per-page editors ("Admin: manage permitted pages") | Keep role-wide permissions for now; add `pages:manage` per-page assignment later if needed | — |
| B-D1 – B-D14 | Booking, free consultation and patient forms | See ops/SRS-PAR-BOOK-001.md §7 | B16–B19 |

## Proposed workstream order (owner's list, mapped to the SRS)

| Order | Owner's workstream | Register rows | SRS IDs | Can start now? |
|---|---|---|---|---|
| 1 | Central Feature Registry, with Coming Soon records and the Built / Tested / Verified / Live tracker | E3 | F1 | Yes |
| 2 | Module Management and Launch Centre | E4 | F2 | After 1 |
| 3 | Content Management gaps: product pictures from the media library, banner approval and click counts | C6, A20 | P6 | Yes |
| 4 | Publishing and Approval Centre | E6 | F7 | Yes |
| 5 | Menu and Navigation Management | E5, E10 | F6, F9 | After 1 |
| 6 | Templates and Design | E8, E7 (non-blocked blocks) | F5, F4 | Yes, except D1–D3 parts |
| 7 | Analytics and Audit | E12, E11 | P7, F10 | Yes |
| 8 | Remaining approved items: Health News corrections, shipping settings, returns workflow, coupon rules, integrations page, CSV import/export, Add-on Centre, untested routes | E9, C3–C5, E14, E15, E13 | F8, 18 Dec register | Yes |

**Verification while staging is paused:** each workstream is built and tested locally (unit, browser, permission and device tests, plus the full regression suite). It reaches production only with the owner's explicit approval, using the release script's backup, restore test and rollback image. Real role journeys (as done on staging for F3) cannot run until staging is allowed again; the report for each workstream will say so.

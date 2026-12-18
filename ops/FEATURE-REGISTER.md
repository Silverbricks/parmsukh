# PARMSUKH Software Feature Register

Started 18 Dec 2026 under the owner's "Ultimate Software Completion Command". It is a living document, updated with every release.

## How to read this register

Each feature carries three separate statuses, as the owner asked:

1. **Development:** the code and features are built.
2. **Operational:** real workflows and integrations have been tested, with evidence.
3. **Production:** legal, business, security and deployment approval is complete, and the feature is live.

Nothing is marked complete without evidence. "Evidence" means a named automated test that drives the real workflow through to the database, or a recorded live check (see ops/PROGRESS.md).

Implementation status uses the owner's nine values:

- Complete and verified
- Implemented but not verified
- Partially implemented
- UI only
- Backend missing
- Integration missing
- Broken
- Not implemented
- Blocked by external dependency

**Inventory (generated from the code on 18 Dec 2026):**

| Item | Count |
|---|---|
| Pages | 180 |
| API routes | 20 |
| Server actions | 187, in 35 files |
| Database models | 89 (86 before P2/P3) |
| Browser test files | 38 |
| Unit test files | 37 |

The generated route-by-route table, with each route's access check and the browser tests that open it, is in ops/FEATURE-INVENTORY.md. Regenerate it with `node ops/feature-inventory.cjs ops/FEATURE-INVENTORY.md`.

**Access-control check of the inventory:**

- Every server action and API route was checked for a server-side guard. Most use a permission check.
- These use a token, a one-time code, a webhook signature or a patient session inside a helper instead: `requireClinical`, `myAppointment`, `findInvite`, `checkCode`, signed story links, order tracking by email code, and the email-change flow through `requirePatient`.
- These are public by design: registration, sign-in, `/api/health`, and `privateStatusList` (it returns status names only).
- No unguarded sensitive action was found.

## Module register

The "Evidence" column names the browser (e2e) and unit tests.

| # | Module / feature | Implementation | Development | Operational (evidence) | Production | Outstanding |
|---|---|---|---|---|---|---|
| 1 | Public website: home, about, treatments, wellness, knowledge, anatomy, conditions, search | Complete and verified | Done | home, navigation, knowledge, wellness, physio, ayurveda, anatomy, seo-report, urls; 197 live pages returned 200 (16 Dec) | Live | 238 articles await clinical review (unpublished by rule) |
| 2 | Patient registration, email code, login, password reset, email change | Complete and verified | Done | patient-auth, release-security | Live | Production email depends on Resend domain DNS (owner, PROGRESS row 26) |
| 3 | Mobile confirmation by SMS | Blocked by external dependency | Done (Twilio and MSG91) | Unit tests (sms), plus e2e against the Twilio stand-in | Off | SMS provider credentials and DLT templates |
| 4 | Patient dashboard: profile, orders, appointments, notifications, privacy, export, deletion request | Complete and verified | Done | care-portal, navigation, privacy-stories | Live | — |
| 5 | Patient Registry: manual registration, duplicate check, edit with reason, identity check, login on/off, history | Complete and verified | Done | patient-registry, registry unit tests | Live | — |
| 6 | **P2: patient invitation** (single and bulk, email, single-use 7-day link, resend, revoke; no login until accepted; separate marketing choice) | Complete and verified (test database) | Done (18 Dec) | users-comms e2e (scenarios B and C, bulk, revoke), users-comms unit tests | Not deployed | Staging check; production needs approval. WhatsApp invitations wait for credentials and an approved template |
| 7 | **P2: staff invitation** (single and bulk, account off until accepted, resend, revoke, own password, two-step sign-in at first login) | Complete and verified (test database) | Done (18 Dec) | users-comms e2e | Not deployed | as row 6 |
| 8 | Staff management: create, suspend and reactivate, password reset, sign out everywhere, authenticator reset, **P2 staff detail page (edit name/role, login history, activity, messages, invitations)** | Complete and verified | Done | admin-roles, release-security, users-comms | Live, except P2 parts | — |
| 9 | Roles and permissions (17 roles incl. **P2 Customer Support and Marketing Team**); **roles editor (18 Dec, owner decision "some fixed, some editable, add or remove roles"):** 19 locked permissions, editable permissions per built-in role, new `CUSTOM_` roles, retire/restore, delete when unused, live enforcement, audit + per-role history + security alert | Complete and verified (test database) | Done (editor 18 Dec) | admin-roles, cms-phase0, stories and users-comms unit tests; users-comms scenario K; **roles-editor unit (12) and e2e (6: create, tampered locked permission refused, assign, live removal on next page, retire/delete refused with members, Platform Admin denied)** | Live, except new roles and the editor | Owner to confirm the new role scopes and the locked list (ops/ROLES-AND-PERMISSIONS.md) |
| 10 | **P3: Communication Centre** (individual and group email, drafts, send, cancel, statuses Draft → Queued → Sending → Sent / Partly failed / Failed / Cancelled, per-recipient Delivered from Resend webhook, masked addresses, preference opt-outs, merge-field validation) | Complete and verified (email) | Done (18 Dec) | users-comms e2e and unit tests | Not deployed | Delivered status needs RESEND_WEBHOOK_SECRET in production |
| 11 | WhatsApp channel | Blocked by external dependency | Provider layer written (Meta Cloud API, templates only); off without credentials | Not tested against Meta | Off | WhatsApp Business account, token, phone number ID, approved templates |
| 12 | Notifications centre and preferences, member announcements | Complete and verified | Done | navigation, address-notifications unit tests | Live | — |
| 13 | Practitioners: invite, verify, approve, profile, Find a Practitioner | Complete and verified | Done | practitioner-management, find-practitioner | Live | No practitioners live yet (owner data) |
| 14 | Clinical management: consent, case history, consultations, plans, follow-ups, break-glass | Complete and verified | Done | clinical, care-portal | Live (code) | Legal review, retention policy, shared-care policy |
| 15 | Appointments and booking, reminders | Complete and verified | Done | scope-v12, scope-v13, functional-review | Live | — |
| 16 | Store: catalogue, categories, product workflow, inventory and expiry, cart, checkout, orders, COD per country, store policies | Complete and verified | Done | scope-v12, policies-cod, functional-review | Live | No products live yet (owner data) |
| 17 | Online payments: Razorpay, Stripe, PayPal, bank transfer, PayID; webhooks, de-duplication, reconciliation, refunds | Complete and verified (sandbox and stand-ins) | Done | payments, payments-methods | **Off in production** | Live credentials, webhook secrets, owner approval |
| 18 | Shipping: flat fee with free-shipping threshold; courier and tracking number on orders; order tracking by email code | Partially implemented | Basic only | scope-v12 (tracking) | Live | Shipping methods and zones, carrier integration, dispatch email check (to build) |
| 19 | Returns and refunds: customer return request status, staff refund through provider or manual record | Partially implemented | Refunds done; return approval workflow minimal | payments (refunds) | Live (refunds off with payments) | Return approve/reject workflow with reasons and notifications (to build) |
| 20 | Coupons: percentage, maximum discount, expiry, store/consultation scope | Partially implemented | Basic only | scope-v12 | Live | Fixed-amount, usage limits, minimum order, single use per customer, abuse limits (to build) |
| 21 | Knowledge Centre, library, conditions, anatomy, FAQs: six-state review workflow, writer, reviewer, publisher | Complete and verified | Done | knowledge, cms-phase0, owner-decisions, condition-libraries | Live | Clinical approval of content |
| 22 | **Blogs (P5, owner decision 18 Dec):** Blog system in the Knowledge Centre engine (no new tables). 12 approved categories seeded (no posts). Workflow Draft → Editorial review (content:editorial, editable permission) → Clinical review (content:review, locked) → Approved → Published (content:publish); nobody passes or approves their own post; blog-only state never used by other systems. Tags, automatic address with duplicates refused, reading time, search/tag/category filters, featured posts, author + clinical reviewer + dates shown, blog disclaimer, share links (no third-party scripts), Open Graph, canonical, BlogPosting JSON-LD, sitemap; corrections (public note, first publication date kept, re-review of both steps) and withdrawals (public reason at the old address); internal AI-assisted mark; reading counts (no personal data); Blog desk (queues, 60-day calendar, overdue clinical reviews, most read, featured, AI-marked, withdrawn, 10-rule editorial policy editable with second-person approval); category delete only when unused and switch-off refused with live posts. /health-education → Health Library | Complete and verified (test database) | Done (18 Dec) | blog unit (8) and e2e (10: empty state, category + auto address + duplicate refused, editorial corrections → editorial pass → clinical-only approval → publish, public list/search/tag/meta/JSON-LD/views/sitemap/footer, featured + desk + category safeguards, correction re-review, withdrawal + restore + category delete, tampered-form bypass refused, access refused, script shown as text) | Staging after P5 commit | **AI writing assistant not built: OFF until an Anthropic API key is configured on the server and tested.** Search terms and referral tracking not built. Owner: writing the posts; Hindi/Punjabi category names are machine drafts awaiting a language reviewer |
| 23 | Banners and promotions (placement, schedule, language) | Partially implemented | Banners done; approval, previews and click tracking are P6 | home, cms-phase0 | Live | — |
| 24 | **P4 Marketing Centre:** 7 marketing email templates (versioned, previews, test send to self, approval by a second person with compliance confirmation, TGA claim-word flags); campaigns Draft → In review → Approved → Sent (no self-approval); consent-only audiences (registering is never a yes); newsletter double opt-in; signed unsubscribe page and RFC 8058 one-click unsubscribe; suppression list (unsubscribe, bounce, complaint, staff) re-checked at the moment of sending; delivery report (counts only) | Complete and verified (test database) | Done (18 Dec) | marketing e2e (scenario G, newsletter, unsubscribe, one-click, no self-approval), marketing and marketing-rules unit tests (incl. send-time suppression, queue isolation, template changed before sending) | Not deployed | Owner: wording of the 7 templates (seeded as unapproved English drafts with placeholders), who approves campaigns, Hindi/Punjabi review. Service emails are edited in the Service emails library (row 39), not in the Marketing Centre. WhatsApp campaigns wait for Meta credentials and approved templates |
| 25 | Health Stories, story consent, consent register | Complete and verified | Done | privacy-stories, stories unit tests | Live, **public stories OFF** | Owner's written legal approval |
| 26 | Privacy Centre cases, incidents, data export, deletion requests | Complete and verified | Done | privacy-stories, navigation | Live | — |
| 27 | Reports and dashboard | Implemented but not verified (widgets) | Basic reports done; P7 widgets to build | admin-roles (access) | Live | P7 dashboard widgets with filters |
| 28 | Add-on Management Centre | Not implemented | P7 | — | — | — |
| 29 | AI content assistant | Not implemented | Architecture only (ops/ARCHITECTURE-PAYMENTS-AI.md) | — | — | AI provider credentials, owner approval |
| 30 | Languages: English, Hindi, Punjabi; admin translation editor | Complete and verified | Done | languages, i18n unit tests | Live (hi/pa off publicly) | Native-speaker review of Hindi and Punjabi |
| 31 | SEO: titles, canonical, sitemap, robots, redirects, noindex for private pages | Complete and verified | Done | seo-report, urls, monitoring | Live | — |
| 32 | Security: headers, rate limits, staff two-step sign-in, session versioning, audit log, encryption at rest for health data | Complete and verified | Done | security, release-security, auth-lib unit tests | Live | Independent penetration test (recommended) |
| 33 | Email delivery log, failure banner, Resend webhook | Complete and verified | Done | monitoring, resend-webhook unit tests | Live | Resend domain DNS; webhook secret |
| 34 | Background jobs: reminders, payment expiry, story enforcement, **P3 message queue** | Complete and verified | Done | unit tests per job | Live, except P3 queue | Job failure alerting (to build with monitoring) |
| 35 | Backups and restore | Complete and verified | Every production deploy backs up and test-restores | Deploy logs 16 and 17 Dec | Live | Off-server backup copy (owner decision) |
| 36 | Staging environment with mail and SMS sandbox | Complete and verified | Done | PROGRESS row 28 | Live (staging) | — |
| 38 | **Media library (18 Dec):** public website pictures; processing on upload; tags and search; usage across articles, FAQs, anatomy, products, banners, translations, templates, sent messages and saved versions; replace keeps the address; delete blocked while used; uploader confirms it is not a patient photo; `media:manage` permission (editable) | Complete and verified (test database) | Done (18 Dec) | media unit (7: resize, EXIF/GPS removed, rotation, PNG/WEBP kept, fake/broken/oversize/decompression-bomb refused, tags, text) and e2e (5: upload refused/accepted with metadata check, search and tags, article picture + usage blocks delete + replace, delete when unused → 404, permission) | Not deployed | Connect product and practitioner pictures; public article page with a picture not yet opened by a browser test |
| 39 | **Template library, service emails (18 Dec):** 13 account and service emails (verification, reset and new-address codes, guest code, welcome, security notice, patient/staff/practitioner invitations, practitioner reset, newsletter confirmation, notification frame for orders/payments/appointments, Communication Centre frame) previewed in EN/HI/PA with fictional data, as sent or with pending changes; wording proposed per language (English included) and approved by a different person (the existing translations workflow, placeholders and tags protected); test send to yourself; audited | Complete and verified (test database) | Done (18 Dec) | service-emails unit (4: all 13 render in 3 languages without missing text, wording lists, draft preview, placeholder rules) and e2e (3: list and permission, placeholder refused + own draft not approvable + pending preview, second-person approval + test email received + change put back) | Not deployed | Owner: who approves service email wording. The subject and message of order, payment and appointment notifications come from other text groups (notifications, store, booking): editable in every language, English included, in Languages & translations (row 40) |
| 40 | **English website wording (18 Dec):** Languages & translations now edits the built-in English text too (all site and email text), as drafts approved by a different person; English safety wording (emergency, medical, consent, privacy, legal) needs a clinical reviewer's approval; history and audit as for translations | Complete and verified (test database) | Done (18 Dec) | english-wording e2e (2: editor shows original, safety wording refused for Content Admin and approved by Clinical Reviewer, put back) | Not deployed | — |
| 41 | **Website manager › Homepage (18 Dec, extended for P5):** order of the 7 homepage sections, show/hide (welcome and booking always first), hero picture from the media library (live and draft count as a use). Changes saved as a draft visitors do not see; staff preview; publish; discard; roll back to any of the last 10 published versions (rolling back is itself undoable); every step audited with before/after. Organisation JSON-LD on the homepage; title and description edited as wording | Complete and verified (test database) | Done (18 Dec) | homepage unit (4) and e2e (3: draft hidden from visitors + preview + publish + picture protected; discard + roll back + picture deleted + writer refused; phone/tablet/desktop without sideways scrolling) | Staging after P5 commit | Header menu and footer links are still fixed in code (wording editable) |
| 37 | Monitoring: /api/health, uptime | Partially implemented | Health endpoint exists | monitoring | Live | External uptime monitor and error alerting (owner choice of service) |

## Routes no browser test opens yet (to close)

These were found by the inventory. Each will get a browser test or be confirmed covered under another address:

- **Token pages opened only through emailed links** (covered by the marketing e2e, which the inventory cannot see): /unsubscribe/[token], /newsletter/confirm/[token]. The public `unsubscribeAction` is guarded by a signed (HMAC) token, not a session.
- **Public pages:** /about/our-approach, /about/practitioner-standards, /medical-disclaimer, /privacy/policy, /knowledge/articles, /knowledge/evidence-guide, /wellness/faq, /appointments/physiotherapy, /confirm-email-change/[token], and the six /shop/<category> pages.
- **Patient account:** /account/address, /account/guidance.
- **Admin:** /admin/coupons, /admin/inventory, /admin/countries/addresses, /admin/knowledge/faqs/new.
- **Practitioner portal:** /practitioner/availability, /practitioner/locations.
- **Restricted APIs:** /api/banners/[id], /api/documents/[id], /api/practitioner-documents/[id].

## Super Admin management audit (18 Dec 2026, owner's Master Backend Management command, Phase 1)

What a Super Admin can change without a developer today. "No" means the change needs code or a locale-file edit.

| Area | Managed in admin? | Where it lives now | Gap to close |
|---|---|---|---|
| Homepage sections, featured items | No | src/app/(public)/page.tsx (fixed card lists; featured chosen automatically) | Homepage manager: sections, order, featured picks, preview, approval |
| English page text (about, terms, privacy, disclaimer, footer address) | No | Code and src/locales/en/*.json; /admin/translations edits Hindi and Punjabi only | Page manager for English with draft, review, publish and history |
| Header menu, footer links | No | src/lib/navigation.ts, src/components/public-chrome.tsx | Menu manager |
| Banners | Partly | /admin/banners; placements fixed to Lifestyle and Men's Health; live at once | Homepage and site-wide placements, preview, approval, history (P6) |
| Knowledge articles, FAQs | Yes | Six-state workflow, revisions, preview | — |
| Library, conditions, anatomy | Yes, without history | Review workflow; no revisions or preview | Revisions and preview |
| SEO fields | Partly | Articles, conditions and stories only; the seo:manage permission is unused; structured data in code | SEO manager across products, library, anatomy and pages |
| Media | **Yes (18 Dec)**: Admin › Media library | src/lib/media.ts, media-rules.ts, src/app/admin/media, /api/media/[id] | Done: upload (type from bytes, upright, max 2400 px, recompressed, metadata removed, 8 MB, 40-megapixel limit), title/alt/tags, search, replace keeping the address, usage tracking, delete only when unused, audit. Article picture bug fixed (picked from the library). Still to connect: product pictures and practitioner photos |
| Store categories, coupons, shipping | Partly | Category create-only, not audited; coupons create and on/off only; **shipping fee 60 and free-shipping threshold 999 are constants** in src/lib/pricing.ts | Category edit and sort, coupon edit with usage rules, shipping settings |
| Patients import/export | No | Bulk invite of registry records only | CSV import with validation; export restricted to permitted roles, audited |
| Role permissions | **Yes (18 Dec)**: Admin › Roles & permissions | src/lib/rbac.ts, src/lib/roles.ts, src/app/admin/roles | Done: hybrid per owner decision; locked list in ops/ROLES-AND-PERMISSIONS.md |
| Service email wording | English: No | src/lib/email-templates.ts + emails.json | Template library covering service emails (approved version overrides the built-in one) |
| Integrations and switches | Env only; read-only status for email, SMS, payments | .env | Integrations page: status and health for every provider; secrets stay in server environment variables |
| Reports | Partly | Fixed charts, no filters, no export | Date filters, exports by permission, campaign, content and delivery reports |
| Audit log | View and export; no update or delete path in code | /admin/audit | Database-level protection not possible in SQLite (noted) |
| Social media | **Not implemented** | — | Social Media Centre with official OAuth APIs; blocked on the owner's developer apps |

## Open test issues

- **Resolved: staff two-step sign-in timeout (18 Dec).** Cause, reproduced: the site accepts each authenticator step (30 s) once, which is correct replay protection, and the test helper did a full sign-in every time. After the second sign-in of the same account, each one waited about 30 s for a new step (measured 20 sign-ins: 3 s, 1 s, then 17 s and about 30 s each), which pushed the cms-phase0 test past 60 s. No server request took over 2 s. Fix in tests/e2e/staff.ts only: reuse the account's session while the server still accepts it (the server re-checks active, role and session version on every request). Checked: repeat sign-ins take 0.2 s; a session ended on the server falls back to a full two-step sign-in; a suspended account's saved session is refused. The server rule and the test timeouts are unchanged. Affected test alone: cms-phase0 8/8. **Full suite with the fix: 316 passed, 0 failed, 0 not run (16.1 min, 18 Dec)**; before the fix: 310 passed, 1 failed, 5 not run.

## Waiting on the owner or outside providers

| Item | Needed from |
|---|---|
| Resend DNS records for parmsukh.com, and RESEND_WEBHOOK_SECRET | Owner (DNS and Resend dashboard) |
| WhatsApp Business: token, phone number ID, approved templates | Owner and Meta |
| SMS: Twilio or MSG91 keys, plus DLT templates (India) | Owner and provider |
| Payments: live keys and webhook secrets for each provider; approval to switch on | Owner |
| Health Stories: written legal approval | Owner's lawyer |
| Clinical review of 238 articles and of the recommendation templates | Clinical reviewer (owner) |
| Hindi and Punjabi native review | Native speakers |
| Blog categories, editorial policy, marketing template wording, campaign approvals | Owner |
| Approval of the new role scopes (Customer Support, Marketing Team) | Owner |
| Production release of P2/P3 | Owner's explicit approval |
| Penetration test, uptime monitoring service | Owner's choice of provider |

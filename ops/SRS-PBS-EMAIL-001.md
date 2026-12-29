# PBS-SRS-EMAIL-001 — Dynamic Email & Message Template Management

| | |
|---|---|
| Version | 1.1 (29 Dec 2026): v1.0 owner SRS, plus the Email Health Monitoring & Alert addendum |
| Priority | High |
| Scope | Super Admin, staff, patients, enquiries, appointments, system notifications |
| Release group | A (health monitoring, location-neutral branding) and B (template manager), see PBS-SRS-RELEASE-001 |
| Status | §A Branding: **Complete local**. §H Health: **Complete local** (with the reason refinement). §B–§G: **Not started** (this gap map comes first) |

The owner's text is the requirement. This document records how it fits the code that already exists, so nothing is built twice. The prohibitions in force still apply: no second email provider, no second queue, no second template store, no NestJS, PostgreSQL or second database.

## 1. What already exists (reconciliation)

The platform has five separate sources of outgoing wording. The SRS asks for one central manager. The plan is to put one manager in front of the stores that exist, without adding a sixth store.

| Existing piece | Where | What it holds | Versions / approval | Keep or change |
|---|---|---|---|---|
| Shared email layout | `src/lib/email-templates.ts` `layout()` | Header (PARMSUKH and brand line), body, footer; HTML and text | — | Keep. It becomes the single branding frame (§3). |
| Service emails (codes, welcome, invitations, security, newsletter) | `src/lib/service-emails.ts`, Admin → Service emails | `emails.*` wording in en/hi/pa | Yes: draft → second person approves (translations workflow, `TranslationEntry`/`TranslationHistory`); security wording needs a second administrator | Keep. Security and sign-in emails stay locked to this stricter workflow. |
| Notification wording (enquiry, booking, order emails) | `messages.email.*` in the locale files, sent through `notify()` | en/hi/pa | Editable through Languages & translations (same approval) | Move enquiry and booking acknowledgements into the template manager (§2). |
| Message templates | `MessageTemplate` + `MessageTemplateVersion`, Admin → Marketing → Templates | key, channel, purpose (TRANSACTIONAL / MARKETING), locale, subject, body, preview text, plain text, status DRAFT/APPROVED/ARCHIVED, version history | Yes | **The store for the new manager.** Extend it; don't create another table. |
| Enquiry reply templates (L2) | `EnquiryTemplate`, Admin → Enquiries → Templates | Staff reply snippets (name, body, active) | Audit only | Keep as staff snippets. Moving them into `MessageTemplate` (purpose STAFF_REPLY) is optional, see D-E5. |
| Per-event switches | `NotificationRule` (category → on/off, channels, priority), Admin → Notifications → Rules | — | Audit | Keep. It is the "enable or disable each notification" control (§5). Locked categories stay on. |
| Delivery log, retries, health | `EmailDelivery`, `Notification` (attempts, nextAttemptAt), Admin → Email delivery, Notifications → History, `/api/health` `mail` | — | — | Keep. Covers §7 "Email logs" and "Retry management". |

## 2. Enquiry-based template selection (§1–§2 of the owner SRS)

**Categories.** Enquiries already carry a `topic` from four forms: Ask, Knowledge, Lifestyle, Contact (35 topics in `src/lib/enquiries.ts`). The owner's 12 categories map onto them:

| Owner category | Existing topics |
|---|---|
| General enquiry | `OTHER`, `CONTACT_OTHER`, `LIFESTYLE_GENERAL`, `LIFESTYLE_OTHER`, `OTHER_QUESTION` |
| Appointment | `BOOKING`, `CALL_BACK`, `APPOINTMENTS`, `APPOINTMENT_HELP`, `CONTACT_APPOINTMENT`, `CONTACT_PHYSIO` |
| Homoeopathy | `HOMOEOPATHY_INFO`, `POTENCY` |
| Ayurveda | `AYURVEDA`, `HERBAL`, `CONTACT_TRADITIONAL` (shared with Homoeopathy: see D-E1) |
| Patient support | `ACCOUNT`, `CONTACT_ACCOUNT`, `WEBSITE_HELP`, `TECHNICAL_SUPPORT` |
| Existing patient | — (no topic today, see D-E2) |
| Treatment information | `INGREDIENTS`, `MEDICINE_SAFETY`, `SIDE_EFFECTS`, `PRODUCT_INFO`, `WELLNESS`, `NUTRITION_EDUCATION` |
| Follow-up | — (no topic today, see D-E2) |
| Practitioner enquiry | `PRACTITIONER`, `PRACTITIONER_ENQUIRY`, `CONTACT_PRACTITIONER` |
| Partnership | `CONTACT_BUSINESS` |
| Complaint | `FEEDBACK`, `CONTENT_CORRECTION` |
| Other | fallback for anything unmapped, including `ORDER` and `CONTACT_ORDERS` unless D-E3 says otherwise |

**Design.**
- A new table `EmailCategory` (code, name, active, sort, default template key) and a mapping `EmailCategoryTopic` (topic → category). This is additive. Super Admin can add unlimited categories and remap topics without a developer.
- The templates themselves are `MessageTemplate` rows with `purpose = TRANSACTIONAL` and key `enquiry_ack.<category>`, one row per language. This reuses the existing versions, approval and archive.
- Selection when an enquiry arrives:
  1. Topic → category.
  2. The category's APPROVED template in the enquiry's language.
  3. Otherwise the same template in the fallback language (configurable, default English).
  4. Otherwise `enquiry_ack.default`.
  5. Otherwise the built-in wording (`messages.email.enquiry`, today's text).

  An acknowledgement therefore always goes out, even if every template is archived.
- Sending stays `notify()` → `sendEmail()` → Resend, so delivery tracking, retries, duplicate prevention (idempotency keys) and the health check apply unchanged.
- The enquiry records which template key and version it was acknowledged with (an additive column on `EnquiryMessage` or the audit entry), so the history shows exactly what the person received.

**Forms vs categories.** A new category only receives emails once a form topic maps to it. Adding a new *form* topic (a new dropdown choice for the public) is a content change to the form and stays a separate approval (D-E2).

## 3. Global branding (owner §6) — Complete local

- Header on every email: **PARMSUKH**, then **Homoeopathy & Ayurveda**. There is no location.
- Footer on every email, HTML and text: `PARMSUKH · Homoeopathy & Ayurveda · www.parmsukh.com`, then do not reply, use the Contact Us page, and the emergency line.
- Bathinda was in exactly one place, the shared brand line (`emails.brandLine`, en/hi/pa). Production has no stored copies: checked read-only on 29 Dec, with 0 hits in `TranslationEntry`, `MessageTemplate` (7 rows), `MessageTemplateVersion` and `EnquiryTemplate`.
- The enquiry acknowledgement is the owner's text (29 Dec) in en/hi/pa (hi/pa machine drafts). It keeps the variables `{name}` and `{ref}`.
- Enquiry status and reply emails no longer say "reply to this email". The sender is a no-reply address and inbound email is not authorised, so they point to the Contact Us page and the reference instead.
- Guard: `tests/unit/email-branding.test.mts` renders every service email and the acknowledgement in all three languages. It fails on Bathinda (all three spellings), Bhatti, Punjab or a Punjab PIN code. It was checked to fail when the old brand line is put back.
- Outside email, also location-neutral now: the practitioner search hint ("e.g. your city or postcode").
- **Not changed, owner decision D-E4:** `CLINIC.address` is still printed on the admin's printable order or invoice page (`/admin/orders/[id]`). An invoice may need a registered address for GST. It is not an email.
- Later (§B): the brand line, website and support email move from locale text to one branding setting (Super Admin → Manage Email → Branding), read by `layout()`. The template manager will refuse a template containing a street address or PIN code pattern (warning, overridable only by Super Admin).

## 4. Template manager (owner §3, §7) — Not started

Super Admin → Manage Email → Message Templates is one page over the stores in §1:
- **Lists:** templates by category, event, language and status, with search, filters and pagination.
- **Actions:** create, edit, duplicate, activate or deactivate (APPROVED / ARCHIVED), set the default for a category, and restore an earlier version as a new draft.
- **Approval:** the person who edits is not the person who publishes, as in Marketing templates today. Every change is audited.
- **Fields:** the owner's list, mapped as follows.
  - Already exist: name, unique code (`key`), subject, body, plain text, preview text, language, status.
  - New: heading, category, sender name, reply-to, default flag (additive columns).
  - Header and footer stay central (§3), not per template.
  - Sender email: only addresses on the verified Resend domain, chosen from a list, never free text (D-E6).
  - Attachments: not in this release (D-E7).
- **Variables:** an allow-list per template type, each listed with its source.
  - Enquiry: `customer_name`, `reference_number`, `customer_email`, `enquiry_type`, `enquiry_date`, `website_url`, `support_email`.
  - Booking: also `appointment_date` and `practitioner_name`.
  - The editor refuses unknown variables. Sending refuses when a mandatory value is empty. The email is then not sent, a FAILED record says which variable is missing, and the health check does not count it as a provider failure.
  - Values are HTML-escaped. Template bodies are plain text with blank-line paragraphs (as `notification()` renders them now), so no HTML or script can be injected. There are no raw-HTML templates.
- **Preview and simulator** (the owner's recommendation): choose category, language and a fictional sample person (always marked TEST), then see the exact subject, HTML and text at desktop and mobile width, with the selection path shown (topic → category → template v3 → fallback used? yes/no).
- **Test email:** only to the signed-in administrator's own address or a configured allow-list. Rate-limited and audited. The test subject is prefixed with [TEST].
- **Permissions:** viewing needs `notifications:manage`; editing needs `notifications:manage` and is checked on the server; approving needs a different person with the same permission; security and sign-in emails need `translations:edit` with a second administrator (unchanged). Keys and secrets are never shown.

## 5. Automatic triggers (owner §5)

| Event | Today | Plan |
|---|---|---|
| New enquiry | `messages.email.enquiry` (one text) | Category template (§2) |
| Enquiry assigned | In-app notice to the assignee (L2) | Optional staff email, switch in Rules |
| Staff replies | `messages.email.enquiryReply` wrapper | Wrapper becomes template `enquiry_reply` |
| Status changed | `messages.email.enquiryUpdate`, category GENERAL | Template `enquiry_status`, switch in Rules |
| Appointment requested / approved / rejected / rescheduled | Booking emails in `notify()` | Templates `booking.*`; the location rules of L1 stay (the address only after acceptance) |
| Registered / verification / password reset | Service emails | Unchanged: locked, stricter approval |

Essential security and transactional emails cannot be switched off. This uses the existing locked categories in `NotificationRule`.

## H. Email Health Monitoring & Alert System (v1.1 addendum) — Complete local

| Requirement | Implementation |
|---|---|
| `mail` in `/api/health`: ok, failing, not_configured, unknown | `src/app/api/health/route.ts` and `src/lib/email-health.ts`. Answers within 4 s, otherwise `unknown`. The HTTP status is unchanged, so an email problem never makes the site "down" or causes a restart. |
| Detect invalid key, 401, 403, three failures in a row, missing setup | Rules in `src/lib/email-health-rules.ts`, unit-tested. The key check is `GET /domains` (sends nothing), at most once every 10 minutes per server process. |
| Internal reason, public answer privacy-safe | Done (owner refinement, 29 Dec): `auth` (401 or key check), `sender` (403, e.g. domain not verified), `provider_outage` (3 in a row unreachable, 429 or 5xx), `repeated_failures` (3 in a row, other causes), `not_configured`. The banner names the likely cause and the fix only for staff with `notifications:manage`; `/api/health` keeps the one word; no provider error text is shown anywhere. |
| Red banner on all staff pages, en/hi/pa, clears itself | `src/app/admin/layout.tsx`. Never delays the page by more than 1.5 s. The existing failed-email count stays. |
| Server monitor alert | `ops/monitor/parmsukh-monitor.sh` check 1b (failing, not_configured). |
| Independent alert | UptimeRobot keyword monitor `"mail":"ok"`, set up by the owner, sent to a personal address outside parmsukh.com (`ops/monitor/MONITORING.md`). |
| Recovery | Notifications → History: failed rows, attempts, status, Retry now (claimed first, so never sent twice). Sign-in codes are never resent; the person asks for a new code. Changing `.env` needs the service recreated: `docker compose -f docker-compose.vps.yml up -d --no-deps --no-build --force-recreate parmsukh`. |

Tests: `tests/unit/email-health.test.mts` (6), `tests/e2e/email-health.spec.ts` (2), `tests/e2e/monitoring.spec.ts` (updated for the new field; the no-secrets check is unchanged).

## Owner decisions needed

| # | Question | Recommendation |
|---|---|---|
| D-E1 | Homoeopathy and Ayurveda share one Contact Us topic (`CONTACT_TRADITIONAL`). Split it into two topics on the form? | Split, so each gets its own acknowledgement. |
| D-E2 | "Existing patient" and "Follow-up" have no form topic. Add them to the Contact Us form? | Add both to Contact Us. Follow-up asks for the earlier reference (optional). |
| D-E3 | Orders (`ORDER`, `CONTACT_ORDERS`) are not in the owner's list. Own category or "Other"? | Own category "Orders and products". |
| D-E4 | The admin printable invoice still shows the clinic address. Keep it for GST, or remove it? | Keep it on invoices only, if the accountant confirms it is required. |
| D-E5 | Move the L2 reply snippets (`EnquiryTemplate`) into the central manager? | Yes, in Release B, with the data copied and the old table kept read-only for one release. |
| D-E6 | Sender address and reply-to per template? | Sender from a fixed list on the verified domain. Reply-to stays off until inbound email is authorised. |
| D-E7 | Attachments? | Not in Release B. Patient documents stay behind sign-in, never attached. |

## Acceptance (owner §9), with today's state

| Criterion | State |
|---|---|
| No Bathinda or physical location anywhere in emails | Complete local, guard test |
| Email health detects failures, banner, monitor | Complete local; full browser regression running |
| Unlimited templates; edit, duplicate, deactivate; version restore | Not started (Release B) |
| Templates match enquiry categories, fallback works | Not started (Release B) |
| Variables populate, missing mandatory blocks sending | Not started (Release B) |
| en/hi/pa templates, preview desktop and mobile, test email | Not started (Release B) |
| Resend status recorded | Exists (`EmailDelivery`, webhook) |
| L1/L2, authentication and booking keep working | Checked by the full browser suite before each release |

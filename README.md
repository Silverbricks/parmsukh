# PARMSUKH – Natural Cure Centre

**AYURVEDA · HERBAL · NATURAL WELLNESS · HOMOEOPATHY** · *Healing by Nature. Guided by Tradition.*

Live site: **https://www.parmsukh.com**

A natural-healthcare platform (SRS v1.3): Homoeopathy, Ayurveda, herbal and natural-wellness information, practitioner and physiotherapy appointment booking, a natural-products store and a non-prescription equipment store. It does **not** diagnose, prescribe or dose. It is one Next.js 15 app (TypeScript, Prisma, SQLite, Tailwind) in English, Hindi and Punjabi.

## Website addresses

Every public page also exists in Hindi and Punjabi by adding `/hi` or `/pa` in front, for example https://www.parmsukh.com/hi/conditions or https://www.parmsukh.com/pa/book. Those addresses work only while the language is switched on (see [Languages](#languages-english-hindi-punjabi)); otherwise they show the English page.

### Public website (everyone, guests included)

| Page | Address |
|---|---|
| Home | https://www.parmsukh.com/ |
| Health Hub (conditions A–Z, Problem Finder) | https://www.parmsukh.com/conditions |
| A condition page | https://www.parmsukh.com/conditions/{slug} (e.g. `/conditions/poor-sleep`) |
| Health guidance (plain-language helper, emergency screening first) | https://www.parmsukh.com/guidance |
| Knowledge library | https://www.parmsukh.com/library |
| A library entry | https://www.parmsukh.com/library/{slug} |
| Homoeopathy | https://www.parmsukh.com/homoeopathy |
| Homoeopathy Knowledge Centre (search, topics) | https://www.parmsukh.com/knowledge-centre |
| A Knowledge Centre article | https://www.parmsukh.com/knowledge-centre/{slug} (e.g. about-homoeopathy, potencies-explained, when-to-contact-a-doctor) |
| Knowledge Centre FAQs | https://www.parmsukh.com/knowledge-centre/faqs |
| Ask PARMSUKH (Homoeopathy questions) | https://www.parmsukh.com/knowledge-centre/ask-parmsukh |
| Understand your medicine label | https://www.parmsukh.com/knowledge-centre/understand-your-medicine-label |
| Natural Wellness (12 topics, search, evidence labels) | https://www.parmsukh.com/library/natural-wellness (also reached from /library?system=WELLNESS) |
| A Natural Wellness article | https://www.parmsukh.com/library/natural-wellness/{slug} (e.g. healthy-sleep-habits, staying-active-every-day) |
| A Natural Wellness topic | https://www.parmsukh.com/library/natural-wellness/categories/{slug} (e.g. nutrition, sleep-and-rest) |
| Natural Wellness FAQs | https://www.parmsukh.com/library/natural-wellness/faqs |
| Wellness tools (breathing guide, daily checklist) | https://www.parmsukh.com/library/natural-wellness/tools |
| Medical disclaimer | https://www.parmsukh.com/medical-disclaimer |
| Ayurveda | https://www.parmsukh.com/ayurveda |
| Physiotherapy | https://www.parmsukh.com/physiotherapy |
| Find a practitioner | https://www.parmsukh.com/practitioners |
| A practitioner's profile | https://www.parmsukh.com/practitioners/{slug} |
| Book an appointment | https://www.parmsukh.com/book |
| Natural products store | https://www.parmsukh.com/store |
| A product | https://www.parmsukh.com/store/{slug} |
| Equipment store | https://www.parmsukh.com/equipment |
| Cart | https://www.parmsukh.com/cart |
| Checkout | https://www.parmsukh.com/checkout |
| Track an order | https://www.parmsukh.com/track-order |
| Ask PARMSUKH (non-clinical enquiry) | https://www.parmsukh.com/ask |
| Site search | https://www.parmsukh.com/search?q={words} |
| About us | https://www.parmsukh.com/about |
| Contact | https://www.parmsukh.com/contact |
| FAQs | https://www.parmsukh.com/faqs |
| Privacy Centre | https://www.parmsukh.com/privacy-centre |
| Privacy policy | https://www.parmsukh.com/privacy |
| Join as a practitioner | https://www.parmsukh.com/practitioner-signup |
| Sitemap (for search engines) | https://www.parmsukh.com/sitemap.xml |
| Robots file | https://www.parmsukh.com/robots.txt |

### Patient accounts

| Page | Address |
|---|---|
| Sign in | https://www.parmsukh.com/login |
| Create an account | https://www.parmsukh.com/register |
| Confirm email (resend the link) | https://www.parmsukh.com/verify-email |
| Forgotten password | https://www.parmsukh.com/forgot-password |
| Dashboard | https://www.parmsukh.com/dashboard |
| My appointments | https://www.parmsukh.com/dashboard/appointments |
| My orders | https://www.parmsukh.com/dashboard/orders |
| My family | https://www.parmsukh.com/dashboard/family |
| My health guidance | https://www.parmsukh.com/dashboard/guidance |
| My profile (including language) | https://www.parmsukh.com/dashboard/profile |
| Privacy & settings (data download, delete account) | https://www.parmsukh.com/dashboard/privacy |

These open from links in emails and are single-use, expiring after 30 minutes: `/verify-email/{token}`, `/reset-password/{token}` and `/confirm-email-change/{token}`.

### Practitioner portal

Practitioners sign in at https://www.parmsukh.com/staff-login.

| Page | Address |
|---|---|
| Dashboard | https://www.parmsukh.com/practitioner |
| Appointments | https://www.parmsukh.com/practitioner/appointments |
| Availability (hours and leave) | https://www.parmsukh.com/practitioner/availability |
| Clinic locations | https://www.parmsukh.com/practitioner/locations |
| Profile and verification documents | https://www.parmsukh.com/practitioner/profile |

### Admin panel (staff)

Staff sign in at **https://www.parmsukh.com/staff-login**. Each staff role sees only the sections it has permission for (`src/lib/rbac.ts`).

| Section | Address | Who |
|---|---|---|
| Dashboard | https://www.parmsukh.com/admin | All staff |
| Appointments | https://www.parmsukh.com/admin/appointments | Super Admin, Clinic Admin, Receptionist |
| Enquiries (Ask PARMSUKH) | https://www.parmsukh.com/admin/enquiries | Super Admin, Clinic Admin, Receptionist |
| Patient registry | https://www.parmsukh.com/admin/patients | Super Admin, Clinic Admin, Receptionist |
| Practitioners (approve, verify, add) | https://www.parmsukh.com/admin/practitioners | Super Admin, Clinic Admin |
| Staff & permissions | https://www.parmsukh.com/admin/staff | Super Admin, Clinic Admin |
| Review queue (products and content) | https://www.parmsukh.com/admin/approvals | Content Reviewer, Super Admin, Clinic Admin |
| Knowledge Centre and Natural Wellness (articles, FAQs, categories, review; switch system at the top) | https://www.parmsukh.com/admin/knowledge (Wellness: ?system=WELLNESS) | Content Reviewer, Super Admin, Clinic Admin |
| Knowledge library | https://www.parmsukh.com/admin/library | Content Reviewer, Super Admin, Clinic Admin |
| Health conditions | https://www.parmsukh.com/admin/conditions | Content Reviewer, Super Admin, Clinic Admin |
| Products & equipment | https://www.parmsukh.com/admin/products | Store Manager, Super Admin, Clinic Admin |
| Inventory & expiry | https://www.parmsukh.com/admin/inventory | Store Manager, Super Admin, Clinic Admin |
| Coupons | https://www.parmsukh.com/admin/coupons | Store Manager, Super Admin, Clinic Admin |
| Orders & payments | https://www.parmsukh.com/admin/orders | Order Manager, Super Admin, Clinic Admin |
| Reports & analytics | https://www.parmsukh.com/admin/reports | Super Admin, Clinic Admin |
| Audit logs | https://www.parmsukh.com/admin/audit | Super Admin only |
| Countries (features per country, emergency numbers) | https://www.parmsukh.com/admin/countries | Super Admin only |
| Languages & translations (interface text) | https://www.parmsukh.com/admin/translations | Content Reviewer, Super Admin, Clinic Admin; switching a language on or off is Super Admin only |
| Content translations (conditions, library, products, categories) | https://www.parmsukh.com/admin/translations/content | Content Reviewer, Super Admin, Clinic Admin |
| Clinic settings (including the email check) | https://www.parmsukh.com/admin/settings | Super Admin, Clinic Admin |

### Download addresses (signed-in users only)

| What | Address | Who |
|---|---|---|
| My data (JSON) | `/api/me/export` | The signed-in patient |
| Interface translations (JSON) | `/api/admin/translations/export?locale=hi` (or `pa`) | Translation staff |
| Content translations (JSON) | `/api/admin/translations/content/export?entity=condition&locale=hi` (`entity`: `condition`, `library`, `product`, `category`, `article`, `faq` or `kcategory`) | Translation staff |
| Uploaded documents | `/api/documents/{id}`, `/api/practitioner-documents/{id}` | Only the people allowed to see them |
| Enquiry export (CSV) and label photos | `/api/admin/enquiries/export`, `/api/admin/enquiries/{id}/label` | Staff who handle enquiries |

## Run locally

```bash
npm install
npx prisma db push      # creates the SQLite database
npm run db:seed         # demo data
npm run dev             # http://localhost:3000
```

`npm run db:reset` wipes the local database and re-seeds it. The same addresses as above work on `http://localhost:3000`.

### Demo accounts (local only)

The demo seed creates these accounts. **Production has none of them:** it creates only the Super Admin set by `SEED_SUPERADMIN_EMAIL` / `SEED_SUPERADMIN_PASSWORD`.

All demo accounts use the password `Parmsukh@123`.

| Email | Role | Sign in at |
|---|---|---|
| superadmin@parmsukh.com | Super Admin | `/staff-login` |
| admin@parmsukh.com | Clinic Admin | `/staff-login` |
| reviewer@parmsukh.com | Clinical / Content Reviewer | `/staff-login` |
| reception@parmsukh.com | Receptionist | `/staff-login` |
| store@parmsukh.com | Store Manager | `/staff-login` |
| orders@parmsukh.com | Order Manager | `/staff-login` |
| dr.darshan@parmsukh.com | Practitioner | `/staff-login` |
| physio@parmsukh.com | Practitioner (physiotherapy) | `/staff-login` |
| aman.singh@example.com | Patient | `/login` |

With `DEV_SHOW_OTP=true`, verification links and guest codes are shown on screen, so no email service is needed in development.

## Tests

```bash
npm test            # unit tests (fake Resend API)
npm run typecheck
npm run test:e2e    # builds the site, then runs the browser tests in Microsoft Edge
```

Both use throwaway databases and a local fake Resend API, so no real email is sent and no real data is touched. Stop `npm run dev` before running `test:e2e`, because both use the `.next` folder.

## Languages (English, Hindi, Punjabi)

- **Translation files:** interface text lives in `src/locales/{en,hi,pa}/<section>.json`, one file per section, registered in `src/i18n/messages.ts`. Any text missing in Hindi or Punjabi falls back to English. A unit test checks that every key exists in all three languages, with the same placeholders and the right script.
- **Choosing a language:** visitors use the selector in the header, the footer or the mobile menu. The choice is saved in a cookie and, for signed-in users, on their account.
  - Signing in never switches anyone back to English: this device's choice is kept and saved to the account.
  - On a device with no choice yet, the account's saved language is used.
- **Switched off by default:** Hindi and Punjabi start **off** in production. A Super Admin switches each one on in **Admin › Languages & translations** after a fluent speaker has checked the wording, starting with the **Safety** filter.
- **Every edit is reviewed:** changes to interface text and to database content are drafts until a **different person** approves them. Every change is kept in the translation history and the audit log.
- **Database content** (conditions, library entries, products and categories) is translated in **Admin › Languages & translations › Content**:
  - A translation can be published only when every section has a translation and the emergency number 112 is kept.
  - It is shown only while the English it was approved against is unchanged. After the English is edited, visitors see the English with a note until the translation is updated and approved again.
- **Fonts:** Lora for headings and Inter for body text. Hindi uses Noto Sans Devanagari and Punjabi uses Noto Sans Gurmukhi.

## Deploying (production server)

The live site runs with Docker Compose on the VPS, behind the server's shared nginx, which also serves other sites. **Never stop nginx.** The compose file on the server (`docker-compose.vps.yml`) and the `.env` file are not in this repository.

To update the site, on the server:

```bash
cd /opt/parmsukh && git pull && docker compose -f docker-compose.vps.yml up -d --build
```

- At start-up the container runs `prisma db push`, which adds new tables and columns. Back up the data volume before any update that changes `prisma/schema.prisma`.
- Database and uploads live in the `parmsukh_parmsukh-data` Docker volume (`/data/parmsukh.db` and `/data/storage`). Set up regular backups of it.
- Production seeds no demo accounts and never shows verification codes on screen.

### Environment variables

Copy `.env.example` and fill it in **on the server only**. Never commit real values.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | SQLite file, e.g. `file:/data/parmsukh.db` in production. |
| `STORAGE_DIR` | Where uploads are stored (outside the web root), e.g. `/data/storage`. |
| `AUTH_SECRET` | Signs session cookies. A long random value. |
| `DEV_SHOW_OTP` | `true` only in local development (shows codes on screen). Leave empty in production. |
| `REMINDER_INTERVAL_MINUTES` | How often appointment reminders are checked. |
| `APP_URL` | `https://www.parmsukh.com` – used to build links in emails. |
| `RESEND_API_KEY` | Resend key with sending access only. Secret. |
| `RESEND_FROM_EMAIL` | `Parmsukh <noreply@parmsukh.com>` (the domain must be verified in Resend). |
| `RESEND_WEBHOOK_SECRET` | Optional. Signing secret of a Resend webhook pointing at `https://www.parmsukh.com/api/webhooks/resend` (events: sent, delivered, delivery delayed, bounced, complained, failed). Adds delivered/bounced results to Admin > Email delivery. Secret. |
| `SEED_SUPERADMIN_EMAIL`, `SEED_SUPERADMIN_PASSWORD` | Create the first Super Admin. Remove the password after the first sign-in. |
| `SMS_PROVIDER` | Optional. `twilio` or `msg91`; empty uses whichever is set up (Twilio first). |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` or `TWILIO_MESSAGING_SERVICE_SID` | Twilio SMS. The auth token is a secret. |
| `MSG91_AUTHKEY`, `MSG91_TEMPLATE_*` | MSG91 SMS: one DLT-approved Flow template per message type, including `MSG91_TEMPLATE_OTP` (variable `##otp##`). The key is a secret. |

## Email (Resend)

- **What is sent:** every email goes through the [Resend](https://resend.com) API: account confirmation, password reset, email-change confirmation, security notices, guest codes, booking and order messages, recall notices, practitioner decisions and Ask PARMSUKH acknowledgements.
- **Language:** emails go out in the recipient's language when it is known.
- **Content:** emails never contain medical information.
- **Checks:** at start-up the server checks the email settings. **Admin › Clinic settings › Email delivery** sends a real test email.
- **Retries:** temporary failures are retried up to 3 times. An idempotency key stops a retry from sending the same email twice.
- **Logging:** API keys, tokens and passwords are never logged.

## SMS (Twilio or MSG91)

Text messages carry the mobile confirmation code (Account › Profile) and booking and order updates. Both providers are
built in; choose one with `SMS_PROVIDER` (owner decision pending, 16 Dec 2026). Nothing is sent until one is set up,
and Admin › Email delivery › Text messages shows which provider is in use, settings problems and every attempt (masked
number, outcome, provider id; never the text or a code).

India requires the sender ID and every message text to be registered on the DLT portal first, whichever provider is
used. The texts to register are in `src/lib/sms.ts` (`SMS_TEMPLATES`). With MSG91, create one Flow template per type and
set `MSG91_TEMPLATE_OTP`, `MSG91_TEMPLATE_BOOKING_CONFIRMED`, `MSG91_TEMPLATE_BOOKING_CANCELLED`,
`MSG91_TEMPLATE_ORDER_PLACED`, `MSG91_TEMPLATE_ORDER_STATUS` and `MSG91_TEMPLATE_REPORT_AVAILABLE`.

## Before relying on it in production

- **Payments:** no payment gateway is connected yet. Razorpay or Cashfree is recommended for India. Keys go in the server's `.env` only.
- **Translations:** Hindi and Punjabi need review by fluent speakers before they are switched on.
- **Health content:** the sample condition and library content must be replaced with reviewed content.
- **Legal review:** the privacy policy needs review under the DPDP Act 2023, AYUSH and drug-advertising rules. There is no Terms & Conditions page yet.
- **Sign-in security:** two-factor sign-in for staff is not implemented.

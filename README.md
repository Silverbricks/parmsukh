# PARMSUKH – Patient, Doctor & E-Commerce Platform (SRS v3.0)

PARMSUKH Ayurveda & Homoeopathy Centre · *Traditional Wisdom. Holistic Wellbeing.*

One Next.js 15 app (TypeScript, Prisma, Tailwind) with four portals on a shared backend:

| Portal | Route | Who |
|---|---|---|
| Public website & store | `/`, `/store`, `/book-consultation`, `/track-order` | Everyone, guests included |
| Patient portal | `/login`, `/register`, `/dashboard/*` | Registered patients (email code) |
| Doctor Panel | `/doctor/*` (or `doctor.<domain>`) | Practitioners |
| Doctor Admin | `/admin/*` (or `admin.<domain>`) | Super Admin, Doctor Admin, Receptionist, Store Manager, Order Manager |

## Run locally

```bash
npm install
npx prisma db push      # creates prisma/dev.db (SQLite)
npm run db:seed         # demo data
npm run dev             # http://localhost:3000
```

`npm run db:reset` wipes the database and re-seeds it.

### Demo accounts (password `Parmsukh@123`, login at `/staff-login`)

| Email | Role |
|---|---|
| dr.darshan@parmsukh.com | Doctor (Dr Darshan Bhogal) |
| admin@parmsukh.com | Doctor Admin |
| superadmin@parmsukh.com | Super Admin |
| reception@parmsukh.com | Receptionist |
| store@parmsukh.com | Pharmacy / Store Manager |
| orders@parmsukh.com | Order Manager |

Demo patient: **aman.singh@example.com** at `/login` (same demo password). With `DEV_SHOW_OTP=true` verification links and guest codes are shown on screen, so no email service is needed in development.

## Tests

```bash
npm test            # library tests: links, Resend delivery/retries, guest codes, record matching (fake Resend API)
npm run test:e2e    # browser tests on the production build (needs Microsoft Edge); runs next build first
```

Both use throwaway databases and a local fake Resend API – no real email is sent and dev/production data is never touched.

## What's implemented

- **Roles & security:** RBAC per role (`src/lib/rbac.ts`). The Doctor Admin has no clinical access. A doctor can open a patient's clinical record only if they have an appointment or consultation with that patient. Sensitive categories need explicit consent. Every login, clinical-record view, change and order is audit-logged. Sessions are httpOnly JWT cookies with role-based timeouts, re-checked against the database on every request (deactivated accounts, unverified patients and signed-out-everywhere sessions are refused), and verification codes and links are rate-limited. Uploads are type-checked by file content and stored outside the web root, with authorised download only.
- **Patient accounts:** email + password. The email must be confirmed through a single-use link (30 minutes) before login; resend is rate limited and answers never reveal whether an email is registered. Forgot password, change password and change email (link to the new address, notice to the old one) all use single-use 30-minute links; only SHA-256 hashes of link tokens are stored. Links open a page with a Confirm button so email scanners cannot use them up. A password reset signs out every device; failed logins are throttled.
- **Guest flows:** booking and checkout with an email verified by one-time code, and order tracking by order number plus a code sent to the order's email. When a guest registers with the same email, their earlier bookings and orders link to the account, with no duplicate patient records.
- **Booking:** real-time slots from doctor hours, leave and clinic holidays. Double-booking is blocked by a database unique key. Includes coupons, a test payment option, cancel and reschedule, and a video-link field.
- **Patient portal:** dashboard, profile and addresses, case history (medical history, category questionnaires, timeline), consultations, approved summaries (printable), prescriptions, report uploads, follow-up progress, orders and payments, consent management, data export and correction requests.
- **Doctor Panel:** dashboard, appointments (day/week/month), patient directory and registration, a full patient record, and a 7-step consultation workspace. The workspace covers SOAP notes, the dedicated Homoeopathy and Ayurveda case records, safety screening and referral, private notes, prescriptions (clinical prescriptions kept separate from wellness recommendations) and practitioner approval, follow-up and progress status, and a branded printable report.
- **Safety engine** (`src/lib/safety.ts`): red-flag questionnaire answers and free-text keywords trigger emergency, urgent or prompt referral advice (112, Tele-MANAS 14416). A consultation can't be completed until safety screening is done and any referral is documented.
- **Store & inventory:** categories, search, product detail with batch and expiry, cart, server-side pricing (GST-inclusive, coupons, shipping). Stock is allocated first-expiry-first-out, and expired batches are excluded from sale automatically. Prescription-only and restricted products need a logged-in patient with a valid approved prescription. Cancelling an order restocks it.
- **Admin:** dashboard KPIs, doctor management (profile, fees, modes, hours, leave, verification), staff and permissions, patient registry (demographics only), reception bookings, products, batches and stock adjustments, coupons, orders (status, tracking, refunds, printable invoice), reports and analytics, audit log (Super Admin only), and clinic settings.

## Not yet connected / before go-live

- **Payment gateway** (Razorpay/PayU): currently a test option. **SMS/WhatsApp:** messages queue in the `Notification` table (email is sent through Resend). **Video consultations:** the doctor pastes a meeting link.
- **2FA for doctors and admins** is required by SRS §12 and is **not yet implemented**. Patients log in with email + password (no 2FA).
- PDFs come from the browser's print-to-PDF on branded print layouts; there's no server-side PDF generation.
- Production setup: switch the Prisma provider to `postgresql`, set a strong `AUTH_SECRET`, set `DEV_SHOW_OTP=false`, put encrypted storage behind `STORAGE_DIR` (or a private bucket), and configure HTTPS and backups.
- Legal and compliance review (DPDP Act 2023, AYUSH and drug advertising rules, pharmacy licensing). The privacy policy is a draft. Verify the clinic's PIN code and the doctor's registration before they appear on official documents.

## Deploying (Coolify)

The production server runs Coolify. In Coolify go to **+ New → Private Repository → `parmsukh`**, then:

1. **Build Pack:** Docker Compose, with compose file `/docker-compose.prod.yml`.
2. **Domain:** on the `parmsukh` service, set e.g. `https://www.parmsukh.com,https://parmsukh.com`.
3. **Environment variables:** add `SEED_SUPERADMIN_EMAIL` and `SEED_SUPERADMIN_PASSWORD` (14+ characters), `APP_URL` (e.g. `https://parmsukh.com`), `RESEND_API_KEY` (mark it as a secret) and `RESEND_FROM_EMAIL` (`Parmsukh <noreply@parmsukh.com>`). Coolify generates `AUTH_SECRET` automatically.
4. **Deploy,** then sign in at `/staff-login`. After that, delete `SEED_SUPERADMIN_PASSWORD` from Coolify.
5. **Check email:** the start-up log prints `[config] Email configuration OK` or lists what is missing. In **Admin › Clinic settings › Email delivery**, click *Check connection & send test email* – a delivered test email confirms the key and that `parmsukh.com` is verified in Resend.

What runs in production:

- **Data:** the database (SQLite) and uploaded reports live in the `parmsukh-data` volume. Back it up through Coolify or the Hostinger VPS backups.
- **Production mode:** it seeds no demo accounts and never shows verification codes on screen.
- **Patient login** needs email (Resend) – without it patients cannot register, confirm their email or reset passwords.
- **Existing patient accounts** (from before email verification) have no password: they use *Forgot password* to set one, which also confirms their email. Patients with no email on file get access through **Admin › Patients › Patient account access** (staff check identity, the patient receives a set-password link).

## Email (Resend)

All email goes through the [Resend](https://resend.com) API: registration confirmation, resend, password reset, email-change confirmation, security notices, welcome email, guest codes and booking/order confirmations.

| Variable | Value |
|---|---|
| `RESEND_API_KEY` | A Resend API key with **sending access only**. Store it as a secret in Coolify; never commit it. |
| `RESEND_FROM_EMAIL` | `Parmsukh <noreply@parmsukh.com>` – the domain must be verified in Resend (SPF/DKIM DNS records). |
| `APP_URL` | `https://parmsukh.com` – used to build links in emails. |

- **Validation:** at start-up the server checks these values and asks Resend whether the key is accepted (without sending anything); problems are logged as `[config] Email is NOT ready…`. The admin email check sends a real test email.
- **Reliability:** rate limits (429), server errors and network failures are retried up to 3 times with backoff. Every email carries an idempotency key, so a retry can never deliver it twice. Permanent errors (invalid key, unverified domain) are not retried.
- **Logs and outbox:** each email logs its status and Resend message id with a masked address. The `Notification` outbox stores status and `providerMessageId`, never links or tokens. API keys, tokens and passwords are never logged.
- **Failures:** if the confirmation email cannot be sent, registration is rolled back (no unconfirmed account is left behind); an undelivered link is revoked. A failed booking/order email never blocks the booking or order.
- **Content:** emails contain no medical information.

If a guest's mobile number matches an existing patient whose email is different, nothing is merged automatically: registration asks them to contact the clinic, and the doctor sees a warning with an "I have confirmed it is the same person" button (recorded in the audit log).

## SMS (MSG91, optional)

Booking and order updates can also be sent as text messages. India requires DLT-registered templates: create one per message in MSG91 and set `MSG91_AUTHKEY` plus the template IDs you have:

| Variable | Template text example (variables as `##name##`) |
|---|---|
| `MSG91_TEMPLATE_BOOKING_CONFIRMED` | `PARMSUKH: consultation ##ref## confirmed for ##date## at ##time##.` |
| `MSG91_TEMPLATE_BOOKING_CANCELLED` | `PARMSUKH: booking ##ref## has been cancelled. Please call us to rebook.` |
| `MSG91_TEMPLATE_ORDER_PLACED` | `PARMSUKH: order ##number## confirmed. Track at parmsukh.com/track-order` |
| `MSG91_TEMPLATE_ORDER_STATUS` | `PARMSUKH: order ##number## is ##status##.` |
| `MSG91_TEMPLATE_REPORT_AVAILABLE` | `PARMSUKH: your consultation summary is now available in your patient dashboard.` |

A text whose template is not set stays `QUEUED` in the outbox.

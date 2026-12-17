# PARMSUKH – payments and AI

Status, 17 Dec 2026: **online payments for store orders are built** (Commercial Launch SRS, Release 2) and tested against
local Razorpay/Stripe stand-ins with TEST keys. **No real provider account is connected and no live payment is possible**:
production has no payment keys, and live keys work only with `PAYMENTS_LIVE=on`. AI features remain design only (§2).
Online payment for appointments is not built yet (appointments stay pay-at-clinic).

## 1. Payments (Razorpay, Stripe, PayPal, bank transfer, PayID; chosen per country)

**Release 3 (17 Dec 2026):** each country switches on any of RAZORPAY, STRIPE, PAYPAL, BANK_TRANSFER, PAYID
(`Country.paymentMethods`, Admin › Countries; the older `paymentProvider` is still read when the list is empty). A method is
offered at checkout only when it is on for the country **and** ready here (`src/lib/payments/methods.ts`): gateway settings
present and allowed in their mode, bank/PayID details entered, and for PayID an AUD-priced store (the store prices in INR,
so PayID stays unavailable until the owner decides on Australian pricing).

- **PayPal** (Orders v2, `intent CAPTURE`): the customer approves on PayPal's page; back on `/checkout/return?provider=paypal`
  the server fetches the PayPal order, checks `custom_id` = our order id and the amount/currency, **captures it on the server**,
  and marks paid only when the capture is COMPLETED. Webhooks are verified by PayPal (`verify-webhook-signature` with
  `PAYPAL_WEBHOOK_ID`) before anything is read. Refunds go through `/v2/payments/captures/{id}/refund`.
- **Bank transfer / PayID:** the order is placed PENDING with its stock held for 1–14 days (Admin › Online payments, default 3);
  the customer sees the details with the order number as the required reference, gets them by email with a signed link
  (`/checkout/pay?order=…&t=…`, also on Account › Orders) and may upload a receipt (PDF/JPG/PNG/WEBP, 10 MB, encrypted at
  rest, viewable by orders staff only, audited). **A receipt never marks anything paid.** Staff mark the order paid only from
  Admin › Orders after finding the money on the bank statement, entering the exact amount, the bank's transaction reference and
  the date (audited `MANUAL_PAYMENT_VERIFIED`). Orders with a receipt are not auto-cancelled at the end of the hold.
  Refunds are paid back by bank transfer outside the site and recorded with their reference.
- **Bank and PayID details** can be changed by a **Super Admin only**; each change is audited (fingerprints, not values) and
  raises a security alert. An optional store-alerts email receives new orders, payments, receipts to check and refunds.
- **One email per payment:** a receipt that also confirms the order (the order-placed text goes by SMS).

### How it works

- **Code:** `src/lib/payments/providers.ts` (REST calls, signatures, no SDK), `src/lib/payments/service.ts` (rules),
  `/api/payments/webhook/razorpay|stripe`, checkout (`src/app/(public)/checkout`), Admin › Online payments, Admin › Orders.
- **Provider per country** from `Country.paymentProvider` (Admin › Countries). Empty = cash on delivery only.
- **Amounts come from the database** order total; providers get paise. The browser never sends an amount.
- **Paid only after server-side confirmation:** Razorpay — checkout signature checked, then the payment fetched from Razorpay
  (order id, amount, currency must match; an authorised payment is captured); Stripe — the Checkout Session fetched from Stripe.
  Signed webhooks do the same. A browser redirect or reply alone never marks an order paid.
- **Duplicates:** each webhook delivery is stored once (`PaymentEvent`, unique provider + event id); marking paid is a single
  conditional update, so one customer notification. A delivery that fails is forgotten so the provider's retry is processed.
- **Stock:** taken when the order is placed, held 30 minutes (`Order.paymentDueAt`). Every 5 minutes unpaid orders past the hold
  are checked with the provider once more, then cancelled and restocked (Stripe page expired too). A payment that still arrives
  later is recorded and the order flagged REFUND_REQUESTED; the customer is told it will be refunded.
- **Refunds:** Admin › Orders › order (Order Manager, Super Admin), full or partial, through the provider, audited, stored in
  `Refund`; the order shows PARTLY_REFUNDED / REFUNDED only when the provider confirms (immediately, by webhook or by "Check").
- **Reconciliation:** "Check with provider" per payment and "Check open payments with the provider" (last 14 days) in Admin.
- **Order workflow:** an unpaid online order can only be cancelled by staff; it is confirmed by its payment, never by hand.
- **TEST vs LIVE:** the mode comes from the key (`rzp_test_`/`sk_test_` vs `_live_`), is stored on every payment and shown as TEST
  at checkout and in Admin. Test keys need `PAYMENTS_ALLOW_TEST=on` (staging and tests only — never set it on production).
- **Privacy:** only the order number goes to the provider; no product, condition or remedy name. No card data is stored.

### Settings (server `.env` only; never in GitHub, never logged)

`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`,
`PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_WEBHOOK_ID`, `PAYPAL_ENV` (sandbox | live),
`PAYMENTS_LIVE` (on = live keys may take money), `PAYMENTS_ALLOW_TEST` (staging only), `PAYMENT_EXPIRY_INTERVAL_MINUTES` (default 5).

### Go-live runbook (owner approval needed at each ★)

1. ★ Razorpay account KYC complete; in the Razorpay dashboard (Test mode) create API keys and a webhook to
   `https://www.parmsukh.com/api/payments/webhook/razorpay` (www: the bare domain redirects, and providers do not follow redirects) with events payment.captured, payment.failed, order.paid,
   refund.processed, refund.failed, and a webhook secret.
2. Put the **test** keys in `/opt/parmsukh-staging/.env.staging` (replacing the stand-in lines), restart staging, and run a
   test payment, a failure, a refund and a duplicate-webhook check on staging (the webhook needs a public address: use the
   provider's "test webhook" tool or check reconciliation instead).
3. ★ Owner approves live payments. Add the **live** keys and `PAYMENTS_LIVE=on` to production `.env` (on the server,
   by the owner or with the owner present), redeploy, then choose Razorpay for India in Admin › Countries.
4. One real low-value payment by the owner, refunded from Admin, before announcing.
5. Stripe: the same steps with `https://www.parmsukh.com/api/payments/webhook/stripe` and events checkout.session.completed,
   checkout.session.async_payment_succeeded, checkout.session.async_payment_failed, checkout.session.expired, refund.updated.
6. PayPal: ★ business account verified; in the PayPal developer dashboard create a **sandbox** REST app, add a webhook to
   `https://www.parmsukh.com/api/payments/webhook/paypal` with CHECKOUT.ORDER.APPROVED, PAYMENT.CAPTURE.COMPLETED,
   PAYMENT.CAPTURE.DENIED, PAYMENT.CAPTURE.REFUNDED, and set `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_WEBHOOK_ID`
   and `PAYPAL_ENV=sandbox` on staging. Test, then ★ live app + `PAYPAL_ENV=live` + `PAYMENTS_LIVE=on` on production.
   Note: PayPal does not support INR for every account type; check the account's currency before switching it on for India.
7. Bank transfer: ★ Super Admin enters the account details in Admin › Online payments (owner confirms them against the bank's
   own documents), then ticks Bank transfer for the country. No keys and no live switch are involved; staff must check the
   bank statement before every "Mark payment received". PayID: needs AUD pricing first (owner decision).

## 2. AI features

### Principles (from the platform rules)

- AI never diagnoses, prescribes, doses or replaces a practitioner. Red-flag symptoms always lead to the emergency and "see a doctor" text, written by people, before any AI output.
- AI output that reaches a patient is reviewed by a qualified person first. The one exception is navigation help (finding pages and practitioners), which gives no health advice.
- No patient-identifying or clinical data is sent to an AI provider without a signed data-processing agreement, explicit patient consent and Dr Parmsukh's approval.

### Candidate features, safest first

1. **Content drafting for staff**: drafts of library, condition and knowledge pages and translation drafts. Output enters the existing two-person review workflow as a draft labelled "AI-assisted draft". It never publishes directly.
2. **Site search and navigation help**: answers only from published PARMSUKH pages, with links, and refuses personal medical questions with the safety text.
3. **Practitioner note summaries**: only after the clinical approvals above. Summaries are drafts in the practitioner workspace, never shown to patients unedited, and every use is audited.

### Design

- **One server-side module** (`src/lib/ai/`) with a provider interface, so the model or provider can change without touching pages. The call is made from server actions only.
- **Redaction before sending**: names, contact details, patient codes and dates of birth are removed or replaced.
- **Logging**: feature, user, time and token count are recorded. Prompts and outputs are not logged when they contain health information.
- **Limits and kill switch**: per-user rate limits; one setting turns all AI features off.
- **Evaluation before release**: a fixed set of test questions, including red-flag and "what dose should I take" cases, must give safe answers before each feature goes live.

### Credentials (added last)

One provider API key in the server `.env` (for example `ANTHROPIC_API_KEY`), never in the repository, never logged.

## 3. Owner decisions needed

- Approve each release separately: payments, then AI.
- Payment providers per country, and the refund policy wording.
- Which AI features, if any, and whether any patient data may ever be processed by an AI provider.

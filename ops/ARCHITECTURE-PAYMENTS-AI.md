# PARMSUKH – payments and AI: architecture only

Status: design for two separate future releases. Nothing here is built or switched on.
**Owner decision, 13 Dec 2026:** payment gateway and AI account integrations are explicitly deferred to the next release.
The release being prepared now adds no payment or AI dependency, package, setting or code path. Checked: `package.json`
and `package-lock.json` are unchanged since 722bd3a.
Both need Dr Parmsukh's written approval, the provider accounts and credentials, and a test run before go-live.
Credentials are added last: no keys exist in the code, the repository or `.env.example` values.

## 1. Payments (Razorpay first, then Stripe)

### What exists today

- Appointments: `paymentMethod` defaults to `PAY_AT_CLINIC`; `paymentStatus` is PENDING | PAID | REFUND_REQUESTED | REFUNDED.
- Orders: `paymentMethod` is COD (cash on delivery) or ONLINE_MOCK (test only); same `paymentStatus` values. Cancelling a paid order sets REFUND_REQUESTED (`src/lib/orders.ts`).
- Each country has a `paymentProvider` field, empty until a provider is configured and tested for that country.

### Design

1. **One provider interface** (`src/lib/payments/provider.ts`): `createIntent(amount, currency, reference)`, `verifyWebhook(rawBody, signature)`, `refund(paymentId, amount)`. Razorpay and Stripe each implement it, so pages and actions never call a provider directly.
2. **Provider chosen per country** from `Country.paymentProvider` (India: Razorpay; UK, Canada, Australia, New Zealand: Stripe). When it is empty, only pay-at-clinic and cash on delivery are offered.
3. **New table `Payment`** (additive): id, kind (APPOINTMENT | ORDER), referenceId, provider, providerPaymentId, amount (paise or cents, integer), currency, status (CREATED | AUTHORISED | CAPTURED | FAILED | REFUNDED), createdAt, updatedAt. Appointment and order rows keep their own `paymentStatus` as today, updated only from verified events.
4. **The webhook is the source of truth**: `/api/payments/webhook/[provider]` reads the raw body, checks the provider's signature, ignores duplicates (unique providerPaymentId plus event id), then updates `Payment` and the appointment or order in one transaction. A browser redirect alone never marks anything as paid.
5. **Amounts come from the server**: the server reads the fee or order total from the database when it creates the intent. A client-sent amount is never trusted.
6. **Refunds**: Order Manager or Super Admin only, audited. The provider's refund is requested first; the row changes only when the refund webhook arrives.
7. **No card data is stored**: the provider's hosted checkout keeps PARMSUKH outside card-data (PCI DSS) scope. Only provider ids and statuses are stored.
8. **Medical privacy**: payment descriptions sent to a provider carry only the booking or order number. They never include a condition, remedy or practitioner category.

### Credentials and settings (added last, server `.env` only)

`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`. These are never logged and never sent to the browser, except the publishable or key id that the checkout needs.

### Release checklist

Provider accounts (KYC) → test-mode keys on a staging copy → webhook signature and duplicate tests → refund test → owner approval → live keys → switch on one country at a time.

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

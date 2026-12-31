import { defineConfig } from "@playwright/test";
import path from "node:path";
import crypto from "node:crypto";
import { FAKE_PAY } from "./tests/helpers/fake-pay.mjs";

// Browser tests run the production build against an isolated database and a local fake Resend API.
// Prepare with `node tests/e2e/prepare.mjs` (the `test:e2e` script does this) after `next build`.
const PORT = 3100, EMAIL_MODE_PORT = 3101, CLOSED_PORT = 3102, RESEND_PORT = 2632;
const root = path.resolve("tmp-e2e");
const dbUrl = `file:${path.join(root, "e2e.db").split(path.sep).join("/")}`;

// Browser push (Addendum AD P3): a throwaway key pair made for each test run, and pushes go to the local stand-in only.
const vapid = crypto.createECDH("prime256v1");
vapid.generateKeys();

// The site as tested: every server below runs it with these settings.
const SERVER_ENV: Record<string, string> = {
  NODE_ENV: "production",
  DATABASE_URL: dbUrl,
  AUTH_SECRET: "e2e-secret-0123456789abcdef0123456789abcdef",
  // Test-only key for encrypted private enquiries (never used outside the e2e database).
  HEALTH_DATA_KEY: "e2e0000000000000000000000000000000000000000000000000000000000001",
  APP_URL: `http://localhost:${PORT}`,
  RESEND_API_KEY: "re_test_0123456789abcdef", RESEND_FROM_EMAIL: "Parmsukh <noreply@parmsukh.com>",
  RESEND_API_BASE: `http://127.0.0.1:${RESEND_PORT}`,
  // Text messages go to the same local stand-in (tests/helpers/fake-resend.mjs), as Twilio.
  // SMS_SENDING=on is the owner's switch (Addendum AD P3); the tests exercise SMS against the local stand-in only.
  SMS_SENDING: "on", SMS_PROVIDER: "twilio", TWILIO_ACCOUNT_SID: "ACtest0000000000000000000000000000", TWILIO_AUTH_TOKEN: "twilio-test-token",
  TWILIO_FROM: "+15005550006", TWILIO_API_BASE: `http://127.0.0.1:${RESEND_PORT}`,
  // Online payments: TEST keys against the local Razorpay/Stripe stand-ins (tests/helpers/fake-pay.mjs).
  PAYMENTS_ALLOW_TEST: "on", PAYMENT_EXPIRY_INTERVAL_MINUTES: "0",
  RAZORPAY_KEY_ID: FAKE_PAY.rzpKeyId, RAZORPAY_KEY_SECRET: FAKE_PAY.rzpSecret, RAZORPAY_WEBHOOK_SECRET: FAKE_PAY.rzpWebhookSecret,
  RAZORPAY_API_BASE: `http://127.0.0.1:${RESEND_PORT}`, RAZORPAY_CHECKOUT_JS: `http://127.0.0.1:${RESEND_PORT}/rzp/checkout.js`,
  STRIPE_SECRET_KEY: FAKE_PAY.stripeKey, STRIPE_WEBHOOK_SECRET: FAKE_PAY.stripeWebhookSecret, STRIPE_API_BASE: `http://127.0.0.1:${RESEND_PORT}`,
  PAYPAL_CLIENT_ID: FAKE_PAY.ppClientId, PAYPAL_CLIENT_SECRET: FAKE_PAY.ppSecret, PAYPAL_WEBHOOK_ID: FAKE_PAY.ppWebhookId, PAYPAL_ENV: "sandbox",
  PAYPAL_API_BASE: `http://127.0.0.1:${RESEND_PORT}/pp`,
  DEV_SHOW_OTP: "false",
  REMINDER_INTERVAL_MINUTES: "0",
  STORY_ENFORCE_INTERVAL_MINUTES: "0",
  COMM_QUEUE_INTERVAL_MINUTES: "0", CAMPAIGN_INTERVAL_MINUTES: "0", COMM_SEND_GAP_MS: "0", NOTIFY_RETRY_INTERVAL_MINUTES: "0", ANNOUNCEMENT_INTERVAL_MINUTES: "0", SUPPORT_PURGE_INTERVAL_MINUTES: "0",
  FILE_REMOVAL_INTERVAL_MINUTES: "0", ORPHAN_REPORT_INTERVAL_HOURS: "0",
  STORAGE_DIR: path.join(root, "storage"),
  // Every test visitor shares one address; per-IP limits stay on but 100x looser (unit tests cover the limiter).
  RATE_LIMIT_MULTIPLIER: "100",
  VAPID_PUBLIC_KEY: vapid.getPublicKey().toString("base64url"), VAPID_PRIVATE_KEY: vapid.getPrivateKey().toString("base64url"), VAPID_SUBJECT: "mailto:push-test@example.com",
  PUSH_TEST_ENDPOINT_PREFIX: `http://127.0.0.1:${RESEND_PORT}/push/`,
  // Public self-registration is closed by default (owner decision R-D6, 31 Dec 2026). The main servers open it so the
  // existing registration tests keep covering that code; the CLOSED_PORT server below runs the production default.
  PUBLIC_REGISTRATION: "open",
};
// The production default: PUBLIC_REGISTRATION not set at all.
const { PUBLIC_REGISTRATION: _open, ...CLOSED_ENV } = SERVER_ENV;

export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  fullyParallel: false,
  timeout: 60_000,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PORT}`, channel: "msedge", headless: true, trace: "retain-on-failure" },
  webServer: [
    { command: `node tests/helpers/fake-resend.mjs ${RESEND_PORT} tmp-e2e/mail`, port: RESEND_PORT, reuseExistingServer: false },
    {
      command: `node node_modules/next/dist/bin/next start -p ${PORT}`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: false,
      timeout: 120_000,
      stdout: "pipe",
      stderr: "pipe",
      env: SERVER_ENV,
    },
    // The same site and database with staff signing in by emailed code (STAFF_2FA=email, owner decision 20 Dec 2026);
    // used only by tests/e2e/staff-email-mode.spec.ts. The main server keeps the default (authenticator) mode.
    {
      command: `node node_modules/next/dist/bin/next start -p ${EMAIL_MODE_PORT}`,
      url: `http://localhost:${EMAIL_MODE_PORT}`,
      reuseExistingServer: false,
      timeout: 120_000,
      stdout: "pipe",
      stderr: "pipe",
      env: { ...SERVER_ENV, APP_URL: `http://localhost:${EMAIL_MODE_PORT}`, STAFF_2FA: "email" },
    },
    // The same site and database with public registration closed, as in production; used only by
    // tests/e2e/registration-closed.spec.ts.
    {
      command: `node node_modules/next/dist/bin/next start -p ${CLOSED_PORT}`,
      url: `http://localhost:${CLOSED_PORT}`,
      reuseExistingServer: false,
      timeout: 120_000,
      stdout: "pipe",
      stderr: "pipe",
      env: { ...CLOSED_ENV, APP_URL: `http://localhost:${CLOSED_PORT}` },
    },
  ],
});

import { checkEmailConfig } from "./lib/email";
import { ensureReferenceData } from "./lib/reference-data";

// Launch countries and allowed equipment categories (create-only; never overwrites admin changes).
// Awaited by instrumentation.ts so the first request already sees them.
export const ready = ensureReferenceData().catch((e) => {
  const err = e as { name?: string; code?: string };
  console.error(`[startup] Reference data not created: ${err.name ?? "Error"}${err.code ? ` ${err.code}` : ""}`);
});

// Report email configuration problems early (never prints secrets).
if (process.env.NODE_ENV === "production") {
  checkEmailConfig({ connect: true }).then((problems) => {
    if (problems.length) console.error(`[config] Email is NOT ready – patients cannot register, confirm their email or reset passwords:\n  - ${problems.join("\n  - ")}`);
    else console.log("[config] Email configuration OK (Resend API key accepted).");
  }, (e) => console.error(`[config] Email check failed: ${(e as Error).message}`));
}

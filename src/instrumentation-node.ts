import { checkEmailConfig } from "./lib/email";

// Report email configuration problems early (never prints secrets).
if (process.env.NODE_ENV === "production") {
  checkEmailConfig({ connect: true }).then((problems) => {
    if (problems.length) console.error(`[config] Email is NOT ready – patients cannot register, confirm their email or reset passwords:\n  - ${problems.join("\n  - ")}`);
    else console.log("[config] Email configuration OK (Resend API key accepted).");
  }, (e) => console.error(`[config] Email check failed: ${(e as Error).message}`));
}

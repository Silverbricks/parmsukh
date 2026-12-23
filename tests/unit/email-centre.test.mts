// Addendum AD phase 2 (Email Centre, 23 Dec 2026): template categories, the security and sign-in emails that need a second
// administrator (AD02), the no-clinical-details check (AD-E6) and the placeholders a change can never remove.
import { describe, test } from "node:test";
import assert from "node:assert/strict";

const ec = await import("../../src/lib/email-centre.ts");
const { SERVICE_EMAILS } = await import("../../src/lib/service-emails.ts");
const { translationProblem } = await import("../../src/i18n/review.ts");
const { FILE_MESSAGES } = await import("../../src/i18n/messages.ts");

describe("AD P2 Email Centre", () => {
  test("every service email has one of the eight categories", () => {
    assert.equal(ec.EMAIL_CATEGORIES.length, 8);
    for (const d of SERVICE_EMAILS) assert.ok(ec.EMAIL_CATEGORIES.includes(ec.SERVICE_EMAIL_CATEGORY[d.id]), d.id);
    assert.equal(ec.templateCategory("payment_confirmation", "TRANSACTIONAL"), "FINANCE");
    assert.equal(ec.templateCategory("appointment_reminder", "TRANSACTIONAL"), "HEALTHCARE_LOGISTICS");
    assert.equal(ec.templateCategory("special_offer", "MARKETING"), "MARKETING");
  });

  test("security and sign-in wording is protected; welcome and newsletter wording is not", () => {
    for (const k of ["emails.reset.codeSubject", "emails.signin.heading", "emails.security.notYou", "emails.acode.never", "emails.code.subject", "emails.staffInvite.body", "emails.practReset.body", "emails.footerText"]) {
      assert.ok(ec.isProtectedEmailKey(k), k);
    }
    for (const k of ["emails.welcome.subject", "emails.newsletter.body", "emails.patientInvite.body", "emails.invite.body2"]) {
      assert.ok(!ec.isProtectedEmailKey(k), k);
    }
  });

  test("only Super Admin and Platform Admin approve protected wording", () => {
    assert.ok(ec.isSecurityEmailApprover("SUPER_ADMIN"));
    assert.ok(ec.isSecurityEmailApprover("PLATFORM_ADMIN"));
    for (const r of ["CONTENT_ADMIN", "DOCTOR_ADMIN", "MARKETING_MANAGER", "CUSTOMER_SUPPORT", "PATIENT", "", null, undefined]) assert.ok(!ec.isSecurityEmailApprover(r), String(r));
  });

  test("clinical words are caught; today's email wording has none", () => {
    assert.deepEqual(ec.clinicalWords("Your diabetes remedy and its dosage"), ["remedy", "dosage", "diabetes"]);
    assert.deepEqual(ec.clinicalWords("Your PARMSUKH code is ready"), []);
    for (const l of ["en", "hi", "pa"] as const) {
      for (const [k, v] of Object.entries(FILE_MESSAGES[l])) if (k.startsWith("emails.")) assert.deepEqual(ec.clinicalWords(v), [], `${l} ${k}`);
    }
  });

  test("the code placeholder can never be removed, and no other variable can be added", () => {
    assert.deepEqual(ec.allowedTokens("emails.reset.codeSubject"), ["{code}"]);
    assert.ok(translationProblem("en", "emails.reset.codeSubject", "Your PARMSUKH password reset code"));
    assert.ok(translationProblem("en", "emails.reset.codeSubject", "{code} for {name}"));
    assert.equal(translationProblem("en", "emails.reset.codeSubject", "Your reset code: {code}"), null);
  });

  test("template preview line and hand-written plain text; the unsubscribe line is always added", async () => {
    const { centreMessage } = await import("../../src/lib/email-templates.ts");
    const { templateProblems } = await import("../../src/lib/marketing-rules.ts");
    const m = centreMessage("Offer", "First paragraph.\n\nSecond.", { preheader: "Inbox line", plainText: "Plain version", unsubscribeUrl: "https://www.parmsukh.com/u/x" });
    assert.match(m.html, /<span style="display:none[^>]*>Inbox line<\/span>/);
    assert.ok(m.text.includes("Plain version") && !m.text.includes("First paragraph."));
    assert.ok(m.text.includes("https://www.parmsukh.com/u/x"));
    const plain = centreMessage("Offer", "First paragraph.", {});
    assert.match(plain.html, /<span style="display:none[^>]*>First paragraph\.<\/span>/);
    // Variables in the new fields are checked like the body.
    const base = { channel: "EMAIL", purpose: "MARKETING", subject: "Offer", body: "Hi {{first_name}} {{unsubscribe_url}}" };
    assert.deepEqual(templateProblems({ ...base, previewText: "{{patient_id}}" }), ["variables:patient_id"]);
    assert.deepEqual(templateProblems({ ...base, plainText: "Hello {{first_name}}" }), []);
  });

  test("preview devices", () => {
    assert.equal(ec.previewDevice("mobile"), "mobile");
    assert.equal(ec.previewDevice("anything"), "desktop");
    assert.equal(ec.PREVIEW_DEVICES.mobile, 375);
  });
});

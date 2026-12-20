// Template library, service emails (master command phase 6, 18 Dec 2026): every service email renders in every
// language from its wording, lists exactly the wording it is made of, and wording changes keep their placeholders.
import { test } from "node:test";
import assert from "node:assert/strict";
const { SERVICE_EMAILS, renderServiceEmail, serviceEmail } = await import("../../src/lib/service-emails.ts");
const { FILE_MESSAGES } = await import("../../src/i18n/messages.ts");
const { translationProblem } = await import("../../src/i18n/review.ts");

const merged = (l: "en" | "hi" | "pa") => ({ ...FILE_MESSAGES.en, ...FILE_MESSAGES[l] });

test("every service email renders in English, Hindi and Punjabi with no missing wording", () => {
  assert.equal(SERVICE_EMAILS.length, 14); // 14 since the patient sign-in code email (20 Dec 2026)
  for (const d of SERVICE_EMAILS) for (const l of ["en", "hi", "pa"] as const) {
    const { content, keys } = renderServiceEmail(d, merged(l), l);
    for (const part of [content.subject, content.text, content.html]) assert.doesNotMatch(part, /\bemails\.[a-zA-Z]+\./, `${d.id} ${l}: a key was shown instead of text`);
    assert.match(content.html, new RegExp(`<html lang="${l}"`));
    assert.ok(keys.length > 0 && keys.every((k) => k.startsWith("emails.")), d.id);
    // The shared parts (brand line, footer) are listed, so changing them is possible from any email.
    assert.ok(keys.includes("emails.footerHtml") && keys.includes("emails.brandLine"), d.id);
  }
});

test("the wording list is what the email reads plus the rest of its own group, own group first", () => {
  const sec = serviceEmail("security")!;
  const { keys } = renderServiceEmail(sec, merged("en"), "en");
  for (const k of Object.keys(FILE_MESSAGES.en).filter((k) => k.startsWith("emails.security."))) assert.ok(keys.includes(k), k);
  assert.ok(keys.indexOf("emails.security.heading") < keys.indexOf("emails.footerHtml"));
  const verify = renderServiceEmail(serviceEmail("verify")!, merged("en"), "en").keys;
  assert.ok(verify.includes("emails.acode.never") && !verify.some((k) => k.startsWith("emails.welcome.")));
});

test("a changed wording (a pending draft) shows in the preview; samples are clearly fictional", () => {
  const welcome = serviceEmail("welcome")!;
  const { content } = renderServiceEmail(welcome, { ...merged("en"), "emails.welcome.subject": "TEST new subject line" }, "en");
  assert.equal(content.subject, "TEST new subject line");
  assert.match(content.text, /TEST Asha Example/);
  assert.match(content.text, /PS-TEST-0001/);
});

test("English wording can be changed but placeholders and bold tags must stay", () => {
  assert.equal(translationProblem("en", "emails.code.subject", "Your PARMSUKH code: {code}"), null);
  assert.match(translationProblem("en", "emails.code.subject", "Your PARMSUKH code") ?? "", /\{code\}/);
  assert.match(translationProblem("en", "emails.welcome.active", "Your account is active. Patient ID {code}.") ?? "", /<b>/);
  assert.equal(translationProblem("en", "emails.nonexistent.key", "x")?.startsWith("Unknown key"), true);
});

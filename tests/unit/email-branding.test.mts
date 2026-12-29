// Location-neutral email branding (owner, 29 Dec 2026): "Remove Bathinda and all physical location references from
// PARMSUKH's outgoing emails." Every service email and the enquiry emails, in English, Hindi and Punjabi, carry the
// brand "PARMSUKH · Homoeopathy & Ayurveda · www.parmsukh.com" and no town, street or postcode, in the HTML or the text.
import { test } from "node:test";
import assert from "node:assert/strict";
const { SERVICE_EMAILS, renderServiceEmail } = await import("../../src/lib/service-emails.ts");
const { FILE_MESSAGES } = await import("../../src/i18n/messages.ts");
const { makeT } = await import("../../src/i18n/format.ts");
const E = await import("../../src/lib/email-templates.ts");

const LANGS = ["en", "hi", "pa"] as const;
const merged = (l: (typeof LANGS)[number]) => ({ ...FILE_MESSAGES.en, ...FILE_MESSAGES[l] });
// Bathinda, its Hindi and Punjabi spellings, the old street, and Punjab PIN codes (14xxxx, 15xxxx; sign-in codes are 6 digits too, so not any number).
const LOCATION = /bathinda|बठिंडा|ਬਠਿੰਡਾ|bhatti|भट्टी|ਭੱਟੀ|punjab|\b1[45]\d{4}\b/i;

test("no service email in any language names a place", () => {
  for (const d of SERVICE_EMAILS) for (const l of LANGS) {
    const { content } = renderServiceEmail(d, merged(l), l);
    for (const part of [content.subject, content.html, content.text]) assert.doesNotMatch(part, LOCATION, `${d.id} ${l}`);
    assert.match(content.html, /PARMSUKH/);
    assert.match(content.html, /www\.parmsukh\.com/, `${d.id} ${l}: website in the footer`);
    assert.match(content.text, /www\.parmsukh\.com/, `${d.id} ${l}: website in the text version`);
  }
});

test("no email wording in any language names a place", () => {
  for (const l of LANGS) {
    const keys = Object.keys(FILE_MESSAGES[l]).filter((k) => k.startsWith("emails.") || k.startsWith("messages.email."));
    assert.ok(keys.length > 50, `${l}: the email wording was found (${keys.length} keys)`);
    for (const k of keys) assert.doesNotMatch(String(FILE_MESSAGES[l][k]), LOCATION, `${l} ${k}`);
  }
});

test("the enquiry acknowledgement reads as the owner's letter, keeps its {name} and {ref}, and is escaped", () => {
  for (const l of LANGS) {
    const t = makeT(merged(l));
    const vars = { name: "Asha <b>", ref: "ENQ-TEST01" };
    const c = E.notification(t("messages.email.enquirySubject", { ref: vars.ref }), t("messages.email.enquiry", vars), { t, lang: l });
    assert.match(c.subject, /ENQ-TEST01/);
    assert.ok((c.html.match(/ENQ-TEST01/g) ?? []).length >= 2, `${l}: reference in the heading and the body`);
    assert.match(c.html, /Asha &lt;b&gt;/, `${l}: the name is escaped`);
    assert.doesNotMatch(c.html, /Asha <b>/);
    assert.ok((c.html.match(/<p style="margin:0 0 16px/g) ?? []).length >= 6, `${l}: one paragraph per part of the letter`);
    assert.match(c.html, /<br>PARMSUKH/, `${l}: the sign-off keeps its line break`);
    assert.doesNotMatch(c.html + c.text, LOCATION, l);
  }
  const en = makeT(merged("en"));
  const msg = en("messages.email.enquiry", { name: "Darshan", ref: "ENQ-JN9MGC" });
  for (const part of ["Dear Darshan,", "Thank you for contacting PARMSUKH.", "your reference number is ENQ-JN9MGC.", "usually respond within one working day",
    "Please keep your reference number", "We cannot provide medical diagnosis or treatment advice through email.", "local emergency services immediately", "PARMSUKH Support Team"])
    assert.ok(msg.includes(part), part);
});

test("enquiry emails never ask the person to reply to a no-reply address", () => {
  for (const l of LANGS) for (const k of ["enquiry", "enquiryUpdate", "enquiryReply"]) {
    const v = FILE_MESSAGES[l][`messages.email.${k}`];
    assert.ok(v, `${l} ${k} exists`);
    assert.doesNotMatch(v, /reply to this email|इस ईमेल का (जवाब|उत्तर) दें|ਈਮੇਲ ਦਾ ਜਵਾਬ ਦਿਓ/i, `${l} ${k}`);
  }
});

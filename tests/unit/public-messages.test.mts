// Public pages hand the browser only the messages they can use (performance, 30 Dec 2026). The list is generated
// from the public import graph by scripts/public-messages.mjs; these tests keep it current and check the filter.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const gen = await import("../../scripts/public-messages.mjs");
const { isPublicKey, needsAllMessages, publicMessages } = await import("../../src/i18n/public-filter.ts");
const { FILE_MESSAGES } = await import("../../src/i18n/messages.ts");

test("the generated public message list is up to date (run node scripts/public-messages.mjs)", () => {
  const { keys, partials } = gen.computePublicKeys();
  assert.equal(fs.readFileSync(gen.OUT, "utf8").replace(/\r\n/g, "\n"), gen.render(keys, partials));
});

test("public pages keep what they use, drop staff-only text, and staff areas keep everything", () => {
  for (const k of ["nav.home", "common.brand", "labels.contactTopic.CONTACT_ORDERS", "contact.f.name", "contact.panel.services.orders.title",
    "contact.topicHelp.CONTACT_OTHER", "contact.faq.a4", "contact.faq.q7", "contact.panel.step2.title", "ask.err.failed", "registry.title.MR"])
    if (k in FILE_MESSAGES.en) assert.ok(isPublicKey(k), `${k} must reach public pages`);
  for (const k of Object.keys(FILE_MESSAGES.en).filter((x) => /^(clinical|adminCms|blogDesk|controlCentre)\./.test(x)).slice(0, 50))
    assert.equal(isPublicKey(k), false, `${k} is staff-only`);
  const all = FILE_MESSAGES.en, pub = publicMessages(all);
  const size = (m: Record<string, string>) => JSON.stringify(m).length;
  assert.ok(size(pub) < size(all) * 0.6, `public messages ${size(pub)} vs all ${size(all)}`);
  for (const p of ["/admin", "/admin/enquiries", "/account", "/account/profile", "/practitioner/schedule", "/superadmin/cms"]) assert.ok(needsAllMessages(p), p);
  for (const p of ["/", "/contact", "/administration-guide", "/accounts", "/practitioners/dr-x", "/login"]) assert.equal(needsAllMessages(p), false, p);
});

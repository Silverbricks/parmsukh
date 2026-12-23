import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
// Men's Health & Sexual Wellness: routes, private enquiry rules, encryption, roles and the seed content rules.
process.env.HEALTH_DATA_KEY = "e2e0000000000000000000000000000000000000000000000000000000000001";
const K = await import("../../src/lib/knowledge.ts");
const S = await import("../../src/lib/knowledge-systems.ts");
const P = await import("../../src/lib/private-enquiries.ts");
const X = await import("../../src/lib/secure-data.ts");
const R = await import("../../src/lib/rbac.ts");
const B = await import("../../src/lib/banners.ts");
const { MENS_CATEGORIES, MENS_CATEGORIES_HI, MENS_CATEGORIES_PA } = await import("../../prisma/knowledge/mens-categories.ts");

const optional = async (file: string, name: string) => (existsSync(new URL(`../../prisma/knowledge/${file}`, import.meta.url)) ? (await import(`../../prisma/knowledge/${file}`))[name] ?? [] : []);
const PARTS: [string, string][] = [
  ["mens-en-sexual.ts", "MENS_SEXUAL"], ["mens-en-reproductive.ts", "MENS_REPRODUCTIVE"], ["mens-en-genital-a.ts", "MENS_GENITAL_A"], ["mens-en-genital-b.ts", "MENS_GENITAL_B"],
  ["mens-en-hormones.ts", "MENS_HORMONES"], ["mens-en-prostate-mental.ts", "MENS_PROSTATE"], ["mens-en-prostate-mental.ts", "MENS_MENTAL"],
  ["mens-en-general-a.ts", "MENS_GENERAL_A"], ["mens-en-general-b.ts", "MENS_GENERAL_B"], ["mens-en-lifestyle.ts", "MENS_LIFESTYLE"],
];
const ARTICLES = (await Promise.all(PARTS.map(([f, n]) => optional(f, n)))).flat();
const FAQS = await optional("mens-en-faqs.ts", "MENS_FAQS");
const cats = new Set(MENS_CATEGORIES.map((c) => c.slug));
const SCOPE = await import("../../prisma/knowledge/mens-scope.ts");

test("men's health addresses: hub is the Sexual Health men's topic (20 Dec 2026); pages not moved live in the health library (23 Dec 2026)", () => {
  assert.equal(S.knowledgeHref("MENS_HEALTH"), "/sexual-health/mens-health");
  assert.equal(S.knowledgeHref("MENS_HEALTH", "balanitis", "", "mh-genital"), "/health-library/balanitis");
  assert.equal(S.knowledgeHref("MENS_HEALTH", "healthy-eating-for-men", "", "mh-lifestyle"), "/knowledge/healthy-eating-for-men");
  assert.equal(S.articleHref("MENS_HEALTH", { slug: "balanitis", category: { slug: "mh-genital", section: "" } }), "/health-library/balanitis");
  assert.equal(S.knowledgeCategoryHref("MENS_HEALTH", "mh-sexual"), "/sexual-health/mens-health");
  assert.equal(S.knowledgeCategoryHref("SEXUAL_HEALTH", "sh-mens-health"), "/sexual-health/mens-health");
  for (const r of ["faq", "private-help", "categories"]) assert.ok(S.RESERVED_SLUGS.has(r), r);
  assert.ok("mens-health" in B.BANNER_PLACEMENTS);
});

test("8 categories, each with Hindi and Punjabi drafts", () => {
  assert.equal(MENS_CATEGORIES.length, 8);
  for (const c of MENS_CATEGORIES) {
    assert.ok(MENS_CATEGORIES_HI.categories[c.slug]?.name, c.slug);
    assert.ok(MENS_CATEGORIES_PA.categories[c.slug]?.name, c.slug);
  }
});

test("emergencies are never queued; prompt concerns are queued first", () => {
  for (const f of ["TESTICULAR_TORSION", "PRIAPISM", "GENITAL_INJURY", "SUDDEN_GENITAL_PAIN"]) assert.ok(P.triagePrivate("", [f]).block, f);
  assert.ok(P.triagePrivate("I have sudden severe pain in my testicle", []).block);
  assert.ok(P.triagePrivate("an erection lasting more than 5 hours", []).block);
  assert.ok(P.triagePrivate("erection for 12 hours", []).block);
  assert.ok(P.triagePrivate("I think I broke my penis", []).block);
  const calm = P.triagePrivate("I have had erection problems for a few months", []);
  assert.equal(calm.block, false); assert.equal(calm.priority, "ROUTINE");
  assert.equal(P.triagePrivate("", ["NOT_A_FLAG"]).block, false);
});

test("references, names and form checks", () => {
  for (let i = 0; i < 50; i++) assert.ok(P.isPrivateRef(P.privateRef()));
  assert.ok(!P.isPrivateRef("MH-0000000") && !P.isPrivateRef("EN-ABCDEFG") && !P.isPrivateRef(null));
  assert.equal(P.displayNameFor({ hideName: true, nickname: "", realName: "Ravi Kumar" }), "Private member");
  assert.equal(P.displayNameFor({ hideName: true, nickname: " RK ", realName: "Ravi Kumar" }), "RK");
  assert.equal(P.displayNameFor({ hideName: false, nickname: "RK", realName: "Ravi Kumar" }), "Ravi Kumar");
  const ok = { concern: "balanitis", details: "Some redness for a week", contactPref: "EMAIL", phone: "", email: "a@b.co", guest: true, consent: true };
  assert.equal(P.privateEnquiryProblem(ok), null);
  assert.equal(P.privateEnquiryProblem({ ...ok, contactPref: "ACCOUNT" }), "guestAccount");
  assert.equal(P.privateEnquiryProblem({ ...ok, email: "nope" }), "email");
  assert.equal(P.privateEnquiryProblem({ ...ok, consent: false }), "consent");
  assert.equal(P.privateEnquiryProblem({ ...ok, contactPref: "PHONE", phone: "12" }), "phone");
  assert.equal(P.privateEnquiryProblem({ ...ok, concern: "<script>" }), "concern");
  assert.equal(P.privateEnquiryProblem({ ...ok, details: "x".repeat(P.DETAILS_MAX + 1) }), "long");
  assert.ok(P.practitionerMayOpen({ assignedDoctorId: "d1", shareConsent: true, erasedAt: null }, "d1"));
  assert.ok(!P.practitionerMayOpen({ assignedDoctorId: "d1", shareConsent: false, erasedAt: null }, "d1"));
  assert.ok(!P.practitionerMayOpen({ assignedDoctorId: "d2", shareConsent: true, erasedAt: null }, "d1"));
  assert.ok(P.memberMayErase({ status: "CLOSED", erasedAt: null }) && !P.memberMayErase({ status: "RESPONDED", erasedAt: null }));
});

test("health details are encrypted, tamper-evident and unreadable with another key", () => {
  assert.ok(X.healthDataReady());
  const sealed = X.sealText("private details");
  assert.ok(sealed.startsWith("v1:") && !sealed.includes("private"));
  assert.notEqual(X.sealText("private details"), sealed);
  assert.equal(X.openText(sealed), "private details");
  assert.equal(X.sealText(""), "");
  const parts = sealed.split(":"); parts[3] = parts[3].slice(0, -2) + (parts[3].endsWith("A") ? "BB" : "AA");
  assert.equal(X.openText(parts.join(":")), null);
  assert.equal(X.emailLookupHash("A@B.co"), X.emailLookupHash("a@b.co"));
  const old = process.env.HEALTH_DATA_KEY;
  process.env.HEALTH_DATA_KEY = "f".repeat(64);
  assert.equal(X.openText(sealed), null);
  process.env.HEALTH_DATA_KEY = "short";
  assert.ok(!X.healthDataReady());
  process.env.HEALTH_DATA_KEY = old;
});

test("only the coordinator and super admin handle private enquiries", () => {
  assert.ok(R.can("ENQUIRY_COORDINATOR", "private:manage") && R.can("ENQUIRY_COORDINATOR", "private:identity"));
  assert.ok(!R.can("ENQUIRY_COORDINATOR", "patients:view" as never));
  assert.ok(R.can("SUPER_ADMIN", "private:identity"));
  assert.ok(!R.can("DOCTOR_ADMIN", "private:manage") && !R.can("DOCTOR", "private:manage") && !R.can("PATIENT", "private:manage"));
});

test("seed content follows the men's health rules", { skip: ARTICLES.length === 0 }, () => {
  const slugs = new Set<string>();
  for (const a of ARTICLES) {
    assert.ok(!slugs.has(a.slug), `duplicate ${a.slug}`); slugs.add(a.slug);
    assert.ok(!S.RESERVED_SLUGS.has(a.slug), `${a.slug}: reserved`);
    assert.ok(cats.has(a.category), `${a.slug}: category`);
    assert.deepEqual(K.articleProblems(a, { forPublish: true }), [], a.slug);
    for (const f of [a.title, a.summary, a.body, a.seoTitle, a.seoDescription]) assert.ok(!K.FORBIDDEN_KNOWLEDGE_CLAIMS.test(f), `${a.slug}: forbidden claim`);
    assert.ok(a.seoTitle.length <= 60 && a.seoDescription.length <= 160, `${a.slug}: SEO lengths`);
    assert.ok(/\[evidence:(strong|moderate|limited|traditional|none)\]/.test(a.body), `${a.slug}: evidence line`);
    assert.ok(/Common signs:/.test(a.facts ?? "") && /See a doctor:/.test(a.facts ?? ""), `${a.slug}: facts`);
    const refs = a.references.split("\n").filter(Boolean);
    assert.ok(refs.length >= 2 && refs.every((r: string) => /https:\/\//.test(r)), `${a.slug}: references`);
    if (/^E>/m.test(a.body)) assert.ok(a.body.includes("[[find-help]]"), `${a.slug}: emergency box without find-help`);
    // Drugs and Magic Remedies Act: no cure or enlargement promises, no product links.
    assert.ok(!/\b(cures?|permanent(ly)? (fix|cure)|guaranteed)\b.{0,40}\b(erectile|impotence|infertility|ejaculation)/i.test(a.body), `${a.slug}: cure claim`);
  }
  assert.equal(ARTICLES.length, 73);
  for (const c of cats) assert.ok(ARTICLES.some((a) => a.category === c), `${c}: empty`);
  for (const a of ARTICLES) for (const r of a.related) assert.ok(slugs.has(r), `${a.slug}: related ${r}`);
  for (const a of ARTICLES.filter((x) => x.category === "mh-mental")) assert.ok(a.body.includes("[[find-help]]"), `${a.slug}: find-help`);
  assert.ok(FAQS.length >= 25);
  for (const f of FAQS) { assert.ok(!K.FORBIDDEN_KNOWLEDGE_CLAIMS.test(f.answer), `FAQ ${f.sort}`); if (f.article) assert.ok(slugs.has(f.article), `FAQ ${f.sort}: ${f.article}`); }
});

test("men's health covers sexual and related problems only (owner decision 15 Dec 2026)", { skip: ARTICLES.length === 0 }, () => {
  const { MENS_ARCHIVED, MENS_MOVE_TO_SEXUAL } = SCOPE;
  const active = new Set(MENS_CATEGORIES.filter((c) => c.active !== false).map((c) => c.slug));
  assert.deepEqual([...active], ["mh-sexual", "mh-reproductive", "mh-genital", "mh-hormones"]);
  const kept = ARTICLES.filter((a) => !MENS_ARCHIVED.has(a.slug));
  assert.equal(MENS_ARCHIVED.size, 27);
  assert.equal(kept.length, 46);
  const archivedLink = new RegExp(String.raw`\]\(/(mens-health|knowledge)/(${[...MENS_ARCHIVED].join("|")})\)`);
  for (const a of kept) {
    assert.ok(active.has(a.category), `${a.slug}: in a hidden group`);
    assert.ok(!archivedLink.test(a.body), `${a.slug}: links to an archived page`);
    for (const r of a.related) assert.ok(!MENS_ARCHIVED.has(r), `${a.slug}: related ${r}`);
  }
  for (const s of MENS_MOVE_TO_SEXUAL) assert.equal(kept.find((a) => a.slug === s)?.category, "mh-sexual", s);
  for (const f of FAQS.filter((x: { article?: string }) => !x.article || !MENS_ARCHIVED.has(x.article))) {
    assert.ok(active.has(f.category), `FAQ ${f.sort}: in a hidden group`);
    assert.ok(!archivedLink.test(f.answer), `FAQ ${f.sort}: links to an archived page`);
  }
});

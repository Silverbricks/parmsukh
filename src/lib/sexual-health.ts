/**
 * Sexual Health & Reproductive Wellness (owner SRS v1.0, 20 Dec 2026). Pure rules shared by the pages, the admin,
 * the seeds and the tests. The module is one more knowledge system (SEXUAL_HEALTH): same tables, review workflow,
 * translations, admin and permissions as every other health article; no second content system.
 *
 * Every condition page follows the SRS §7 template: the thirteen sections below in this order (section 14,
 * References, is the article's references field). Traditional-medicine sections describe traditional use and the
 * evidence honestly; on infection pages they say plainly that they are no substitute for medical treatment.
 */
import { FORBIDDEN_KNOWLEDGE_CLAIMS, referenceList } from "./knowledge";

export { SH_BASE, shTopic, shCategorySlug } from "./url-map";
/** Fixed pages under /sexual-health that a category may never shadow. */
export const SH_FIXED = ["faq", "private-help", "search", "a-z"] as const;

/** Hub filters (SRS 8.3): men's, women's, shared (both), infections, fertility, hormones. */
export const SH_FILTERS = ["men", "women", "shared", "sti", "fertility", "hormonal"] as const;
export type ShFilter = (typeof SH_FILTERS)[number];
export const isShFilter = (s: unknown): s is ShFilter => typeof s === "string" && (SH_FILTERS as readonly string[]).includes(s);
/** Does a page filed in these categories (primary and others) belong under this filter? */
export function shFilterMatches(f: ShFilter, categorySlugs: string[]) {
  const has = (c: string) => categorySlugs.includes(c);
  switch (f) {
    case "men": return has("sh-mens-health");
    case "women": return has("sh-womens-health");
    case "shared": return has("sh-mens-health") && has("sh-womens-health");
    case "sti": return has("sh-sti-genital-infections");
    case "fertility": return has("sh-fertility-infertility");
    case "hormonal": return has("sh-hormonal-health");
  }
}

/** SRS §11.2, shown on every condition page and on the hub. */
export const SH_DISCLAIMER =
  "This information is provided for educational purposes only and does not replace professional medical advice, diagnosis or treatment. Consult a qualified healthcare professional for individual medical concerns.";

/** The thirteen H2 sections of a condition page, in order (SRS §7 sections 1–13). */
export const SH_HEADINGS = [
  "Overview",
  "Symptoms",
  "Causes",
  "Risk factors",
  "Types and classification",
  "Diagnosis",
  "Conventional medical treatment",
  "Lifestyle and prevention",
  "Homoeopathy: traditional use and evidence",
  "Ayurveda: traditional understanding and evidence",
  "Herbal medicine: traditional use and evidence",
  "When to see a doctor",
  "Frequently asked questions",
] as const;

/** Infection pages (SRS §6) also explain these, as H3 headings. */
export const SH_STI_SUBHEADINGS = ["How it spreads", "Testing", "Partner notification and testing", "Complications"] as const;

/** A dose written out ("50 mg", "2 tablets", "10 drops"): the module gives no doses (SRS §11.4). */
const DOSE = /\b\d+(?:[.,]\d+)?\s?(?:mg|mcg|µg|g|ml|mL|IU|units|drops|tablets?|capsules?|grains?)\b/;
/** Traditional remedies presented as a cure or a replacement for medical care. */
const TRADITIONAL_CURE = /\b(homoeopath\w*|homeopath\w*|ayurved\w*|herb\w*|natural remed\w*)\b[^.\n]{0,80}\b(cures?|cured|eliminates?|eradicates?|treats? (?:the )?infection|instead of antibiotics|replaces?)\b/i;

export type ShArticleCheck = { slug: string; title: string; summary: string; seoTitle: string; seoDescription: string; body: string; references: string };
export type ShPageFlags = { sti?: boolean; emergency?: boolean };

/** H2 headings of a markdown-lite body, in order. */
export const h2s = (body: string) => body.split("\n").filter((l) => l.startsWith("## ")).map((l) => l.slice(3).trim());
const sectionText = (body: string, heading: string) => {
  const lines = body.split("\n");
  const at = lines.findIndex((l) => l.trim() === `## ${heading}`);
  if (at < 0) return "";
  const end = lines.findIndex((l, i) => i > at && l.startsWith("## "));
  return lines.slice(at + 1, end < 0 ? undefined : end).join("\n");
};

/**
 * Problems with a drafted condition page. Empty means it follows the template; it still needs editorial and clinical
 * review before anyone may publish it.
 */
export function shTemplateProblems(a: ShArticleCheck, flags: ShPageFlags = {}): string[] {
  const p: string[] = [];
  const heads = h2s(a.body);
  if (heads.join("|") !== SH_HEADINGS.join("|")) {
    const missing = SH_HEADINGS.filter((h) => !heads.includes(h));
    p.push(missing.length ? `missing sections: ${missing.join(", ")}` : `sections out of order or extra: ${heads.join(" | ")}`);
  }
  const faqs = sectionText(a.body, "Frequently asked questions").split("\n").filter((l) => l.startsWith("### "));
  if (faqs.length < 8 || faqs.length > 12) p.push(`FAQs: ${faqs.length} questions (8–12 needed)`);
  if (faqs.some((q) => !q.trim().endsWith("?"))) p.push("every FAQ heading must be a question ending in ?");
  const refs = referenceList(a.references);
  if (refs.length < 4) p.push(`references: ${refs.length} (at least 4 needed)`);
  if (refs.some((r) => !r.url || !/^https:\/\//.test(r.url))) p.push("every reference needs an https link at the end of its line");
  if (refs.some((r) => !/\b(19|20)\d{2}\b/.test(r.text))) p.push("every reference needs its publication or review year");
  if (!a.title.trim() || !a.summary.trim()) p.push("title and summary are required");
  if (a.summary.length > 400) p.push("summary over 400 characters");
  if (!a.seoTitle.trim() || a.seoTitle.length > 65) p.push("SEO title missing or over 65 characters");
  if (!a.seoDescription.trim() || a.seoDescription.length > 160) p.push("SEO description missing or over 160 characters");
  if (a.body.length > 40_000) p.push("body over 40,000 characters");
  const all = [a.title, a.summary, a.seoTitle, a.seoDescription, a.body].join("\n");
  if (FORBIDDEN_KNOWLEDGE_CLAIMS.test(all)) p.push(`forbidden claim: "${all.match(FORBIDDEN_KNOWLEDGE_CLAIMS)?.[0]}"`);
  if (DOSE.test(a.body)) p.push(`dose written out: "${a.body.match(DOSE)?.[0]}" (no doses in this module)`);
  if (TRADITIONAL_CURE.test(all)) p.push(`traditional remedy presented as a cure: "${all.match(TRADITIONAL_CURE)?.[0]}"`);
  if (/<[a-z/!]/i.test(a.body)) p.push("raw HTML is not allowed in the body");
  for (const h of ["Homoeopathy: traditional use and evidence", "Ayurveda: traditional understanding and evidence", "Herbal medicine: traditional use and evidence"]) {
    const s = sectionText(a.body, h);
    if (!/^[!i]> /m.test(s)) p.push(`"${h}" needs a !> or i> box stating the evidence and that it does not replace medical care`);
  }
  if (flags.emergency && !/^E> /m.test(a.body)) p.push("emergency condition: an E> emergency box is required");
  if (flags.sti) {
    const h3 = a.body.split("\n").filter((l) => l.startsWith("### ")).map((l) => l.slice(4).trim());
    for (const s of SH_STI_SUBHEADINGS) if (!h3.includes(s)) p.push(`infection page: "### ${s}" is required`);
    for (const h of ["Homoeopathy: traditional use and evidence", "Ayurveda: traditional understanding and evidence", "Herbal medicine: traditional use and evidence"]) {
      if (!/^!> .*(not|never|cannot).*(treat|cure|substitute|replace)/im.test(sectionText(a.body, h))) p.push(`infection page: "${h}" must say in a !> box that it cannot treat the infection or replace medical treatment`);
    }
  }
  return p;
}

/**
 * Template problems of a stored Sexual Health article (admin check panel, and the approve/publish gate). Pages in the
 * STI topic must also carry the STI subheadings and the "cannot treat" boxes. Other systems: none.
 */
export function shArticleProblems(a: ShArticleCheck & { system: string; category?: { slug: string } | null }): string[] {
  if (a.system !== "SEXUAL_HEALTH") return [];
  return shTemplateProblems(a, { sti: a.category?.slug === "sh-sti-genital-infections" });
}

/**
 * Natural Health Knowledge Centre (Homoeopathy Education & Patient Safety SRS v1.0).
 * Pure rules and types, unit-tested. Articles and FAQs live in the database (KnowledgeArticle, KnowledgeFaq,
 * KnowledgeCategory); Hindi/Punjabi versions use ContentTranslation (entities "article", "faq", "kcategory").
 *
 * ARTICLE BODY FORMAT ("markdown-lite", rendered by src/components/knowledge/article-body.tsx; never raw HTML):
 *   ## Heading               H2 (also listed in "On this page")
 *   ### Heading              H3
 *   (blank line)             paragraph break
 *   - item                   bulleted list          1. item   numbered list
 *   **bold**   [text](/knowledge/slug or https://...)   inline
 *   !> text                  warning box (safety)
 *   E> text                  emergency box (red)
 *   i> text                  note box (information, e.g. "This is a traditional principle, not established science.")
 *   T> text                  "Traditional belief" box     S> text   "What science says" box
 *   ~ 1796 | text            timeline entry (consecutive lines form one timeline)
 *   [[diagram:preparation]]  illustrated preparation steps     [[diagram:dilution]]  dilution scale diagram
 *   [[tool:label]]           "Understand your medicine label" tool    [[tool:potency]]  potency calculator
 *   [[find-help]]            "Find medical help" panel (emergency numbers from the visitor's country)
 */

export const KNOWLEDGE_STATUSES = ["DRAFT", "IN_REVIEW", "CLINICAL_REVIEW", "CHANGES_REQUESTED", "APPROVED", "PUBLISHED", "ARCHIVED"] as const;
/** Drafts and pages sent back with requested changes can be edited; everything else is locked (owner decision 13 Dec 2026). */
export const isKnowledgeEditable = (status: string) => status === "DRAFT" || status === "CHANGES_REQUESTED";
export type KnowledgeStatus = (typeof KNOWLEDGE_STATUSES)[number];

/** Every article page carries this disclaimer (SRS §16), translated in knowledge.disclaimer.*. */
export const GUIDING_MESSAGE = "Knowledge Before Treatment. Safety Before Everything.";

export const MAX_BODY = 40_000;
export const MAX_SUMMARY = 400;
export const SEO_DESCRIPTION_MAX = 160;

/** Wording that must never appear in medical content (SRS §15, §18.7): cure promises and pressure to stop treatment. */
export const FORBIDDEN_KNOWLEDGE_CLAIMS =
  /\bguarantee(d|s)?\b|\b(cures?|cured) (every|all|any)\b|\bmiracle\b|\b100\s?% (safe|effective|natural cure)\b|\bno side[- ]?effects?\b|\bstop (taking )?your (prescribed )?medicines?\b(?! without)|\breplaces? (your )?(vaccines?|vaccinations|antibiotics|chemotherapy|insulin)\b/i;

export type ArticleForCheck = { title: string; summary: string; body: string; references: string; seoTitle?: string; seoDescription?: string; system?: string };

/**
 * Health News sources (Growth Centre phase 7, owner defaults 25 Dec 2026): WHO, NHS, TGA, CDC, NIH and peer-reviewed
 * journals. Every reference of a news item must link to one of these sites (or a DOI), so news never rests on a blog,
 * a press release or social media.
 */
export const NEWS_SOURCE_HOSTS = [
  "who.int", "nhs.uk", "tga.gov.au", "cdc.gov", "nih.gov", "doi.org",
  "thelancet.com", "bmj.com", "nejm.org", "jamanetwork.com", "nature.com", "cochranelibrary.com", "sciencedirect.com",
  "springer.com", "wiley.com", "plos.org", "frontiersin.org", "oup.com", "tandfonline.com", "sagepub.com",
] as const;
/** Is this https address on a trusted news source (the site itself or one of its subdomains)? */
export function newsSourceOk(url: string): boolean {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || u.username || u.password || u.port) return false;
    const h = u.hostname.toLowerCase();
    return NEWS_SOURCE_HOSTS.some((d) => h === d || h.endsWith(`.${d}`));
  } catch { return false; }
}

/** Problems that stop an article being submitted for review or published. */
export function articleProblems(a: ArticleForCheck, opts: { forPublish: boolean }): string[] {
  const p: string[] = [];
  if (!a.title.trim()) p.push("titleRequired");
  if (!a.summary.trim()) p.push("summaryRequired");
  if (a.summary.length > MAX_SUMMARY) p.push("summaryTooLong");
  if (a.body.length > MAX_BODY) p.push("bodyTooLong");
  if (opts.forPublish && a.body.trim().length < 200) p.push("bodyTooShort");
  if (opts.forPublish && referenceList(a.references).length === 0) p.push("referencesRequired");
  if ((a.seoDescription ?? "").length > SEO_DESCRIPTION_MAX) p.push("seoDescriptionTooLong");
  const text = [a.title, a.summary, a.body, a.seoTitle ?? "", a.seoDescription ?? ""].join("\n");
  if (FORBIDDEN_KNOWLEDGE_CLAIMS.test(text)) p.push("forbiddenClaim");
  for (const l of referenceList(a.references)) if (l.url && !/^https:\/\//.test(l.url)) p.push("referenceUrl");
  // Health News: every reference must link to a trusted source.
  if (a.system === "NEWS" && referenceList(a.references).some((l) => !l.url || !newsSourceOk(l.url))) p.push("newsSource");
  return [...new Set(p)];
}

/** "Title – Publisher, Year. https://…" one per line → { text, url }. */
export function referenceList(s: string): { text: string; url: string | null }[] {
  return s.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = l.match(/(https?:\/\/\S+)\s*$/);
    return { text: (m ? l.slice(0, m.index).trim().replace(/[.\s]+$/, "") : l) || (m?.[1] ?? l), url: m ? m[1] : null };
  });
}

/** A published article is visible from its publish time (scheduling, SRS §13). */
export function isVisible(a: { status: string; publishAt: Date | null }, now = new Date()) {
  return a.status === "PUBLISHED" && (!a.publishAt || a.publishAt <= now);
}

/** Review is due 12 months after publication unless set (medical content, SRS §13). */
export function nextReviewFrom(date: Date) {
  const d = new Date(date);
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d.toISOString().slice(0, 10);
}

/** Same six-state workflow as the libraries: approval (clinical sign-off) is separate from publication. */
export type KnowledgeAction = "SUBMIT" | "EDITORIAL" | "APPROVE" | "REJECT" | "PUBLISH" | "ARCHIVE" | "RESTORE" | "REVISE";
// perm: what the actor needs besides content:edit. Approval is the clinical sign-off (content:review); putting approved
// content live is publishing (content:publish, CMS Phase 0: writers draft, reviewers review, administrators publish).
export type KnowledgePerm = "content:review" | "content:publish" | "content:editorial" | null;
export const KNOWLEDGE_ACTIONS: Record<KnowledgeAction, { from: KnowledgeStatus[]; to: KnowledgeStatus; perm: KnowledgePerm }> = {
  SUBMIT: { from: ["DRAFT", "CHANGES_REQUESTED"], to: "IN_REVIEW", perm: null },
  // Blog posts only (P5): the editorial review passes a post on to the clinical review.
  EDITORIAL: { from: ["IN_REVIEW"], to: "CLINICAL_REVIEW", perm: "content:editorial" },
  APPROVE: { from: ["IN_REVIEW", "CLINICAL_REVIEW"], to: "APPROVED", perm: "content:review" },
  REJECT: { from: ["IN_REVIEW", "CLINICAL_REVIEW"], to: "CHANGES_REQUESTED", perm: "content:review" },
  PUBLISH: { from: ["APPROVED"], to: "PUBLISHED", perm: "content:publish" },
  ARCHIVE: { from: ["DRAFT", "IN_REVIEW", "CLINICAL_REVIEW", "CHANGES_REQUESTED", "APPROVED", "PUBLISHED"], to: "ARCHIVED", perm: null },
  RESTORE: { from: ["ARCHIVED"], to: "DRAFT", perm: null },
  REVISE: { from: ["APPROVED", "PUBLISHED"], to: "DRAFT", perm: null },
};

/** What the workflow checks ask of the person acting. */
export type KnowledgeActor = { uid: string; can: (p: "content:review" | "content:publish" | "content:editAll" | "content:editorial") => boolean };

/**
 * Systems whose articles pass an editorial review before the clinical one: blog posts (P5, owner decision 18 Dec 2026)
 * and Sexual Health pages (SRS 9.5: Draft → Editorial Review → Medical Review → Approved → Published).
 */
export const EDITORIAL_SYSTEMS: readonly string[] = ["BLOG", "SEXUAL_HEALTH"];
export const needsEditorialReview = (system: string | undefined) => !!system && EDITORIAL_SYSTEMS.includes(system);

/**
 * Who may do what. Publishing medical content needs the review permission, and the reviewer cannot be the
 * article's author (authorId null = drafted by the content team / AI-assisted seed, reviewable by any reviewer).
 * CMS Phase 0 verification (16 Dec 2026): taking live content off the site (archive or "take down to edit" from Published)
 * needs content:publish, and people without content:editAll (Content Writers) may move only their own work.
 */
export function knowledgeActionProblem(action: KnowledgeAction, item: { status: string; authorId: string | null; system?: string }, actor: KnowledgeActor): string | null {
  const a = KNOWLEDGE_ACTIONS[action];
  if (!a) return "unknownAction";
  if (!a.from.includes(item.status as KnowledgeStatus)) return "wrongStatus";
  // Blog posts: Draft → Editorial Review (IN_REVIEW) → Clinical Review → Approved. The clinical sign-off waits for the
  // editorial one; other systems keep their single review and never use EDITORIAL.
  const editorial = needsEditorialReview(item.system);
  if (action === "EDITORIAL" && !editorial) return "wrongStatus";
  if (action === "APPROVE" && editorial && item.status !== "CLINICAL_REVIEW") return "editorialFirst";
  // Sending a post back from the editorial review is the editorial reviewer's call as well as the clinical reviewer's.
  if (action === "REJECT" && editorial && item.status === "IN_REVIEW") {
    if (!actor.can("content:editorial") && !actor.can("content:review")) return "editorOnly";
  } else if (a.perm === "content:review" && !actor.can(a.perm)) return "reviewerOnly";
  if (a.perm === "content:editorial" && !actor.can(a.perm)) return "editorOnly";
  if (a.perm === "content:publish" && !actor.can(a.perm)) return "publisherOnly";
  if ((action === "ARCHIVE" || action === "REVISE") && item.status === "PUBLISHED" && !actor.can("content:publish")) return "publisherOnly";
  if (a.perm === null && !actor.can("content:editAll") && (!item.authorId || item.authorId !== actor.uid)) return "notYours";
  if ((action === "APPROVE" || action === "EDITORIAL") && item.authorId && item.authorId === actor.uid) return "ownWork";
  return null;
}

/** The workflow buttons one person may use on one item (the same rules as knowledgeActionProblem). */
export function allowedKnowledgeActions(item: { status: string; authorId: string | null; system?: string }, actor: KnowledgeActor) {
  return (Object.keys(KNOWLEDGE_ACTIONS) as KnowledgeAction[]).filter((a) => knowledgeActionProblem(a, item, actor) === null);
}

/** Parse a homoeopathic potency as printed on a label: 6C, 30 CH, 12X, D6, LM1, Q3, 0/3, MT, Ø, "Mother tincture". */
export type Potency =
  | { scale: "X"; steps: number; factorPerStep: 10 }
  | { scale: "C"; steps: number; factorPerStep: 100 }
  | { scale: "LM"; steps: number; factorPerStep: 50000 }
  | { scale: "MT" };
export function parsePotency(raw: string): Potency | null {
  const s = raw.trim().toUpperCase().replace(/\s+/g, "");
  if (/^(MT|Ø|Q$|MOTHERTINCTURE|TINCTURE)$/.test(s) || s === "Q") return { scale: "MT" };
  let m = s.match(/^(\d{1,5})(X|D|DH)$/) ?? s.match(/^(D)(\d{1,5})$/);
  if (m) return { scale: "X", steps: Number(m[1] === "D" ? m[2] : m[1]), factorPerStep: 10 };
  m = s.match(/^(\d{1,5})(C|CH|K)$/) ?? s.match(/^(\d{1,5})$/);
  if (m) return { scale: "C", steps: Number(m[1]), factorPerStep: 100 };
  m = s.match(/^(LM|Q)(\d{1,3})$/) ?? s.match(/^0\/(\d{1,3})$/);
  if (m) return { scale: "LM", steps: Number(m[2] ?? m[1]), factorPerStep: 50000 };
  m = s.match(/^(\d{1,3})(LM)$/);
  if (m) return { scale: "LM", steps: Number(m[1]), factorPerStep: 50000 };
  // Roman-numeral style centesimal potencies: 1M = 1000C, 10M = 10000C, CM = 100000C.
  if (s === "CM") return { scale: "C", steps: 100000, factorPerStep: 100 };
  m = s.match(/^(\d{1,2})M$/);
  if (m) return { scale: "C", steps: Number(m[1]) * 1000, factorPerStep: 100 };
  return null;
}

/** Nominal dilution as a power of ten (12C → 24, i.e. 1 part in 10^24), assuming ideal serial dilution. */
export function nominalDilutionExponent(p: Potency): number | null {
  if (p.scale === "MT") return null;
  return Math.round(p.steps * Math.log10(p.factorPerStep) * 10) / 10;
}

/**
 * Beyond about 10^-24 (12C, 24X) it is unlikely that even one molecule of the original substance remains in a
 * typical dose (Avogadro's number ≈ 6 × 10^23). Used for the plain-language explanation, never as a quality claim.
 */
export const AVOGADRO_EXPONENT = 23.78;
export function likelyNoMoleculesLeft(p: Potency) {
  const e = nominalDilutionExponent(p);
  return e !== null && e >= 24;
}

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
/**
 * Reads an expiry date as printed on a label (03/2028, 3-28, 2028-03, MAR 2028, 12.2027) and returns the last day
 * of that month, which is when a month-only expiry runs out. Returns null when the text cannot be read.
 */
export function parseExpiry(raw: string): Date | null {
  const s = raw.trim().toUpperCase().replace(/^(EXP\.?|EXPIRY|EXPIRES|USE BY|BEST BEFORE)[:\s]*/, "");
  let month: number | null = null, year: number | null = null;
  let m = s.match(/^(\d{1,2})\s*[/.\-]\s*(\d{4}|\d{2})$/);
  if (m) { month = Number(m[1]); year = Number(m[2]); }
  if (!m && (m = s.match(/^(\d{4})\s*[/.\-]\s*(\d{1,2})$/))) { year = Number(m[1]); month = Number(m[2]); }
  if (!m && (m = s.match(/^([A-Z]{3})[A-Z]*\.?\s*[/\-]?\s*(\d{4}|\d{2})$/))) { month = MONTHS.indexOf(m[1]) + 1 || null; year = Number(m[2]); }
  if (!m && (m = s.match(/^(\d{1,2})\s*[/.\-]\s*(\d{1,2})\s*[/.\-]\s*(\d{4})$/))) { month = Number(m[2]); year = Number(m[3]); }
  if (!month || !year || month < 1 || month > 12) return null;
  if (year < 100) year += 2000;
  if (year < 2000 || year > 2100) return null;
  return new Date(Date.UTC(year, month, 0, 23, 59, 59));
}

export type ExpiryState = "expired" | "soon" | "ok" | "unreadable";
export function expiryState(raw: string, now = new Date()): ExpiryState {
  const d = parseExpiry(raw);
  if (!d) return "unreadable";
  if (d.getTime() < now.getTime()) return "expired";
  const soon = new Date(now); soon.setUTCMonth(soon.getUTCMonth() + 3);
  return d.getTime() <= soon.getTime() ? "soon" : "ok";
}

/** Ingredient notes for the label tool: lactose, sugar and alcohol matter for allergies, diabetes, children and pregnancy. */
export function ingredientFlags(text: string): ("lactose" | "sugar" | "alcohol")[] {
  const s = text.toLowerCase();
  const out: ("lactose" | "sugar" | "alcohol")[] = [];
  if (/lactose|milk sugar|सैक्रम लैक्टिस|saccharum lactis/.test(s)) out.push("lactose");
  if (/sucrose|sugar|globules|pills|saccharum(?! lactis)|चीनी|ਖੰਡ/.test(s)) out.push("sugar");
  if (/alcohol|ethanol|ethyl|spirit|अल्कोहल|ਅਲਕੋਹਲ/.test(s)) out.push("alcohol");
  return out;
}

/** Which registration explanation applies to a licence/registration number as typed. */
export function registrationKind(text: string): "aust" | "india" | "other" | null {
  const s = text.trim();
  if (!s) return null;
  if (/AUST\s*[LR]/i.test(s)) return "aust";
  if (/mfg|lic|licen[cs]e|\b(?:AYUSH|HM|HOM)\b|\b\d{1,3}-?HM\b/i.test(s)) return "india";
  return "other";
}

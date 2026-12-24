// Managed fixed pages (Addendum AD phase 6, AD-C1–C3; Master CMS V2 phase 3). Pure: no database, no secrets.
// Draft → In review → Approved → Published (now or at a set time) → Archived; every earlier version is kept as a
// ContentRevision. The author never approves their own page. Health pages (emergency information) need the clinical
// sign-off (content:review) and a Content Administrator cannot approve them (AD-C2). Publishing is content:publish.
// Each language is approved on its own; an unapproved translation is never published (the English text shows) (AD-T2).
// The pages start empty: PARMSUKH never writes their content (no invented emergency or spiritual information).
import { LOCALE_CODES } from "@/i18n/config";

export const MANAGED_PAGES = {
  ABOUT: { path: "/about", health: false },
  CONTACT: { path: "/contact", health: false },
  SPIRITUAL_PROTECTION: { path: "/spiritual-protection", health: false },
  EMERGENCY_INFORMATION: { path: "/emergency-information", health: true },
} as const;
export type ManagedPageKey = keyof typeof MANAGED_PAGES;
export const isManagedPageKey = (k: unknown): k is ManagedPageKey => typeof k === "string" && Object.prototype.hasOwnProperty.call(MANAGED_PAGES, k);
export const pageSlug = (k: ManagedPageKey) => MANAGED_PAGES[k].path.slice(1);
export const keyForSlug = (slug: string): ManagedPageKey | null => (Object.keys(MANAGED_PAGES) as ManagedPageKey[]).find((k) => pageSlug(k) === slug) ?? null;

export const PAGE_STATUSES = ["DRAFT", "IN_REVIEW", "APPROVED", "PUBLISHED", "ARCHIVED"] as const;
export type PageStatus = (typeof PAGE_STATUSES)[number];
export type PageAction = "SUBMIT" | "APPROVE" | "REJECT" | "PUBLISH" | "ARCHIVE" | "RESTORE";
export const PAGE_ACTIONS: Record<PageAction, { from: PageStatus[]; to: PageStatus }> = {
  SUBMIT: { from: ["DRAFT"], to: "IN_REVIEW" },
  APPROVE: { from: ["IN_REVIEW"], to: "APPROVED" },
  REJECT: { from: ["IN_REVIEW", "APPROVED"], to: "DRAFT" },
  PUBLISH: { from: ["APPROVED"], to: "PUBLISHED" },
  ARCHIVE: { from: ["DRAFT", "IN_REVIEW", "APPROVED", "PUBLISHED"], to: "ARCHIVED" },
  RESTORE: { from: ["ARCHIVED"], to: "DRAFT" },
};

export type PagePerm = "content:edit" | "content:editorial" | "content:review" | "content:publish";
/** Why an action is refused (a message key), or null. */
export function pageActionProblem(action: PageAction, page: { key: string; status: string; authorId: string | null }, actor: { uid: string; can: (p: PagePerm) => boolean }): string | null {
  const a = PAGE_ACTIONS[action];
  if (!a) return "unknownAction";
  if (!a.from.includes(page.status as PageStatus)) return "wrongStatus";
  if (!actor.can("content:edit") && !actor.can("content:review")) return "noPermission";
  const health = isManagedPageKey(page.key) && MANAGED_PAGES[page.key].health;
  if (action === "APPROVE" || action === "REJECT") {
    if (health ? !actor.can("content:review") : !actor.can("content:review") && !actor.can("content:editorial")) return health ? "clinicalOnly" : "reviewerOnly";
    if (action === "APPROVE" && page.authorId === actor.uid) return "ownWork";
  }
  if ((action === "PUBLISH" || action === "ARCHIVE" || action === "RESTORE") && !actor.can("content:publish")) return "publisherOnly";
  return null;
}

export type PageTexts = Partial<Record<string, { title: string; body: string; approved?: boolean }>>;
export function parsePageTexts(json: string | null | undefined): PageTexts {
  try { const v = JSON.parse(json || "{}"); return v && typeof v === "object" ? v as PageTexts : {}; } catch { return {}; }
}

export const TITLE_MAX = 120;
export const BODY_MAX = 20000;
export function pageProblems(texts: PageTexts): string[] {
  const out: string[] = [];
  const en = texts.en;
  if (!en || en.title.trim().length < 2) out.push("title");
  if (!en || en.body.trim().length < 20) out.push("body");
  for (const [l, v] of Object.entries(texts)) {
    if (!(LOCALE_CODES as readonly string[]).includes(l)) out.push("language");
    if (v && v.title.length > TITLE_MAX) out.push("titleLong");
    if (v && v.body.length > BODY_MAX) out.push("bodyLong");
  }
  return [...new Set(out)];
}

/** The published text in a language: that language only if it was approved when published, otherwise English. */
export function publishedText(texts: PageTexts, locale: string): { title: string; body: string; lang: string } | null {
  const own = texts[locale];
  if (locale !== "en" && own?.approved && own.title.trim() && own.body.trim()) return { title: own.title, body: own.body, lang: locale };
  const en = texts.en;
  return en && en.title.trim() && en.body.trim() ? { title: en.title, body: en.body, lang: "en" } : null;
}

/** Is the published version showing now? (Published, its time has come, and not archived.) */
export function pageLive(p: { status: string; publishedJson: string; publishAt: Date | null }, now = new Date()): boolean {
  if (p.status === "ARCHIVED" || !p.publishedJson) return false;
  return !p.publishAt || p.publishAt <= now;
}

/**
 * The page text as safe blocks: blank lines separate paragraphs, "## " starts a heading, "- " a list item. No HTML is
 * ever interpreted (the page renders these as text), so an editor cannot inject markup or scripts.
 */
export type Block = { kind: "h"; text: string } | { kind: "p"; text: string } | { kind: "ul"; items: string[] };
export function toBlocks(body: string): Block[] {
  const out: Block[] = [];
  for (const chunk of body.replace(/\r\n/g, "\n").split(/\n{2,}/)) {
    const lines = chunk.split("\n").map((l) => l.trimEnd()).filter((l) => l.trim());
    if (!lines.length) continue;
    if (lines.length === 1 && lines[0].startsWith("## ")) { out.push({ kind: "h", text: lines[0].slice(3).trim() }); continue; }
    if (lines.every((l) => l.trimStart().startsWith("- "))) { out.push({ kind: "ul", items: lines.map((l) => l.trimStart().slice(2).trim()) }); continue; }
    out.push({ kind: "p", text: lines.join("\n") });
  }
  return out;
}

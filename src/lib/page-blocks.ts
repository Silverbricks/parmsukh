// Growth Centre phase 9: the block page builder. Staff build their own pages (/pages/{address}) from a few safe blocks.
// The pages use the managed-page workflow (draft → review → approve → publish, versions, per-language approval).
// Pure: no database. Blocks are plain data rendered as text: no HTML or script is ever interpreted.
import { localHrefOk } from "./menu-rules";

export const BLOCK_TYPES = ["heading", "text", "image", "button", "notice"] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];
export const NOTICE_TONES = ["info", "safety"] as const;
export type PageBlock =
  | { type: "heading"; text: string }
  | { type: "text"; text: string }
  | { type: "image"; media: string; alt: string; caption: string }
  | { type: "button"; label: string; href: string }
  | { type: "notice"; tone: (typeof NOTICE_TONES)[number]; text: string };

export const MAX_BLOCKS = 40;
export const HEADING_MAX = 160;
export const TEXT_MAX = 4000;
export const LABEL_MAX = 60;
export const ALT_MAX = 200;

/** Builder page addresses: /pages/{slug}, lower case words joined by hyphens. */
export const PAGE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const slugOk = (s: string) => PAGE_SLUG.test(s) && s.length >= 3 && s.length <= 60;
export const customKey = (slug: string) => `c-${slug}`;
export const isCustomKey = (k: unknown): k is string => typeof k === "string" && k.startsWith("c-") && slugOk(k.slice(2));
export const customPath = (slug: string) => `/pages/${slug}`;

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\r\n/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max) : "");
const line = (v: unknown, max: number) => clean(v, max).replace(/\s*\n\s*/g, " ");

/** A button may lead to a page on this site or to an https address (no credentials, no port). */
export function buttonHrefOk(href: string): boolean {
  if (href.startsWith("/")) return localHrefOk(href);
  try {
    const u = new URL(href);
    return u.protocol === "https:" && !u.username && !u.password && !u.port && href.length <= 300;
  } catch { return false; }
}

/** One block from untrusted data (a form or stored JSON), or null when its type is unknown. */
export function cleanBlock(o: Record<string, unknown>): PageBlock | null {
  switch (o.type) {
    case "heading": return { type: "heading", text: line(o.text, HEADING_MAX) };
    case "text": return { type: "text", text: clean(o.text, TEXT_MAX) };
    case "image": return { type: "image", media: line(o.media, 40), alt: line(o.alt, ALT_MAX), caption: line(o.caption, ALT_MAX) };
    case "button": return { type: "button", label: line(o.label, LABEL_MAX), href: line(o.href, 300) };
    case "notice": return { type: "notice", tone: o.tone === "safety" ? "safety" : "info", text: clean(o.text, TEXT_MAX) };
    default: return null;
  }
}

export function parseBlocks(v: unknown): PageBlock[] {
  if (!Array.isArray(v)) return [];
  return v.slice(0, MAX_BLOCKS).map((b) => (b && typeof b === "object" ? cleanBlock(b as Record<string, unknown>) : null)).filter((b): b is PageBlock => !!b);
}

/** Is a block still empty (a newly added block not yet filled in)? */
export function blockEmpty(b: PageBlock): boolean {
  switch (b.type) {
    case "heading": case "text": case "notice": return !b.text;
    case "image": return !b.media;
    case "button": return !b.label && !b.href;
  }
}

/**
 * Problems in one language's blocks. On save only broken values are refused (a bad link, a missing picture or its
 * description); on submit for review the page also needs at least one block and no empty ones.
 */
export function blockProblems(blocks: PageBlock[], opts: { forReview: boolean; mediaIds?: ReadonlySet<string> }): string[] {
  const p: string[] = [];
  if (blocks.length > MAX_BLOCKS) p.push("blocksTooMany");
  for (const b of blocks) {
    if (opts.forReview && blockEmpty(b)) p.push("blockEmpty");
    if (b.type === "button" && !blockEmpty(b) && (!b.label || !buttonHrefOk(b.href))) p.push("blockLink");
    if (b.type === "image" && b.media) {
      if (opts.mediaIds && !opts.mediaIds.has(b.media)) p.push("blockImage");
      if (b.alt.length < 3) p.push("blockAlt");
    }
  }
  if (opts.forReview && !blocks.some((b) => !blockEmpty(b))) p.push("blocksNone");
  return [...new Set(p)];
}

/** Reads one language's blocks from the editor form: order by the position boxes, drop ticked ones, add a new one. */
export function blocksFromForm(get: (name: string) => string, lang: string): PageBlock[] {
  const n = Math.min(MAX_BLOCKS, Math.max(0, Number(get(`blk_${lang}_count`)) || 0));
  const rows: { pos: number; i: number; b: PageBlock }[] = [];
  for (let i = 0; i < n; i++) {
    const f = (k: string) => get(`blk_${lang}_${i}_${k}`);
    if (f("del") === "on") continue;
    const b = cleanBlock({ type: f("type"), text: f("text"), media: f("media"), alt: f("alt"), caption: f("caption"), label: f("label"), href: f("href"), tone: f("tone") });
    if (!b) continue;
    const pos = Number(f("pos"));
    rows.push({ pos: Number.isFinite(pos) ? pos : i + 1, i, b });
  }
  rows.sort((a, b) => a.pos - b.pos || a.i - b.i);
  const out = rows.map((r) => r.b);
  const add = get(`blk_${lang}_add`);
  if ((BLOCK_TYPES as readonly string[]).includes(add) && out.length < MAX_BLOCKS) out.push(cleanBlock({ type: add })!);
  return out;
}

/** Who may open a builder page (the same audiences as the Feature Control Centre). */
export const PAGE_AUDIENCES = ["PUBLIC", "MEMBERS", "STAFF"] as const;
export type PageAudience = (typeof PAGE_AUDIENCES)[number];
export const audienceOf = (v: unknown): PageAudience => ((PAGE_AUDIENCES as readonly string[]).includes(v as string) ? (v as PageAudience) : "PUBLIC");
/** May this visitor see a page with this audience? */
export function audienceAllows(a: PageAudience, viewer: "GUEST" | "MEMBER" | "STAFF"): boolean {
  return a === "PUBLIC" || (a === "MEMBERS" && viewer !== "GUEST") || (a === "STAFF" && viewer === "STAFF");
}

/**
 * Page-level settings of a builder page: search engines and sharing. They apply at once (they hold no content), are
 * changed only by publishers or the SEO team, and every change is audited. Titles and descriptions per language are
 * part of the reviewed text instead.
 */
export type PageSettings = { noindex: boolean; canonical: string; ogImage: string };
export const SITE_ORIGIN = "https://www.parmsukh.com";
/** A canonical address must be a page of this site: a path, or the same path on the PARMSUKH address. */
export function canonicalOk(v: string): boolean {
  if (!v) return true;
  if (v.startsWith("/")) return localHrefOk(v) && !v.includes("?") && !v.includes("#");
  return v.startsWith(`${SITE_ORIGIN}/`) && localHrefOk(v.slice(SITE_ORIGIN.length)) && !v.includes("?") && !v.includes("#");
}
export function parseSettings(json: string | null | undefined): PageSettings {
  let o: Record<string, unknown> = {};
  try { const v = JSON.parse(json || "{}"); if (v && typeof v === "object") o = v; } catch { /* defaults */ }
  const canonical = line(o.canonical, 300);
  return { noindex: o.noindex === true, canonical: canonicalOk(canonical) ? canonical : "", ogImage: line(o.ogImage, 40) };
}
export const SEO_TITLE_MAX = 70;
export const DESCRIPTION_MAX = 300;

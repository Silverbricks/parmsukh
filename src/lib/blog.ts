/**
 * P5 Blogs (owner decision 18 Dec 2026). Pure helpers shared by the server, the pages and the tests: reading time,
 * tags, automatic web addresses, share links and the blog's own list rules. Blog posts are a knowledge system
 * ("BLOG"), so they use the knowledge engine's workflow, revisions, translations and media; nothing here touches
 * the database.
 */
import { normaliseTags } from "./media-rules";

export const BLOG_PAGE_SIZE = 12;

/** A short blog date ("19 Dec 2026") on India time, as the post page shows it, whatever the server clock zone. */
export function blogDate(d: Date, intl = "en-IN"): string {
  return new Intl.DateTimeFormat(intl, { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(d);
}

/** Minutes to read, at 200 words a minute, at least 1. The body's markup signs are not counted as words. */
export function readingMinutes(body: string): number {
  const words = body.replace(/\[\[[^\]]*\]\]/g, " ").replace(/^[#!ETiS~>-]+\s?/gm, " ").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return Math.max(1, Math.round(words / 200));
}

/** Tags are kept as ",a,b," (the media library's format), lower case, at most ten. */
export const normaliseBlogTags = normaliseTags;
export const tagList = (tags: string) => tags.split(",").map((x) => x.trim()).filter(Boolean);

/** A web address from a title: "Eat Well in Winter!" → "eat-well-in-winter". Latin letters and digits only. */
export function slugFromTitle(title: string): string {
  return title.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70).replace(/-+$/, "");
}

/** The first free address: "slug", then "slug-2", "slug-3", … (taken() says whether one is in use). */
export async function freeSlug(base: string, taken: (slug: string) => Promise<boolean>): Promise<string | null> {
  if (!base) return null;
  for (let n = 1; n <= 50; n++) {
    const s = n === 1 ? base : `${base}-${n}`;
    if (!(await taken(s))) return s;
  }
  return null;
}

/** Plain share links (no third-party scripts or tracking pixels on the page). */
export function shareLinks(url: string, title: string) {
  const u = encodeURIComponent(url), t = encodeURIComponent(title);
  return [
    { key: "whatsapp", href: `https://wa.me/?text=${t}%20${u}` },
    { key: "facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { key: "x", href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
    { key: "linkedin", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { key: "email", href: `mailto:?subject=${t}&body=${u}` },
  ] as const;
}

/** Search on /blogs: every word must appear in the title, summary or tags (case ignored). */
export function matchesSearch(a: { title: string; summary: string; tags?: string }, q: string): boolean {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8);
  if (!words.length) return true;
  const hay = `${a.title} ${a.summary} ${a.tags ?? ""}`.toLowerCase();
  return words.every((w) => hay.includes(w));
}

/** Whether a published article's clinical review is overdue (YYYY-MM-DD, compared in UTC). */
export const reviewOverdue = (reviewDue: string | null | undefined, now = new Date()) => !!reviewDue && reviewDue < now.toISOString().slice(0, 10);

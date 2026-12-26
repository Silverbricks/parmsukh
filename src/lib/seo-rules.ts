// Growth Centre phase 2 (26 Dec 2026): SEO Centre rules. Search engine verification codes, the page check
// (missing or over-long titles and descriptions) and the internal broken-link check. Pure functions, unit-tested.

export const SEO_VERIFICATION_KEY = "seo.verification";
export const SEO_LINKCHECK_KEY = "seo.linkcheck";
export const TITLE_IDEAL = 60;
export const DESCRIPTION_IDEAL = 160;
/** Pages fetched in one broken-link check (the sitemap is larger only if the site grows a lot). */
export const LINKCHECK_MAX_PAGES = 400;
export const LINKCHECK_MAX_BROKEN = 200;

export type Verification = { google: string; bing: string };
export const EMPTY_VERIFICATION: Verification = { google: "", bing: "" };

/** A verification code as Google and Bing issue them: letters, digits, "-" and "_" only, so it cannot break the page. */
export const verificationOk = (v: string) => /^[A-Za-z0-9_-]{8,100}$/.test(v);

/** Accepts the bare code or the whole meta tag the search engine shows, and keeps just the code. */
export function verificationCode(raw: string): string {
  const v = raw.trim();
  const m = v.match(/content\s*=\s*["']([^"']*)["']/i);
  return (m ? m[1] : v).trim();
}

export function parseVerification(json: string | null | undefined): Verification {
  try {
    const o = JSON.parse(json ?? "{}") as Record<string, unknown>;
    const pick = (x: unknown) => (typeof x === "string" && verificationOk(x) ? x : "");
    return { google: pick(o?.google), bing: pick(o?.bing) };
  } catch { return { ...EMPTY_VERIFICATION }; }
}

export type SeoIssue = "noTitle" | "titleLong" | "noDescription" | "descriptionLong" | "noindex";
export const SEO_ISSUES: readonly SeoIssue[] = ["noTitle", "titleLong", "noDescription", "descriptionLong", "noindex"];

/**
 * What a search result for the page would lack. A page without its own SEO title still has its normal title, and
 * one without a description still has a fallback (its summary), so those are advice, not errors.
 */
export function seoIssues(p: { seoTitle: string; seoDescription: string; noindex?: boolean }): SeoIssue[] {
  const out: SeoIssue[] = [];
  const title = p.seoTitle.trim(); const desc = p.seoDescription.trim();
  if (!title) out.push("noTitle"); else if (title.length > TITLE_IDEAL) out.push("titleLong");
  if (!desc) out.push("noDescription"); else if (desc.length > DESCRIPTION_IDEAL) out.push("descriptionLong");
  if (p.noindex) out.push("noindex");
  return out;
}

/**
 * The internal links on a page: <a href> values on this site, as paths without the fragment. Mail, phone, script and
 * other sites' links are left out; "/hi/…" and "/pa/…" stay as they are (they are real addresses).
 */
export function internalLinks(html: string, origin: string): string[] {
  const out = new Set<string>();
  const re = /<a\b[^>]*?\shref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let m: RegExpExecArray | null;
  const host = new URL(origin).host;
  while ((m = re.exec(html))) {
    const raw = (m[1] ?? m[2] ?? "").replace(/&amp;/g, "&").trim();
    if (!raw || raw.startsWith("#") || /^(mailto|tel|javascript|data|sms|whatsapp):/i.test(raw)) continue;
    let u: URL;
    try { u = new URL(raw, origin); } catch { continue; }
    if (u.host !== host || !/^https?:$/.test(u.protocol)) continue;
    // Files and admin pages are not part of the public site check.
    if (u.pathname.startsWith("/api/") || u.pathname.startsWith("/admin") || u.pathname.startsWith("/_next/")) continue;
    out.add(u.pathname + u.search);
  }
  return [...out];
}

export type BrokenLink = { from: string; href: string; status: number };
export type LinkReport = { state: "idle" | "running" | "done" | "failed"; startedAt: string; finishedAt: string; by: string; pages: number; links: number; broken: BrokenLink[] };
export const EMPTY_REPORT: LinkReport = { state: "idle", startedAt: "", finishedAt: "", by: "", pages: 0, links: 0, broken: [] };

export function parseLinkReport(json: string | null | undefined): LinkReport {
  try {
    const o = JSON.parse(json ?? "null");
    if (!o || typeof o !== "object") return { ...EMPTY_REPORT };
    const state = ["idle", "running", "done", "failed"].includes(o.state) ? o.state : "idle";
    const broken: BrokenLink[] = Array.isArray(o.broken)
      ? o.broken.filter((b: unknown) => b && typeof b === "object").map((b: Record<string, unknown>) => ({ from: String(b.from ?? ""), href: String(b.href ?? ""), status: Number(b.status) || 0 })).slice(0, LINKCHECK_MAX_BROKEN)
      : [];
    return { state, startedAt: String(o.startedAt ?? ""), finishedAt: String(o.finishedAt ?? ""), by: String(o.by ?? ""), pages: Number(o.pages) || 0, links: Number(o.links) || 0, broken };
  } catch { return { ...EMPTY_REPORT }; }
}

/** A check still marked running after this long was interrupted (for example by a restart) and may be started again. */
export const LINKCHECK_STALE_MS = 30 * 60 * 1000;
export const linkCheckRunning = (r: LinkReport, now: number) => r.state === "running" && now - Date.parse(r.startedAt || "0") < LINKCHECK_STALE_MS;

/** An answer counts as broken when the page is missing or fails; redirects and sign-in pages are reported by status. */
export const brokenStatus = (status: number) => status === 0 || status === 404 || status === 410 || status >= 500;

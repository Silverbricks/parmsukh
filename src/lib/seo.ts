import "server-only";
import { db } from "./db";
import { siteUrl } from "./site";
import { articleHref, knowledgeCategoryHref } from "./knowledge-systems";
import sitemap from "@/app/sitemap";
import {
  LINKCHECK_MAX_BROKEN, LINKCHECK_MAX_PAGES, SEO_LINKCHECK_KEY, brokenStatus, internalLinks, parseLinkReport, seoIssues,
  type BrokenLink, type LinkReport, type SeoIssue,
} from "./seo-rules";

const read = async (key: string) => (await db.clinicSetting.findUnique({ where: { key } }).catch(() => null))?.value ?? null;
const put = (key: string, value: string) => db.clinicSetting.upsert({ where: { key }, update: { value }, create: { key, value } });

export { getVerification } from "./site-settings";
export async function getLinkReport(): Promise<LinkReport> { return parseLinkReport(await read(SEO_LINKCHECK_KEY)); }

export type PageCheckRow = { kind: "condition" | "article" | "category"; name: string; publicHref: string; editHref: string; issues: SeoIssue[] };

/** Every published page with its own SEO fields, and what its search result would lack. */
export async function pageCheck(): Promise<PageCheckRow[]> {
  const now = new Date();
  const [conditions, articles, categories] = await Promise.all([
    db.healthCondition.findMany({ where: { status: "PUBLISHED", linkTo: "" }, select: { id: true, name: true, slug: true, seoTitle: true, seoDescription: true }, orderBy: { name: "asc" } }),
    db.knowledgeArticle.findMany({
      where: { status: "PUBLISHED", OR: [{ publishAt: null }, { publishAt: { lte: now } }], category: { active: true } },
      select: { id: true, title: true, slug: true, system: true, seoTitle: true, seoDescription: true, noindex: true, category: { select: { slug: true, section: true } } }, orderBy: { title: "asc" },
    }),
    db.knowledgeCategory.findMany({ where: { active: true, system: "SEXUAL_HEALTH" }, select: { id: true, name: true, slug: true, system: true, section: true, seoTitle: true, seoDescription: true }, orderBy: { name: "asc" } }),
  ]);
  return [
    ...conditions.map((c) => ({ kind: "condition" as const, name: c.name, publicHref: `/health-library/${c.slug}`, editHref: `/admin/conditions/${c.id}`, issues: seoIssues(c) })),
    ...articles.map((a) => ({ kind: "article" as const, name: a.title, publicHref: articleHref(a.system, a), editHref: `/admin/knowledge/${a.id}`, issues: seoIssues(a) })),
    ...categories.map((c) => ({ kind: "category" as const, name: c.name, publicHref: knowledgeCategoryHref(c.system, c.slug, c.section ?? undefined), editHref: "/admin/knowledge/categories?system=SEXUAL_HEALTH", issues: seoIssues(c) })),
  ];
}

const local = () => `http://localhost:${process.env.PORT || "3000"}`;
async function fetchPage(path: string, wantBody: boolean): Promise<{ status: number; body: string }> {
  try {
    const r = await fetch(local() + path, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(15000), headers: { "x-parmsukh-link-check": "1" } });
    return { status: r.status, body: wantBody && r.status === 200 ? await r.text() : "" };
  } catch {
    return { status: 0, body: "" };
  }
}

/**
 * Opens every public page in the sitemap (up to LINKCHECK_MAX_PAGES) on this server, collects its internal links and
 * checks each address once. Runs in the background; the result replaces the stored report. Read-only: it changes no
 * content and sends nothing outside the server.
 */
export async function runLinkCheck(by: string): Promise<void> {
  const startedAt = new Date().toISOString();
  const report: LinkReport = { state: "running", startedAt, finishedAt: "", by, pages: 0, links: 0, broken: [] };
  await put(SEO_LINKCHECK_KEY, JSON.stringify(report));
  try {
    const base = siteUrl();
    const pages = [...new Set((await sitemap()).map((e) => e.url.slice(base.length) || "/"))].slice(0, LINKCHECK_MAX_PAGES);
    const status = new Map<string, number>();
    const found: { from: string; href: string }[] = [];
    const queue = [...pages];
    const worker = async () => {
      for (let p = queue.shift(); p !== undefined; p = queue.shift()) {
        const r = await fetchPage(p, true);
        status.set(p, r.status);
        report.pages++;
        for (const href of internalLinks(r.body, base)) found.push({ from: p, href });
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    const targets = [...new Set(found.map((f) => f.href))].filter((h) => !status.has(h));
    report.links = new Set(found.map((f) => f.href)).size;
    const tq = [...targets];
    const tworker = async () => { for (let h = tq.shift(); h !== undefined; h = tq.shift()) status.set(h, (await fetchPage(h, false)).status); };
    await Promise.all([tworker(), tworker(), tworker(), tworker()]);
    const broken: BrokenLink[] = [];
    for (const p of pages) if (brokenStatus(status.get(p) ?? 0)) broken.push({ from: "sitemap", href: p, status: status.get(p) ?? 0 });
    for (const f of found) { const st = status.get(f.href) ?? 0; if (brokenStatus(st)) broken.push({ ...f, status: st }); }
    await put(SEO_LINKCHECK_KEY, JSON.stringify({ ...report, state: "done", finishedAt: new Date().toISOString(), broken: broken.slice(0, LINKCHECK_MAX_BROKEN) }));
  } catch (e) {
    console.error("[seo] link check failed:", e instanceof Error ? e.message : "unknown error");
    await put(SEO_LINKCHECK_KEY, JSON.stringify({ ...report, state: "failed", finishedAt: new Date().toISOString() })).catch(() => {});
  }
}

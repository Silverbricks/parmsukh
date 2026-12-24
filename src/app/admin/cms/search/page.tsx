import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can, type Permission } from "@/lib/rbac";
import { PageHeader } from "@/components/ui";
import { MANAGED_PAGES, parsePageTexts, type ManagedPageKey } from "@/lib/managed-page-rules";
import { parseTexts } from "@/lib/announcement-rules";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

type Hit = { kind: string; title: string; status: string; href: string };
type Source = { kind: string; perm: Permission; find: (q: string) => Promise<Hit[]> };

const TAKE = 15;
/**
 * Central CMS search (Addendum AD phase 6; Master CMS V2 phase 2 "central search"): titles and names across every kind of
 * content, each kind only for staff who may open it. Never searches member records, support conversations or enquiries.
 */
const SOURCES: Source[] = [
  { kind: "article", perm: "content:edit", find: async (q) => (await db.knowledgeArticle.findMany({ where: { OR: [{ title: { contains: q } }, { slug: { contains: q } }] }, take: TAKE, select: { id: true, title: true, status: true, system: true } })).map((r) => ({ kind: "article", title: `${r.title} · ${r.system}`, status: r.status, href: `/admin/knowledge/${r.id}` })) },
  { kind: "faq", perm: "content:edit", find: async (q) => (await db.knowledgeFaq.findMany({ where: { question: { contains: q } }, take: TAKE, select: { id: true, question: true, status: true } })).map((r) => ({ kind: "faq", title: r.question, status: r.status, href: `/admin/knowledge/faqs/${r.id}` })) },
  { kind: "condition", perm: "content:edit", find: async (q) => (await db.healthCondition.findMany({ where: { OR: [{ name: { contains: q } }, { slug: { contains: q } }] }, take: TAKE, select: { id: true, name: true, status: true } })).map((r) => ({ kind: "condition", title: r.name, status: r.status, href: `/admin/conditions/${r.id}` })) },
  { kind: "library", perm: "content:edit", find: async (q) => (await db.libraryEntry.findMany({ where: { OR: [{ title: { contains: q } }, { slug: { contains: q } }] }, take: TAKE, select: { id: true, title: true, status: true } })).map((r) => ({ kind: "library", title: r.title, status: r.status, href: `/admin/library/${r.id}` })) },
  { kind: "anatomy", perm: "content:edit", find: async (q) => (await db.anatomyPage.findMany({ where: { OR: [{ title: { contains: q } }, { slug: { contains: q } }] }, take: TAKE, select: { id: true, title: true, status: true } })).map((r) => ({ kind: "anatomy", title: r.title, status: r.status, href: `/admin/anatomy/${r.id}` })) },
  { kind: "product", perm: "products:manage", find: async (q) => (await db.product.findMany({ where: { OR: [{ name: { contains: q } }, { slug: { contains: q } }] }, take: TAKE, select: { id: true, name: true, status: true } })).map((r) => ({ kind: "product", title: r.name, status: r.status, href: `/admin/products/${r.id}` })) },
  { kind: "media", perm: "media:manage", find: async (q) => (await db.mediaAsset.findMany({ where: { OR: [{ title: { contains: q } }, { tags: { contains: q.toLowerCase() } }] }, take: TAKE, select: { id: true, title: true, kind: true } })).map((r) => ({ kind: "media", title: r.title, status: r.kind, href: `/admin/media/${r.id}` })) },
  { kind: "banner", perm: "site:manage", find: async (q) => (await db.banner.findMany({ where: { heading: { contains: q } }, take: TAKE, select: { id: true, heading: true, active: true, placement: true } })).map((r) => ({ kind: "banner", title: r.heading, status: r.active ? "ACTIVE" : "PAUSED", href: `/admin/banners?placement=${r.placement}` })) },
  { kind: "template", perm: "marketing:manage", find: async (q) => (await db.messageTemplate.findMany({ where: { name: { contains: q } }, take: TAKE, select: { id: true, name: true, status: true } })).map((r) => ({ kind: "template", title: r.name, status: r.status, href: `/admin/marketing/templates/${r.id}` })) },
  {
    kind: "announcement", perm: "announcements:manage",
    // Wording is stored per language as JSON: the database narrows by text, the English heading is what is shown.
    find: async (q) => (await db.scheduledAnnouncement.findMany({ where: { textsJson: { contains: q } }, take: TAKE, select: { id: true, textsJson: true, status: true } }))
      .map((r) => ({ kind: "announcement", title: parseTexts(r.textsJson).en?.heading ?? r.id, status: r.status, href: `/admin/announcements/${r.id}` })),
  },
  {
    kind: "page", perm: "content:edit",
    find: async (q) => {
      const rows = await db.managedPage.findMany({ select: { key: true, status: true, textsJson: true } });
      const lq = q.toLowerCase();
      return rows.filter((r) => r.key.toLowerCase().includes(lq) || (parsePageTexts(r.textsJson).en?.title ?? "").toLowerCase().includes(lq) || MANAGED_PAGES[r.key as ManagedPageKey]?.path.includes(lq))
        .map((r) => ({ kind: "page", title: parsePageTexts(r.textsJson).en?.title || r.key, status: r.status, href: `/admin/cms/pages/${r.key}` }));
    },
  },
];

export default async function CmsSearch({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const s = await requirePermission("admin:access");
  const [sp, t] = await Promise.all([searchParams, getT()]);
  const q = (sp.q ?? "").trim().slice(0, 80);
  const mine = SOURCES.filter((src) => can(s.role, src.perm));
  const results = q.length >= 2 ? await Promise.all(mine.map(async (src) => ({ kind: src.kind, hits: await src.find(q).catch(() => [] as Hit[]) }))) : [];
  const total = results.reduce((n, r) => n + r.hits.length, 0);
  return (
    <div className="space-y-6" data-testid="cms-search">
      <PageHeader title={t("adminCms.search.title")} sub={t("adminCms.search.sub")} />
      <form className="card flex flex-wrap gap-2" action="/admin/cms/search">
        <input className="input max-w-md flex-1" name="q" defaultValue={q} minLength={2} maxLength={80} placeholder={t("adminCms.search.placeholder")} aria-label={t("adminCms.search.placeholder")} />
        <button className="btn-primary">{t("adminCms.search.go")}</button>
      </form>
      <p className="text-xs text-charcoal-600">{t("adminCms.search.scope", { kinds: mine.map((m) => t(`adminCms.search.kind.${m.kind}`)).join(", ") || "—" })}</p>
      {q.length >= 2 && <p className="text-sm" data-testid="cms-search-count">{t("adminCms.search.count", { n: total })}</p>}
      {results.filter((r) => r.hits.length).map((r) => (
        <section key={r.kind} className="card" data-testid={`cms-search-${r.kind}`}>
          <h2 className="section-title mb-2">{t(`adminCms.search.kind.${r.kind}`)}</h2>
          <ul className="divide-y divide-ivory-200 text-sm">
            {r.hits.map((h) => (
              <li key={h.href} className="flex flex-wrap items-center gap-3 py-2">
                <Link href={h.href} className="font-medium text-forest-700 underline">{h.title}</Link>
                <span className="badge bg-ivory-200 text-charcoal-700">{h.status}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

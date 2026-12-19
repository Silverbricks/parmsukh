import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { blogDate } from "@/lib/blog";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";

/**
 * Blog desk (P5, owner decision 18 Dec 2026): the review queues, the content calendar (scheduled posts and clinical
 * review dates), overdue reviews, reading numbers, featured, AI-assisted and withdrawn posts, and the editorial policy.
 * Every list links to the post's own page, where the workflow buttons are. Nothing here publishes or approves.
 */
export default async function BlogDesk() {
  await requirePermission("content:edit");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const now = new Date(), today = now.toISOString().slice(0, 10);
  const in60 = new Date(now.getTime() + 60 * 86400_000), in60s = in60.toISOString().slice(0, 10);
  const sel = { id: true, title: true, status: true, publishAt: true, publishedAt: true, reviewDue: true, views: true, authorName: true } as const;
  const where = { system: "BLOG" };
  const [counts, scheduled, dueSoon, overdue, popular, featured, ai, withdrawn, total] = await Promise.all([
    db.knowledgeArticle.groupBy({ by: ["status"], where, _count: true }),
    db.knowledgeArticle.findMany({ where: { ...where, status: { in: ["APPROVED", "PUBLISHED"] }, publishAt: { gt: now, lte: in60 } }, orderBy: { publishAt: "asc" }, select: sel }),
    db.knowledgeArticle.findMany({ where: { ...where, status: "PUBLISHED", reviewDue: { gte: today, lte: in60s } }, orderBy: { reviewDue: "asc" }, select: sel }),
    db.knowledgeArticle.findMany({ where: { ...where, status: "PUBLISHED", reviewDue: { lt: today } }, orderBy: { reviewDue: "asc" }, select: sel }),
    db.knowledgeArticle.findMany({ where: { ...where, status: "PUBLISHED" }, orderBy: [{ views: "desc" }, { publishedAt: "desc" }], take: 10, select: sel }),
    db.knowledgeArticle.findMany({ where: { ...where, featured: true }, select: sel }),
    db.knowledgeArticle.findMany({ where: { ...where, aiAssisted: true, status: { not: "ARCHIVED" } }, orderBy: { updatedAt: "desc" }, select: sel }),
    db.knowledgeArticle.findMany({ where: { ...where, status: "ARCHIVED", withdrawnAt: { not: null } }, orderBy: { withdrawnAt: "desc" }, select: { ...sel, withdrawnAt: true, withdrawnNote: true } }),
    db.knowledgeArticle.aggregate({ where: { ...where, status: "PUBLISHED" }, _sum: { views: true } }),
  ]);
  const n = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const queue: [string, string, number][] = [
    ["DRAFT", t("adminKnowledge.status.DRAFT"), n("DRAFT")], ["CHANGES_REQUESTED", t("adminKnowledge.status.CHANGES_REQUESTED"), n("CHANGES_REQUESTED")],
    ["IN_REVIEW", t("adminKnowledge.status.EDITORIAL_REVIEW"), n("IN_REVIEW")], ["CLINICAL_REVIEW", t("adminKnowledge.status.CLINICAL_REVIEW"), n("CLINICAL_REVIEW")],
    ["APPROVED", t("adminKnowledge.status.APPROVED"), n("APPROVED")], ["PUBLISHED", t("adminKnowledge.status.PUBLISHED"), n("PUBLISHED")],
  ];
  type Row = { id: string; title: string; views: number; publishAt: Date | null; reviewDue: string | null };
  const list = (rows: Row[], extra: (r: Row) => React.ReactNode, testid: string) => rows.length
    ? <ul className="space-y-1 text-sm" data-testid={testid}>{rows.map((r) => <li key={r.id} className="flex flex-wrap justify-between gap-2"><Link href={`/admin/knowledge/${r.id}`} className="text-forest-700 underline">{r.title}</Link><span className="text-charcoal-600">{extra(r)}</span></li>)}</ul>
    : <p className="text-sm text-charcoal-500" data-testid={testid}>{t("blogDesk.none")}</p>;
  return (
    <div className="space-y-6">
      <PageHeader title={t("blogDesk.title")} sub={t("blogDesk.sub")} actions={<><Link href="/admin/knowledge?system=BLOG" className="btn-outline">{t("blogDesk.allPosts")}</Link><Link href="/admin/knowledge/new?system=BLOG" className="btn-primary">{t("blogDesk.newPost")}</Link></>} />
      <section className="card" data-testid="blog-queue">
        <h2 className="section-title mb-3">{t("blogDesk.queue")}</h2>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {queue.map(([k, label, c]) => <Link key={k} href={`/admin/knowledge?system=BLOG&status=${k}`} className="rounded-lg border border-ivory-200 p-3 hover:bg-ivory-50"><div className="text-2xl font-semibold">{c}</div><div className="text-xs text-charcoal-600">{label}</div></Link>)}
        </div>
      </section>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card"><h2 className="section-title mb-2">{t("blogDesk.calendar")}</h2><p className="mb-2 text-xs text-charcoal-500">{t("blogDesk.calendarSub")}</p>
          {list(scheduled, (r) => t("blogDesk.goesLive", { date: fmtDateTime(r.publishAt!, intl) }), "blog-calendar")}
          <h3 className="mt-4 mb-1 text-sm font-semibold">{t("blogDesk.reviewsDue")}</h3>
          {list(dueSoon, (r) => fmtDate(r.reviewDue!, intl), "blog-reviews-due")}
        </section>
        <section className="card"><h2 className="section-title mb-2 text-red-800">{t("blogDesk.overdue")}</h2><p className="mb-2 text-xs text-charcoal-500">{t("blogDesk.overdueSub")}</p>
          {list(overdue, (r) => fmtDate(r.reviewDue!, intl), "blog-overdue")}
        </section>
        <section className="card"><h2 className="section-title mb-2">{t("blogDesk.performance")}</h2><p className="mb-2 text-xs text-charcoal-500">{t("blogDesk.performanceSub", { n: total._sum.views ?? 0 })}</p>
          {list(popular, (r) => t("adminKnowledge.views", { n: r.views }), "blog-popular")}
        </section>
        <section className="card"><h2 className="section-title mb-2">{t("blogDesk.featured")}</h2>
          {list(featured, () => "", "blog-featured-list")}
          <h3 className="mt-4 mb-1 text-sm font-semibold">{t("blogDesk.ai")}</h3><p className="mb-2 text-xs text-charcoal-500">{t("blogDesk.aiSub")}</p>
          {list(ai, () => "", "blog-ai-list")}
        </section>
        <section className="card"><h2 className="section-title mb-2">{t("blogDesk.withdrawn")}</h2>
          {withdrawn.length ? <ul className="space-y-2 text-sm" data-testid="blog-withdrawn-list">{withdrawn.map((w) => <li key={w.id}><Link href={`/admin/knowledge/${w.id}`} className="text-forest-700 underline">{w.title}</Link> <span className="text-xs text-charcoal-500">{blogDate(w.withdrawnAt!, intl)}</span><div className="text-xs text-charcoal-600">{w.withdrawnNote}</div></li>)}</ul> : <p className="text-sm text-charcoal-500">{t("blogDesk.none")}</p>}
        </section>
        <section className="card" data-testid="blog-ai-assistant"><h2 className="section-title mb-2">{t("blogDesk.aiAssistant")}</h2>
          <p className="text-sm"><span className="rounded bg-ivory-100 px-2 py-0.5 font-semibold">{t("blogDesk.aiOff")}</span></p>
          <p className="mt-2 text-sm text-charcoal-600">{t("blogDesk.aiOffText")}</p>
        </section>
      </div>
      <section className="card" data-testid="blog-policy">
        <h2 className="section-title mb-2">{t("blogDesk.policy")}</h2>
        <p className="mb-2 text-xs text-charcoal-500">{t("blogDesk.policySub")}</p>
        <ol className="list-decimal space-y-1 pl-5 text-sm">{Array.from({ length: 10 }, (_, i) => <li key={i}>{t(`blogDesk.rule${i + 1}`)}</li>)}</ol>
        <Link href="/admin/translations?locale=en&ns=blogDesk" className="mt-3 inline-block text-sm text-forest-700 underline">{t("blogDesk.editPolicy")}</Link>
      </section>
    </div>
  );
}

import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { shArticleProblems } from "@/lib/sexual-health";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";

/**
 * Sexual Health desk (owner SRS, 20 Dec 2026): the review queue, pages per topic and status, SEO completion, pages that
 * do not yet meet the medical template, and recently changed pages. Every list links to the page's own admin screen,
 * where the workflow buttons are. Nothing here approves or publishes.
 */
export default async function SexualHealthDesk() {
  await requirePermission("content:edit");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const where = { system: "SEXUAL_HEALTH" };
  const [rows, cats] = await Promise.all([
    db.knowledgeArticle.findMany({ where, orderBy: { updatedAt: "desc" }, select: { id: true, slug: true, title: true, summary: true, body: true, references: true, seoTitle: true, seoDescription: true, focusKeyword: true, ogTitle: true, status: true, updatedAt: true, system: true, category: { select: { slug: true, name: true } } } }),
    db.knowledgeCategory.findMany({ where, orderBy: { sort: "asc" }, select: { id: true, slug: true, name: true, active: true, seoTitle: true, seoDescription: true, _count: { select: { extraArticles: true } } } }),
  ]);
  const n = (s: string) => rows.filter((r) => r.status === s).length;
  const queue: [string, string, number][] = [
    ["DRAFT", t("adminKnowledge.status.DRAFT"), n("DRAFT")], ["CHANGES_REQUESTED", t("adminKnowledge.status.CHANGES_REQUESTED"), n("CHANGES_REQUESTED")],
    ["IN_REVIEW", t("adminKnowledge.status.EDITORIAL_REVIEW"), n("IN_REVIEW")], ["CLINICAL_REVIEW", t("adminKnowledge.status.CLINICAL_REVIEW"), n("CLINICAL_REVIEW")],
    ["APPROVED", t("adminKnowledge.status.APPROVED"), n("APPROVED")], ["PUBLISHED", t("adminKnowledge.status.PUBLISHED"), n("PUBLISHED")],
  ];
  const seoDone = rows.filter((r) => r.seoTitle && r.seoDescription && r.focusKeyword).length;
  const failing = rows.filter((r) => r.status !== "ARCHIVED").map((r) => ({ r, p: shArticleProblems(r) })).filter((x) => x.p.length);
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminKnowledge.shDesk.title")} sub={t("adminKnowledge.shDesk.sub")} actions={<><Link href="/admin/knowledge?system=SEXUAL_HEALTH" className="btn-outline">{t("adminKnowledge.shDesk.allPages")}</Link><Link href="/admin/knowledge/new?system=SEXUAL_HEALTH" className="btn-primary">{t("adminKnowledge.shDesk.newPage")}</Link></>} />
      <section className="card" data-testid="sh-queue">
        <h2 className="section-title mb-3">{t("adminKnowledge.shDesk.queue")}</h2>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {queue.map(([k, label, c]) => <Link key={k} href={`/admin/knowledge?system=SEXUAL_HEALTH&status=${k}`} className="rounded-lg border border-ivory-200 p-3 hover:bg-ivory-50"><div className="text-2xl font-semibold">{c}</div><div className="text-xs text-charcoal-600">{label}</div></Link>)}
        </div>
        <p className="mt-3 text-xs text-charcoal-500">{t("adminKnowledge.editorialFlow")}</p>
      </section>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card" data-testid="sh-topics">
          <h2 className="section-title mb-2">{t("adminKnowledge.shDesk.topics")}</h2>
          <table className="table text-sm">
            <thead><tr><th>{t("adminKnowledge.shDesk.topic")}</th><th>{t("adminKnowledge.shDesk.main")}</th><th>{t("adminKnowledge.shDesk.alsoListed")}</th><th>{t("adminKnowledge.status.PUBLISHED")}</th><th>{t("adminKnowledge.shDesk.seo")}</th></tr></thead>
            <tbody>{cats.map((c) => {
              const mine = rows.filter((r) => r.category.slug === c.slug);
              return <tr key={c.id}><td><Link href={`/admin/knowledge?system=SEXUAL_HEALTH&category=${c.id}`} className="text-forest-700 underline">{c.name}</Link>{!c.active && <span className="ml-1 text-xs text-charcoal-500">({t("adminKnowledge.shDesk.hidden")})</span>}</td><td>{mine.length}</td><td>{c._count.extraArticles}</td><td>{mine.filter((r) => r.status === "PUBLISHED").length}</td><td>{c.seoTitle && c.seoDescription ? "✓" : "—"}</td></tr>;
            })}</tbody>
          </table>
        </section>
        <section className="card" data-testid="sh-seo">
          <h2 className="section-title mb-2">{t("adminKnowledge.shDesk.seoTitle")}</h2>
          <p className="text-3xl font-semibold">{rows.length ? Math.round((seoDone / rows.length) * 100) : 0}%</p>
          <p className="text-sm text-charcoal-600">{t("adminKnowledge.shDesk.seoText", { done: seoDone, total: rows.length })}</p>
        </section>
        <section className="card" data-testid="sh-template">
          <h2 className="section-title mb-2">{t("adminKnowledge.shTemplateTitle")}</h2>
          {failing.length ? <ul className="space-y-1 text-sm">{failing.map(({ r, p }) => <li key={r.id}><Link href={`/admin/knowledge/${r.id}`} className="text-forest-700 underline">{r.title}</Link><div className="text-xs text-charcoal-600">{p[0]}{p.length > 1 ? ` (+${p.length - 1})` : ""}</div></li>)}</ul>
            : <p className="text-sm text-charcoal-600">{t("adminKnowledge.shDesk.templateOk", { n: rows.length })}</p>}
        </section>
        <section className="card" data-testid="sh-recent">
          <h2 className="section-title mb-2">{t("adminKnowledge.shDesk.recent")}</h2>
          <ul className="space-y-1 text-sm">{rows.slice(0, 10).map((r) => <li key={r.id} className="flex flex-wrap justify-between gap-2"><Link href={`/admin/knowledge/${r.id}`} className="text-forest-700 underline">{r.title}</Link><span className="text-charcoal-600">{fmtDate(r.updatedAt, intl)}</span></li>)}</ul>
        </section>
      </div>
    </div>
  );
}

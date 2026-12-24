import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { bulkArticleTransition } from "@/app/actions/knowledge";
import { can } from "@/lib/rbac";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { KnowledgeTabs, adminSystem } from "@/components/knowledge/admin-tabs";
import { articleHref } from "@/lib/knowledge-systems";
import { KSTATUS_BADGE, kStatus, kStatusLabel } from "@/components/knowledge/admin-forms";
import { KNOWLEDGE_STATUSES, needsEditorialReview } from "@/lib/knowledge";
import { fmtDate } from "@/lib/format";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";

const BULK = ["SUBMIT", "PUBLISH", "ARCHIVE", "RESTORE"] as const;

export default async function AdminKnowledge({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; category?: string; system?: string }> }) {
  const s = await requirePermission("content:edit");
  const [t, locale, sp] = await Promise.all([getT(), getLocale(), searchParams]);
  const intl = LOCALES[locale].intl;
  const today = new Date().toISOString().slice(0, 10);
  const system = adminSystem(sp.system);
  const [cats, rows, pending] = await Promise.all([
    db.knowledgeCategory.findMany({ where: { system }, orderBy: { sort: "asc" } }),
    db.knowledgeArticle.findMany({
      where: {
        system,
        ...(sp.status && (KNOWLEDGE_STATUSES as readonly string[]).includes(sp.status) ? { status: sp.status } : {}),
        ...(sp.category ? { categoryId: sp.category } : {}),
        ...(sp.q ? { OR: [{ title: { contains: sp.q } }, { body: { contains: sp.q } }, { slug: { contains: sp.q } }] } : {}),
      },
      orderBy: [{ category: { sort: "asc" } }, { sort: "asc" }],
      select: { id: true, slug: true, title: true, status: true, publishAt: true, reviewDue: true, updatedAt: true, category: { select: { name: true, slug: true, section: true } } },
    }),
    db.knowledgeArticle.count({ where: { status: { in: ["IN_REVIEW", "CLINICAL_REVIEW"] }, system } }),
  ]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminKnowledge.title")} sub={t("adminKnowledge.sub")} actions={<>{system === "BLOG" && <Link href="/admin/blog" className="btn-outline">{t("adminKnowledge.blogDesk")}</Link>}<Link href={`/admin/knowledge/new?system=${system}`} className="btn-primary">{t("adminKnowledge.newArticle")}</Link></>} />
      <KnowledgeTabs t={t} active="articles" system={system} categories={can(s.role, "site:manage")} />
      {pending > 0 && <p className="text-sm font-medium text-forest-800"><Link href={`/admin/knowledge?system=${system}&status=IN_REVIEW`} className="underline">{t("adminKnowledge.pendingReview", { n: pending })}</Link></p>}
      <form className="card flex flex-wrap gap-2">
        <input type="hidden" name="system" value={system} />
        <input className="input max-w-xs" name="q" defaultValue={sp.q} placeholder={t("adminKnowledge.search")} />
        <select className="input w-56" name="category" defaultValue={sp.category ?? ""}><option value="">{t("adminKnowledge.anyCategory")}</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select className="input w-40" name="status" defaultValue={sp.status ?? ""}><option value="">{t("adminContent.common.anyStatus")}</option>{KNOWLEDGE_STATUSES.filter((k) => k !== "CLINICAL_REVIEW" || needsEditorialReview(system)).map((k) => <option key={k} value={k}>{kStatusLabel(t, k, system)}</option>)}</select>
        <button className="btn-primary">{t("adminContent.common.filter")}</button>
      </form>
      {rows.length === 0 ? <Empty>{t("adminKnowledge.none")}</Empty> : (
        <ActionForm action={bulkArticleTransition} submit={t("adminKnowledge.bulk.apply")} submitClass="btn-secondary btn-sm" className="card space-y-3 overflow-x-auto" id="bulk-articles">
          {/* Addendum AD phase 6: bulk actions run each article's own checks; approval is always one by one. */}
          <div className="flex flex-wrap items-center gap-2 text-sm" data-testid="bulk-bar">
            <label className="flex items-center gap-2"><span>{t("adminKnowledge.bulk.label")}</span>
              <select className="input w-56" name="bulkAction" defaultValue=""><option value="">{t("adminKnowledge.bulk.choose")}</option>{BULK.map((a) => <option key={a} value={a}>{t(`adminKnowledge.action.${a}`)}</option>)}</select></label>
            <span className="text-xs text-charcoal-600">{t("adminKnowledge.bulk.help")}</span>
          </div>
          <table className="table" data-testid="knowledge-articles">
            <thead><tr><th className="w-8"><span className="sr-only">{t("adminKnowledge.bulk.select")}</span></th><th>{t("adminKnowledge.colTitle")}</th><th>{t("adminKnowledge.colCategory")}</th><th>{t("adminKnowledge.colStatus")}</th><th>{t("adminKnowledge.colReviewDue")}</th><th>{t("adminKnowledge.colUpdated")}</th><th /></tr></thead>
            <tbody>{rows.map((a) => { const st = kStatus(a); return (
              <tr key={a.id}>
                <td><input type="checkbox" name="ids" value={a.id} aria-label={t("adminKnowledge.bulk.selectOne", { title: a.title })} data-testid={`bulk-${a.slug}`} /></td>
                <td>{a.title}<div className="text-xs text-charcoal-500">{articleHref(system, a)}</div></td>
                <td className="text-xs">{a.category.name}</td>
                <td><Badge s={KSTATUS_BADGE[st] ?? "PENDING"} text={kStatusLabel(t, st, system)} /></td>
                <td className={`text-xs ${a.reviewDue && a.reviewDue < today ? "font-semibold text-red-700" : ""}`}>{a.reviewDue ? fmtDate(a.reviewDue, intl) : "—"}{a.reviewDue && a.reviewDue < today && <div>{t("adminKnowledge.overdue")}</div>}</td>
                <td className="text-xs">{fmtDate(a.updatedAt, intl)}</td>
                <td className="whitespace-nowrap"><Link href={`/admin/knowledge/${a.id}`} className="text-forest-700 underline">{t("adminKnowledge.open")}</Link></td>
              </tr>); })}</tbody>
          </table>
        </ActionForm>
      )}
    </div>
  );
}

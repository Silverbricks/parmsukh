import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { PageHeader } from "@/components/ui";
import { ArticleForm, Workflow } from "@/components/knowledge/admin-forms";
import { ArticleBody } from "@/components/knowledge/article-body";
import { articleProblems, isKnowledgeEditable } from "@/lib/knowledge";
import { helpCountries } from "@/lib/knowledge-data";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";
import { articleHref, knowledgeHref } from "@/lib/knowledge-systems";
import { AddressEditor } from "@/components/address-editor";

export default async function KnowledgeArticleAdmin({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requirePermission("content:edit");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const a = await db.knowledgeArticle.findUnique({ where: { id }, include: { category: { select: { slug: true, section: true } } } });
  if (!a) notFound();
  const [cats, others, history, countries] = await Promise.all([
    db.knowledgeCategory.findMany({ where: { system: a.system }, orderBy: { sort: "asc" }, select: { id: true, name: true } }),
    db.knowledgeArticle.findMany({ where: { id: { not: id }, system: a.system }, orderBy: { title: "asc" }, select: { slug: true, title: true } }),
    can(s.role, "audit:view") || can(s.role, "content:review") ? db.auditLog.findMany({ where: { entity: "KnowledgeArticle", entityId: id }, orderBy: { createdAt: "desc" }, take: 20, include: { user: { select: { name: true } } } }) : [],
    helpCountries(intl),
  ]);
  const editable = isKnowledgeEditable(a.status);
  return (
    <div className="space-y-6">
      <PageHeader title={a.title} sub={articleHref(a.system, a)} actions={a.status === "PUBLISHED" ? <Link href={articleHref(a.system, a)} className="btn-outline" target="_blank">{t("adminKnowledge.view")}</Link> : undefined} />
      <Workflow t={t} kind="article" s={s} intl={intl} item={a} problems={articleProblems(a, { forPublish: true })} />
      <AddressEditor entity="KnowledgeArticle" id={a.id} slug={a.slug} path={articleHref(a.system, a)} />
      {editable && <div className="card"><ArticleForm t={t} a={a} cats={cats} others={others} base={knowledgeHref(a.system)} /></div>}
      <section className="card" data-testid="article-preview">
        <h2 className="section-title mb-3">{t("adminKnowledge.preview")}</h2>
        <h1 className="text-3xl font-semibold">{a.title}</h1>
        <p className="mt-2 text-charcoal-700">{a.summary}</p>
        <div className="mt-4"><ArticleBody body={a.body} t={t} countries={countries} /></div>
      </section>
      {history.length > 0 && (
        <section className="card">
          <h2 className="section-title mb-2">{t("adminKnowledge.history")}</h2>
          <ul className="space-y-1 text-sm">{history.map((h) => <li key={h.id}><span className="text-charcoal-500">{h.createdAt.toLocaleString(intl, { timeZone: "Asia/Kolkata" })}</span> · {h.user?.name ?? "—"} · {h.action}</li>)}</ul>
        </section>
      )}
    </div>
  );
}

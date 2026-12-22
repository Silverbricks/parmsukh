import Link from "next/link";
import { mediaOptions } from "@/lib/media";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can, canEditItem } from "@/lib/rbac";
import { PageHeader } from "@/components/ui";
import { ArticleForm, Workflow } from "@/components/knowledge/admin-forms";
import { ArticleBody } from "@/components/knowledge/article-body";
import { articleProblems, isKnowledgeEditable } from "@/lib/knowledge";
import { helpCountries } from "@/lib/knowledge-data";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";
import { articleHref, knowledgeHref } from "@/lib/knowledge-systems";
import { AddressEditor } from "@/components/address-editor";
import { RevisionHistory } from "@/components/revision-history";
import { shArticleProblems } from "@/lib/sexual-health";

export default async function KnowledgeArticleAdmin({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ restored?: string }> }) {
  const [{ id }, { restored }] = await Promise.all([params, searchParams]);
  const s = await requirePermission("content:edit");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const a = await db.knowledgeArticle.findUnique({ where: { id }, include: { category: { select: { slug: true, section: true } }, extraCategories: { select: { categoryId: true } } } });
  if (!a) notFound();
  const [cats, others, history, countries, media] = await Promise.all([
    db.knowledgeCategory.findMany({ where: { system: a.system }, orderBy: { sort: "asc" }, select: { id: true, name: true } }),
    db.knowledgeArticle.findMany({ where: { id: { not: id }, system: a.system }, orderBy: { title: "asc" }, select: { slug: true, title: true } }),
    can(s.role, "audit:view") || can(s.role, "content:review") ? db.auditLog.findMany({ where: { entity: "KnowledgeArticle", entityId: id }, orderBy: { createdAt: "desc" }, take: 20, include: { user: { select: { name: true } } } }) : [],
    helpCountries(intl),
    mediaOptions(),
  ]);
  const shProblems = shArticleProblems(a);
  const editable = isKnowledgeEditable(a.status) && canEditItem(s.role, s.uid, a.authorId);
  return (
    <div className="space-y-6">
      <PageHeader title={a.title} sub={articleHref(a.system, a)} actions={a.status === "PUBLISHED" ? <Link href={articleHref(a.system, a)} className="btn-outline" target="_blank">{t("adminKnowledge.view")}</Link> : undefined} />
      {restored === "1" && <p className="rounded-lg bg-forest-50 p-4 text-sm text-forest-900" role="status" data-testid="revision-restored">{t("adminCms.rev.restored")}</p>}
      <Workflow t={t} kind="article" s={s} intl={intl} item={a} problems={articleProblems(a, { forPublish: true })} />
      {shProblems.length > 0 && (
        <section className="card border-amber-300 bg-amber-50" data-testid="sh-template-problems">
          <h2 className="font-semibold text-amber-900">{t("adminKnowledge.shTemplateTitle")}</h2>
          <p className="text-sm text-amber-900">{t("adminKnowledge.shTemplateText")}</p>
          <ul className="mt-2 list-disc pl-5 text-sm text-amber-900">{shProblems.map((p) => <li key={p}>{p}</li>)}</ul>
        </section>
      )}
      {can(s.role, "content:editAll") && <AddressEditor entity="KnowledgeArticle" id={a.id} slug={a.slug} path={articleHref(a.system, a)} />}
      {editable && <div className="card"><ArticleForm t={t} a={{ ...a, extraCategoryIds: a.extraCategories.map((x) => x.categoryId) }} cats={cats} others={others} base={knowledgeHref(a.system)} media={media} sexual={a.system === "SEXUAL_HEALTH"} /></div>}
      <section className="card" data-testid="article-preview">
        <h2 className="section-title mb-3">{t("adminKnowledge.preview")}</h2>
        <h2 className="text-3xl font-semibold" data-testid="article-preview-title">{a.title}</h2>
        <p className="mt-2 text-charcoal-700">{a.summary}</p>
        <div className="mt-4"><ArticleBody body={a.body} t={t} countries={countries} /></div>
      </section>
      <RevisionHistory t={t} intl={intl} entity="KnowledgeArticle" row={a} editable={editable} />
      {history.length > 0 && (
        <section className="card">
          <h2 className="section-title mb-2">{t("adminKnowledge.history")}</h2>
          <ul className="space-y-1 text-sm">{history.map((h) => <li key={h.id}><span className="text-charcoal-500">{h.createdAt.toLocaleString(intl, { timeZone: "Asia/Kolkata" })}</span> · {h.user?.name ?? "—"} · {h.action}</li>)}</ul>
        </section>
      )}
    </div>
  );
}

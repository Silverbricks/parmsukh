import { isKnowledgeEditable } from "@/lib/knowledge";
import { can, canEditItem } from "@/lib/rbac";
import { ContentHistory } from "@/components/content-history";
import { RevisionHistory } from "@/components/revision-history";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { FaqForm, Workflow } from "@/components/knowledge/admin-forms";
import { ArticleBody } from "@/components/knowledge/article-body";
import { helpCountries } from "@/lib/knowledge-data";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";

export default async function KnowledgeFaqAdmin({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ restored?: string }> }) {
  const [{ id }, { restored }] = await Promise.all([params, searchParams]);
  const s = await requirePermission("content:edit");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const f = await db.knowledgeFaq.findUnique({ where: { id } });
  if (!f) notFound();
  const [cats, articles, countries] = await Promise.all([
    db.knowledgeCategory.findMany({ where: { system: f.system }, orderBy: { sort: "asc" }, select: { id: true, name: true } }),
    db.knowledgeArticle.findMany({ where: { system: f.system }, orderBy: { title: "asc" }, select: { slug: true, title: true } }),
    helpCountries(intl),
  ]);
  const editable = isKnowledgeEditable(f.status) && canEditItem(s.role, s.uid, f.authorId);
  const problems = [!f.question ? "titleRequired" : "", !f.answer ? "bodyTooShort" : ""].filter(Boolean);
  return (
    <div className="space-y-6">
      <PageHeader title={f.question} />
      {restored === "1" && <p className="rounded-lg bg-forest-50 p-4 text-sm text-forest-900" role="status" data-testid="revision-restored">{t("adminCms.rev.restored")}</p>}
      <Workflow t={t} kind="faq" s={s} intl={intl} item={f} problems={problems} />
      {editable && <div className="card"><FaqForm t={t} f={f} cats={cats} articles={articles} system={f.system} /></div>}
      <section className="card"><h2 className="section-title mb-2">{t("adminKnowledge.preview")}</h2><div className="font-semibold">{f.question}</div><div className="mt-2 text-sm"><ArticleBody body={f.answer} t={t} countries={countries} /></div></section>
      <RevisionHistory t={t} intl={intl} entity="KnowledgeFaq" row={f} editable={editable} />
      <ContentHistory entity="KnowledgeFaq" id={id} show={can(s.role, "audit:view") || can(s.role, "content:review")} />
    </div>
  );
}

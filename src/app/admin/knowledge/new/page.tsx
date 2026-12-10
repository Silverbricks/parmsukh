import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { ArticleForm } from "@/components/knowledge/admin-forms";
import { getT } from "@/i18n/server";

export default async function NewKnowledgeArticle() {
  await requirePermission("content:edit");
  const [t, cats, others] = await Promise.all([getT(), db.knowledgeCategory.findMany({ orderBy: { sort: "asc" }, select: { id: true, name: true } }), db.knowledgeArticle.findMany({ orderBy: { title: "asc" }, select: { slug: true, title: true } })]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminKnowledge.newArticle")} sub={t("adminKnowledge.sub")} />
      <div className="card"><ArticleForm t={t} cats={cats} others={others} /></div>
    </div>
  );
}

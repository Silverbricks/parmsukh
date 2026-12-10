import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { FaqForm } from "@/components/knowledge/admin-forms";
import { getT } from "@/i18n/server";

export default async function NewKnowledgeFaq() {
  await requirePermission("content:edit");
  const [t, cats, articles] = await Promise.all([getT(), db.knowledgeCategory.findMany({ orderBy: { sort: "asc" }, select: { id: true, name: true } }), db.knowledgeArticle.findMany({ orderBy: { title: "asc" }, select: { slug: true, title: true } })]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminKnowledge.newFaq")} />
      <div className="card"><FaqForm t={t} cats={cats} articles={articles} /></div>
    </div>
  );
}

import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { ArticleForm } from "@/components/knowledge/admin-forms";
import { getT } from "@/i18n/server";
import { adminSystem } from "@/components/knowledge/admin-tabs";
import { knowledgeHref } from "@/lib/knowledge-systems";

export default async function NewKnowledgeArticle({ searchParams }: { searchParams: Promise<{ system?: string }> }) {
  await requirePermission("content:edit");
  const system = adminSystem((await searchParams).system);
  const [t, cats, others] = await Promise.all([getT(), db.knowledgeCategory.findMany({ where: { system }, orderBy: { sort: "asc" }, select: { id: true, name: true } }), db.knowledgeArticle.findMany({ where: { system }, orderBy: { title: "asc" }, select: { slug: true, title: true } })]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminKnowledge.newArticle")} sub={t(`adminKnowledge.system.${system}`)} />
      <div className="card"><ArticleForm t={t} cats={cats} others={others} base={knowledgeHref(system)} /></div>
    </div>
  );
}

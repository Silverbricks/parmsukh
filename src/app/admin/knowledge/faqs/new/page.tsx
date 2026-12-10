import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { FaqForm } from "@/components/knowledge/admin-forms";
import { getT } from "@/i18n/server";
import { adminSystem } from "@/components/knowledge/admin-tabs";

export default async function NewKnowledgeFaq({ searchParams }: { searchParams: Promise<{ system?: string }> }) {
  await requirePermission("content:edit");
  const system = adminSystem((await searchParams).system);
  const [t, cats, articles] = await Promise.all([getT(), db.knowledgeCategory.findMany({ where: { system }, orderBy: { sort: "asc" }, select: { id: true, name: true } }), db.knowledgeArticle.findMany({ where: { system }, orderBy: { title: "asc" }, select: { slug: true, title: true } })]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminKnowledge.newFaq")} sub={t(`adminKnowledge.system.${system}`)} />
      <div className="card"><FaqForm t={t} cats={cats} articles={articles} system={system} /></div>
    </div>
  );
}

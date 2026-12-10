import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Field, PageHeader } from "@/components/ui";
import { KnowledgeTabs } from "@/components/knowledge/admin-tabs";
import { saveKnowledgeCategory } from "@/app/actions/knowledge";
import { getT } from "@/i18n/server";

export default async function KnowledgeCategories() {
  await requirePermission("content:edit");
  const [t, cats] = await Promise.all([getT(), db.knowledgeCategory.findMany({ orderBy: { sort: "asc" }, include: { _count: { select: { articles: true } } } })]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminKnowledge.title")} sub={t("adminKnowledge.categoriesSub")} />
      <KnowledgeTabs t={t} active="categories" />
      <div className="grid gap-4 lg:grid-cols-2">
        {cats.map((c) => (
          <div key={c.id} className="card">
            <div className="mb-2 text-xs text-charcoal-500">{c.slug} · {t("knowledge.hub.articles", { n: c._count.articles })}</div>
            <ActionForm action={saveKnowledgeCategory} className="space-y-3">
              <input type="hidden" name="id" value={c.id} />
              <Field label={t("adminKnowledge.f.name")} name="name" required defaultValue={c.name} />
              <Field label={t("adminKnowledge.f.description")} name="description" defaultValue={c.description} />
              <div className="flex items-end gap-4">
                <Field label={t("adminKnowledge.f.sort")} name="sort" type="number" defaultValue={c.sort} className="w-28" />
                <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" name="active" defaultChecked={c.active} /> {t("adminKnowledge.f.active")}</label>
              </div>
            </ActionForm>
          </div>
        ))}
        <div className="card">
          <h2 className="section-title mb-2">{t("adminKnowledge.newCategory")}</h2>
          <ActionForm action={saveKnowledgeCategory} className="space-y-3" resetOnSuccess>
            <Field label={t("adminKnowledge.f.slug")} name="slug" required placeholder="safety" />
            <Field label={t("adminKnowledge.f.name")} name="name" required />
            <Field label={t("adminKnowledge.f.description")} name="description" />
            <input type="hidden" name="active" value="on" />
            <Field label={t("adminKnowledge.f.sort")} name="sort" type="number" defaultValue={cats.length + 1} className="w-28" />
          </ActionForm>
        </div>
      </div>
    </div>
  );
}

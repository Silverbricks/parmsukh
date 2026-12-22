import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Field, PageHeader } from "@/components/ui";
import { KnowledgeTabs, adminSystem } from "@/components/knowledge/admin-tabs";
import { deleteKnowledgeCategory, saveKnowledgeCategory } from "@/app/actions/knowledge";
import { getT } from "@/i18n/server";
import { ALL_BODY_PARTS, knowledgeCategoryHref, sectionKey, systemSections, usesBodyParts } from "@/lib/knowledge-systems";
import { AddressEditor } from "@/components/address-editor";
import type { T } from "@/i18n/format";

/** Physiotherapy: which section a category lists under, and which body-explorer areas it appears on. */
function Placement({ t, system, section = "", bodyParts = "" }: { t: T; system: string; section?: string; bodyParts?: string }) {
  const sections = systemSections(system);
  if (!sections.length) return null;
  const on = new Set(bodyParts.split(",").filter(Boolean));
  return (
    <>
      <label className="block text-sm"><span className="label">{t("adminKnowledge.f.section")}</span>
        <select name="section" defaultValue={section} className="input mt-1 w-full">
          <option value="">{t("adminKnowledge.f.noSection")}</option>
          {sections.map((x) => <option key={x} value={x}>{t(sectionKey(system, x))}</option>)}
        </select>
      </label>
      {usesBodyParts(system) && <fieldset className="rounded-lg border border-ivory-200 p-3"><legend className="px-1 text-sm font-medium">{t("adminKnowledge.f.bodyParts")}</legend>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {ALL_BODY_PARTS.map((p) => <label key={p} className="flex items-center gap-1 text-sm"><input type="checkbox" name="bodyParts" value={p} defaultChecked={on.has(p)} /> {t(`physio.part.${p}`)}</label>)}
        </div>
      </fieldset>}
    </>
  );
}

export default async function KnowledgeCategories({ searchParams }: { searchParams: Promise<{ system?: string }> }) {
  await requirePermission("site:manage");
  const system = adminSystem((await searchParams).system);
  const [t, cats] = await Promise.all([getT(), db.knowledgeCategory.findMany({ where: { system }, orderBy: { sort: "asc" }, include: { _count: { select: { articles: true, faqs: true } } } })]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminKnowledge.title")} sub={t("adminKnowledge.categoriesSub")} />
      <KnowledgeTabs t={t} active="categories" system={system} />
      <div className="grid gap-4 lg:grid-cols-2">
        {cats.map((c) => (
          <div key={c.id} className="card">
            <div className="mb-2 text-xs text-charcoal-500">{c.slug} · {t("knowledge.hub.articles", { n: c._count.articles })}</div>
            <ActionForm action={saveKnowledgeCategory} className="space-y-3">
              <input type="hidden" name="id" value={c.id} />
              <Field label={t("adminKnowledge.f.name")} name="name" required defaultValue={c.name} />
              <Field label={t("adminKnowledge.f.description")} name="description" defaultValue={c.description} />
              <Placement t={t} system={c.system} section={c.section} bodyParts={c.bodyParts} />
              {c.system === "SEXUAL_HEALTH" && <><Field label={t("adminKnowledge.f.seoTitle")} name="seoTitle" defaultValue={c.seoTitle} /><Field label={t("adminKnowledge.f.seoDescription")} name="seoDescription" defaultValue={c.seoDescription} /></>}
              <div className="flex items-end gap-4">
                <Field label={t("adminKnowledge.f.sort")} name="sort" type="number" defaultValue={c.sort} className="w-28" />
                <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" name="active" defaultChecked={c.active} /> {t("adminKnowledge.f.active")}</label>
              </div>
            </ActionForm>
            <div className="mt-3"><AddressEditor entity="KnowledgeCategory" id={c.id} slug={c.slug} path={knowledgeCategoryHref(c.system, c.slug, c.section)} /></div>
            {/* Delete only an unused category; one with articles or FAQs must be emptied first (nothing is deleted with it). */}
            {c._count.articles + c._count.faqs === 0 ? (
              <ActionForm action={deleteKnowledgeCategory} submit={t("adminKnowledge.deleteCategory")} submitClass="btn-outline text-red-700" className="mt-3 flex flex-wrap items-center gap-3 border-t border-ivory-200 pt-3">
                <input type="hidden" name="id" value={c.id} />
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="confirm" required /> {t("adminKnowledge.deleteConfirm", { name: c.name })}</label>
              </ActionForm>
            ) : <p className="mt-3 border-t border-ivory-200 pt-3 text-xs text-charcoal-500">{t("adminKnowledge.cannotDelete")}</p>}
          </div>
        ))}
        <div className="card">
          <h2 className="section-title mb-2">{t("adminKnowledge.newCategory")}</h2>
          <ActionForm action={saveKnowledgeCategory} className="space-y-3" resetOnSuccess>
            <input type="hidden" name="system" value={system} />
            <Field label={t("adminKnowledge.f.slug")} name="slug" required placeholder="safety" />
            <Field label={t("adminKnowledge.f.name")} name="name" required />
            <Field label={t("adminKnowledge.f.description")} name="description" />
            <Placement t={t} system={system} />
            {system === "SEXUAL_HEALTH" && <><Field label={t("adminKnowledge.f.seoTitle")} name="seoTitle" /><Field label={t("adminKnowledge.f.seoDescription")} name="seoDescription" /></>}
            <input type="hidden" name="active" value="on" />
            <Field label={t("adminKnowledge.f.sort")} name="sort" type="number" defaultValue={cats.length + 1} className="w-28" />
          </ActionForm>
        </div>
      </div>
    </div>
  );
}

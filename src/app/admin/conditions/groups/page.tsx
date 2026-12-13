import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { db } from "@/lib/db";
import { ActionForm } from "@/components/action-form";
import { Field, PageHeader, Select } from "@/components/ui";
import { CONDITION_CATEGORIES, type ConditionCategory } from "@/lib/conditions";
import { conditionGroups } from "@/lib/condition-groups";
import { saveConditionGroup } from "@/app/actions/conditions";
import { getT } from "@/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("adminContent.groups.title") };
}

/** Condition groups: add, rename (English, Hindi, Punjabi), reorder and switch off, without code changes. */
export default async function ConditionGroups() {
  await requirePermission("content:edit");
  const t = await getT();
  const groups = await conditionGroups();
  const used = new Map((await db.healthCondition.groupBy({ by: ["category", "subgroup"], _count: true })).map((r) => [`${r.category}/${r.subgroup}`, r._count]));
  const cat = (k: string) => t.label("labels.conditionCategory", k, CONDITION_CATEGORIES[k as ConditionCategory] ?? k);
  const byCat = Object.keys(CONDITION_CATEGORIES).map((c) => [c, groups.filter((g) => g.category === c)] as const).filter(([, list]) => list.length);
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminContent.groups.title")} sub={t("adminContent.groups.sub")} actions={<Link href="/admin/conditions" className="btn-outline">{t("adminContent.conditions.title")}</Link>} />
      <div className="card" data-testid="new-group">
        <h2 className="section-title mb-3">{t("adminContent.groups.add")}</h2>
        <ActionForm action={saveConditionGroup} submit={t("adminContent.groups.add")} resetOnSuccess className="grid gap-3 md:grid-cols-3 md:items-end">
          <Select label={t("adminContent.conditions.fCategory")} name="category" required options={Object.keys(CONDITION_CATEGORIES).map((k) => [k, cat(k)] as [string, string])} />
          <Field label={t("adminContent.groups.name")} name="name" required />
          <Field label={t("adminContent.groups.key")} name="key" placeholder="e.g. skin-allergies" hint={t("adminContent.groups.keyHint")} />
          <Field label={t("adminContent.groups.nameHi")} name="nameHi" />
          <Field label={t("adminContent.groups.namePa")} name="namePa" />
          <Field label={t("adminContent.groups.sort")} name="sort" type="number" defaultValue="100" />
        </ActionForm>
      </div>
      {byCat.map(([c, list]) => (
        <section key={c} className="card space-y-2" data-testid={`groups-${c}`}>
          <h2 className="section-title">{cat(c)} <span className="text-sm font-normal text-charcoal-500">({list.filter((g) => g.active).length})</span></h2>
          {list.map((g) => (
            <ActionForm key={g.id} action={saveConditionGroup} submit={t("adminContent.groups.save")} submitClass="btn-outline btn-sm" className="grid gap-2 rounded-lg border border-ivory-200 p-2 md:grid-cols-6 md:items-end">
              <input type="hidden" name="id" value={g.id} />
              <div className="text-xs text-charcoal-500 md:col-span-6"><code>?group={g.key}</code> · {t("adminContent.groups.pages", { n: used.get(`${g.category}/${g.key}`) ?? 0 })}</div>
              <Field label={t("adminContent.groups.name")} name="name" required defaultValue={g.name} />
              <Field label={t("adminContent.groups.nameHi")} name="nameHi" defaultValue={g.nameHi} />
              <Field label={t("adminContent.groups.namePa")} name="namePa" defaultValue={g.namePa} />
              <Field label={t("adminContent.groups.sort")} name="sort" type="number" defaultValue={String(g.sort)} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={g.active} /> {t("adminContent.groups.active")}</label>
            </ActionForm>
          ))}
        </section>
      ))}
    </div>
  );
}

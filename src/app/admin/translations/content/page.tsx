import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { fmtDateTime } from "@/lib/format";
import { ActionForm } from "@/components/action-form";
import { Notice, PageHeader } from "@/components/ui";
import { LOCALES, type Locale } from "@/i18n/config";
import { getT } from "@/i18n/server";
import {
  CONTENT_ENTITIES, CONTENT_FIELDS, LONG_FIELDS, isContentEntity, parseFields, sourceFields, sourceHash, type ContentEntity,
} from "@/lib/content-i18n";
import { importContentTranslations, reviewContentTranslation, saveContentTranslation } from "@/app/actions/content-translations";

export const dynamic = "force-dynamic";
const FILTERS = ["all", "missing", "drafts", "outdated", "published"] as const;
type Filter = (typeof FILTERS)[number];

/** Every item of a content type, with the fields the translation covers. */
async function items(entity: ContentEntity): Promise<{ id: string; label: string; status: string; row: Record<string, unknown> }[]> {
  switch (entity) {
    case "condition": return (await db.healthCondition.findMany({ where: { status: { not: "WITHDRAWN" } }, orderBy: { name: "asc" } })).map((r) => ({ id: r.id, label: r.name, status: r.status, row: r }));
    case "library": return (await db.libraryEntry.findMany({ where: { status: { not: "WITHDRAWN" } }, orderBy: { title: "asc" } })).map((r) => ({ id: r.id, label: r.title, status: r.status, row: r }));
    case "product": return (await db.product.findMany({ where: { status: { not: "RECALLED" } }, orderBy: { name: "asc" } })).map((r) => ({ id: r.id, label: `${r.name} (${r.sku})`, status: r.status, row: r }));
    case "category": return (await db.category.findMany({ orderBy: [{ kind: "asc" }, { sort: "asc" }] })).map((r) => ({ id: r.id, label: r.name, status: r.kind, row: r }));
  }
}

export default async function ContentTranslations({ searchParams }: { searchParams: Promise<{ entity?: string; locale?: string; filter?: string; item?: string }> }) {
  const s = await requirePermission("translations:edit");
  const t = await getT();
  const sp = await searchParams;
  const entity: ContentEntity = isContentEntity(sp.entity) ? sp.entity : "condition";
  const locale: Locale = sp.locale === "pa" ? "pa" : "hi";
  const filter: Filter = FILTERS.includes(sp.filter as Filter) ? (sp.filter as Filter) : "all";

  const [all, trs] = await Promise.all([items(entity), db.contentTranslation.findMany({ where: { entity, locale } })]);
  const byId = new Map(trs.map((r) => [r.entityId, r]));
  const state = (id: string, row: Record<string, unknown>) => {
    const tr = byId.get(id);
    if (!tr?.published) return tr?.draft ? "draft" : "missing";
    if (tr.sourceHash !== sourceHash(entity, row)) return "outdated";
    return tr.draft ? "draft" : "published";
  };
  const rows = all.map((i) => ({ ...i, state: state(i.id, i.row) }));
  const shown = rows.filter((r) => filter === "all" || r.state === filter || (filter === "drafts" && !!byId.get(r.id)?.draft));
  const count = (st: string) => rows.filter((r) => r.state === st).length;
  const done = rows.filter((r) => r.state === "published" || (r.state === "draft" && byId.get(r.id)?.published && byId.get(r.id)?.sourceHash === sourceHash(entity, r.row))).length;
  const href = (o: Record<string, string>) => `/admin/translations/content?${new URLSearchParams({ entity, locale, filter, ...o })}`;

  const selected = rows.find((r) => r.id === sp.item);
  const tr = selected ? byId.get(selected.id) : undefined;
  const en = selected ? sourceFields(entity, selected.row) : {};
  const published = parseFields(tr?.published);
  const draft = parseFields(tr?.draft);
  const prefill = tr?.draft ? draft : published;
  const people = new Map((await db.user.findMany({ where: { id: { in: [tr?.draftById, tr?.reviewedById].filter(Boolean) as string[] } }, select: { id: true, name: true } })).map((u) => [u.id, u.name]));
  const fields = CONTENT_FIELDS[entity].filter((f) => !!en[f] || !!prefill[f]);

  return (
    <div className="space-y-6" data-testid="content-translations">
      <PageHeader title={t("contentTr.title")} sub={t("contentTr.sub")} actions={<Link href="/admin/translations" className="btn-outline btn-sm">{t("contentTr.backToText")}</Link>} />
      <Notice tone="warn">{t("contentTr.reviewWarning")}</Notice>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t("contentTr.type")}>
        {CONTENT_ENTITIES.map((e) => (
          <Link key={e} href={`/admin/translations/content?${new URLSearchParams({ entity: e, locale })}`} className={`rounded-full px-4 py-1.5 text-sm ${e === entity ? "bg-forest-700 text-white" : "bg-ivory-200 hover:bg-forest-50"}`} data-testid={`entity-${e}`}>{t(`contentTr.entity.${e}`)}</Link>
        ))}
        <span className="mx-2 border-l border-ivory-200" />
        {(["hi", "pa"] as const).map((l) => (
          <Link key={l} href={href({ locale: l, item: "" })} className={`rounded-full px-4 py-1.5 text-sm ${l === locale ? "bg-gold-500 text-forest-900" : "bg-ivory-200 hover:bg-forest-50"}`} data-testid={`content-locale-${l}`}>{LOCALES[l].native}</Link>
        ))}
      </div>

      <div className="card flex flex-wrap items-center gap-x-6 gap-y-2 text-sm" data-testid="content-coverage">
        <span><b>{t("contentTr.coverage", { done, total: rows.length })}</b></span>
        {FILTERS.map((f) => (
          <Link key={f} href={href({ filter: f, item: "" })} className={filter === f ? "font-semibold text-forest-800 underline" : "text-forest-700 hover:underline"}>
            {t(`contentTr.filter.${f}`)}{f !== "all" ? ` (${f === "drafts" ? trs.filter((x) => x.draft).length : count(f)})` : ""}
          </Link>
        ))}
        <a href={`/api/admin/translations/content/export?${new URLSearchParams({ entity, locale })}`} className="ml-auto text-forest-700 underline" data-testid="content-export">{t("contentTr.export")}</a>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <ul className="card max-h-[70vh] divide-y divide-ivory-100 overflow-y-auto p-0 text-sm" data-testid="content-items">
          {shown.map((r) => (
            <li key={r.id}>
              <Link href={href({ item: r.id })} className={`flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-ivory-100 ${r.id === selected?.id ? "bg-forest-50" : ""}`} data-testid={`item-${r.id}`}>
                <span className="min-w-0 truncate">{r.label}</span>
                <span className={`badge shrink-0 ${r.state === "published" ? "bg-forest-100 text-forest-800" : r.state === "missing" ? "bg-ivory-200 text-charcoal-700" : "bg-gold-100 text-gold-700"}`}>{t(`contentTr.state.${r.state}`)}</span>
              </Link>
            </li>
          ))}
          {shown.length === 0 && <li className="px-4 py-6 text-charcoal-500">{t("contentTr.none")}</li>}
        </ul>

        <div className="space-y-4">
          {!selected && <div className="card text-sm text-charcoal-600">{t("contentTr.pick")}</div>}
          {selected && (
            <>
              <div className="card space-y-1" data-testid="content-editor-head">
                <h2 className="text-xl">{selected.label}</h2>
                <p className="text-sm text-charcoal-600">{t(`contentTr.state.${selected.state}`)}{tr?.reviewedAt ? ` · ${t("contentTr.approvedBy", { name: people.get(tr.reviewedById ?? "") ?? "—", date: fmtDateTime(tr.reviewedAt) })}` : ""}</p>
                {selected.state === "outdated" && <Notice tone="warn">{t("contentTr.outdatedNote")}</Notice>}
              </div>

              {tr?.draft && (
                <div className="card space-y-3 border-gold-300" data-testid="content-draft">
                  <h3 className="font-semibold">{t("contentTr.draftBy", { name: people.get(tr.draftById ?? "") ?? "—", date: tr.draftAt ? fmtDateTime(tr.draftAt) : "" })}</h3>
                  <dl className="space-y-2 text-sm">
                    {CONTENT_FIELDS[entity].filter((f) => draft[f]).map((f) => (
                      <div key={f}><dt className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">{t(`contentTr.field.${f}`)}</dt><dd lang={locale} className="whitespace-pre-line">{draft[f]}</dd></div>
                    ))}
                  </dl>
                  <div className="flex flex-wrap gap-2">
                    {tr.draftById !== s.uid ? (
                      <ActionForm action={reviewContentTranslation} submit={t("contentTr.approve")} className="" submitClass="btn-primary btn-sm">
                        <input type="hidden" name="entity" value={entity} /><input type="hidden" name="id" value={selected.id} /><input type="hidden" name="locale" value={locale} /><input type="hidden" name="decision" value="APPROVE" />
                      </ActionForm>
                    ) : <p className="text-xs text-charcoal-600">{t("contentTr.msg.ownDraft")}</p>}
                    <ActionForm action={reviewContentTranslation} submit={t("contentTr.reject")} className="" submitClass="btn-ghost btn-sm">
                      <input type="hidden" name="entity" value={entity} /><input type="hidden" name="id" value={selected.id} /><input type="hidden" name="locale" value={locale} /><input type="hidden" name="decision" value="REJECT" />
                    </ActionForm>
                  </div>
                </div>
              )}

              <ActionForm action={saveContentTranslation} submit={t("contentTr.saveDraft")} className="card space-y-5" >
                <input type="hidden" name="entity" value={entity} /><input type="hidden" name="id" value={selected.id} /><input type="hidden" name="locale" value={locale} />
                <p className="text-sm text-charcoal-600">{t("contentTr.editHelp", { language: LOCALES[locale].native })}</p>
                {fields.map((f) => (
                  <div key={f} className="grid gap-3 md:grid-cols-2">
                    <div>
                      <div className="label">{t(`contentTr.field.${f}`)} · English</div>
                      <div lang="en" className="whitespace-pre-line rounded-lg bg-ivory-100 px-3 py-2 text-sm text-charcoal-800" data-testid={`en-${f}`}>{en[f] || "—"}</div>
                    </div>
                    <label className="block">
                      <span className="label">{t(`contentTr.field.${f}`)} · {LOCALES[locale].native}</span>
                      {LONG_FIELDS.has(f)
                        ? <textarea lang={locale} name={`f_${f}`} defaultValue={prefill[f] ?? ""} className="textarea min-h-[120px]" />
                        : <input lang={locale} name={`f_${f}`} defaultValue={prefill[f] ?? ""} className="input" />}
                    </label>
                  </div>
                ))}
              </ActionForm>
            </>
          )}

          <ActionForm action={importContentTranslations} submit={t("contentTr.import")} encType="multipart/form-data" className="card space-y-3" resetOnSuccess>
            <h3 className="font-semibold">{t("contentTr.importTitle")}</h3>
            <p className="text-sm text-charcoal-600">{t("contentTr.importHelp")}</p>
            <input type="file" name="file" accept="application/json,.json" className="text-sm" aria-label={t("contentTr.importTitle")} />
          </ActionForm>
        </div>
      </div>
    </div>
  );
}

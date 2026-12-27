import { ActionForm } from "@/components/action-form";
import { Area, Field } from "@/components/ui";
import { saveManagedPage } from "@/app/actions/managed-pages";
import { BLOCK_TYPES, DESCRIPTION_MAX, MAX_BLOCKS, SEO_TITLE_MAX, parseBlocks, type PageBlock } from "@/lib/page-blocks";
import type { PageTexts } from "@/lib/managed-page-rules";
import { LOCALES, LOCALE_CODES } from "@/i18n/config";
import type { T } from "@/i18n/format";

type Pic = { id: string; name: string };

/** One block's fields. Names are blk_{lang}_{index}_{field}; the server reads and checks them again (blocksFromForm). */
function BlockRow({ t, lang, i, b, pics }: { t: T; lang: string; i: number; b: PageBlock; pics: Pic[] }) {
  const n = (f: string) => `blk_${lang}_${i}_${f}`;
  return (
    <li className="rounded-lg border border-stone-200 bg-white p-3" data-testid={`block-${lang}-${i}`} data-type={b.type}>
      <input type="hidden" name={n("type")} value={b.type} />
      <div className="mb-2 flex flex-wrap items-center gap-3 text-sm">
        <b>{t(`adminCms.builder.type.${b.type}`)}</b>
        <label className="flex items-center gap-1">{t("adminCms.builder.position")} <input className="input w-16" type="number" name={n("pos")} defaultValue={i + 1} min={1} max={MAX_BLOCKS} /></label>
        <label className="ml-auto flex items-center gap-1 text-red-700"><input type="checkbox" name={n("del")} data-testid={`block-${lang}-${i}-del`} /> {t("adminCms.builder.remove")}</label>
      </div>
      {b.type === "heading" && <Field label={t("adminCms.builder.f.heading")} name={n("text")} defaultValue={b.text} maxLength={160} />}
      {b.type === "text" && <><Area label={t("adminCms.builder.f.text")} name={n("text")} defaultValue={b.text} rows={5} /><p className="mt-1 text-xs text-charcoal-600">{t("adminCms.builder.f.textHint")}</p></>}
      {b.type === "notice" && (<>
        <label className="block text-sm"><span className="label">{t("adminCms.builder.f.tone")}</span>
          <select className="input" name={n("tone")} defaultValue={b.tone}><option value="info">{t("adminCms.builder.tone.info")}</option><option value="safety">{t("adminCms.builder.tone.safety")}</option></select></label>
        <Area label={t("adminCms.builder.f.text")} name={n("text")} defaultValue={b.text} rows={3} />
      </>)}
      {b.type === "image" && (<>
        <label className="block text-sm"><span className="label">{t("adminCms.builder.f.image")}</span>
          <select className="input" name={n("media")} defaultValue={b.media}><option value="">{t("adminCms.builder.f.chooseImage")}</option>{pics.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <Field label={t("adminCms.builder.f.alt")} name={n("alt")} defaultValue={b.alt} maxLength={200} hint={t("adminCms.builder.f.altHint")} />
        <Field label={t("adminCms.builder.f.caption")} name={n("caption")} defaultValue={b.caption} maxLength={200} />
      </>)}
      {b.type === "button" && (<>
        <Field label={t("adminCms.builder.f.label")} name={n("label")} defaultValue={b.label} maxLength={60} />
        <Field label={t("adminCms.builder.f.href")} name={n("href")} defaultValue={b.href} maxLength={300} hint={t("adminCms.builder.f.hrefHint")} />
      </>)}
    </li>
  );
}

/**
 * Builder page editor (Growth Centre phase 9): per language a title, search title and description, and the blocks.
 * Reorder by position numbers, remove with the box, add one block per save. Saving sends the page back to Draft.
 */
export function BlockEditor({ t, pageKey, version, texts, pics }: { t: T; pageKey: string; version: number; texts: PageTexts; pics: Pic[] }) {
  return (
    <ActionForm key={version} action={saveManagedPage} submit={t("adminCms.pages.save")} className="space-y-4">
      <input type="hidden" name="key" value={pageKey} /><input type="hidden" name="version" value={version} />
      {LOCALE_CODES.map((l) => {
        const v = texts[l], blocks = parseBlocks(v?.blocks);
        return (
          <fieldset key={l} className="space-y-3 rounded-lg border border-stone-200 p-3" data-testid={`builder-lang-${l}`}>
            <legend className="px-1 text-sm font-medium">{LOCALES[l].native} · {v?.approved ? t("adminCms.pages.lang.approved") : v ? t("adminCms.pages.lang.draft") : t("adminCms.pages.lang.missing")}</legend>
            <Field label={t("adminCms.pages.f.title")} name={`title_${l}`} maxLength={120} required={l === "en"} defaultValue={v?.title} />
            <div className="grid gap-3 md:grid-cols-2">
              <Field label={t("adminCms.builder.f.seoTitle")} name={`seoTitle_${l}`} maxLength={SEO_TITLE_MAX} defaultValue={v?.seoTitle} hint={t("adminCms.builder.f.seoTitleHint")} />
              <Field label={t("adminCms.builder.f.description")} name={`description_${l}`} maxLength={DESCRIPTION_MAX} defaultValue={v?.description} hint={t("adminCms.builder.f.descriptionHint")} />
            </div>
            <input type="hidden" name={`blk_${l}_count`} value={blocks.length} />
            {blocks.length ? <ol className="space-y-3">{blocks.map((b, i) => <BlockRow key={i} t={t} lang={l} i={i} b={b} pics={pics} />)}</ol>
              : <p className="text-sm text-charcoal-600">{t("adminCms.builder.noBlocks")}</p>}
            <label className="block text-sm"><span className="label">{t("adminCms.builder.add")}</span>
              <select className="input" name={`blk_${l}_add`} defaultValue="" data-testid={`builder-add-${l}`}>
                <option value="">{t("adminCms.builder.addNone")}</option>
                {BLOCK_TYPES.map((b) => <option key={b} value={b}>{t(`adminCms.builder.type.${b}`)}</option>)}
              </select></label>
          </fieldset>
        );
      })}
    </ActionForm>
  );
}

import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { PageHeader, Select } from "@/components/ui";
import { discardHomeDraft, publishHomeDraft, restoreHomeVersion, saveHomeDraft } from "@/app/actions/homepage";
import { getHomeDraft, getHomeHistory, getHomeLayout } from "@/lib/homepage";
import { FIXED_SECTIONS, layoutStamp, type HomeLayout } from "@/lib/homepage-rules";
import { mediaOptions } from "@/lib/media";
import { fmtDateTime } from "@/lib/format";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";
import type { T } from "@/i18n/format";

const summary = (t: T, l: HomeLayout) => l.order.filter((s) => !l.hidden.includes(s)).map((s) => t(`homepage.section.${s}`)).join(" · ");

/**
 * Website manager › Homepage: order and visibility of the homepage sections and the hero picture. Changes are saved
 * as a draft, previewed, then published; earlier published layouts can be rolled back to. Every step is audited.
 */
export default async function HomepageManager() {
  await requirePermission("site:manage");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const [live, draft, history, media] = await Promise.all([getHomeLayout(), getHomeDraft(), getHomeHistory(), mediaOptions()]);
  const layout = draft ?? live;
  const movable = layout.order.filter((s) => !FIXED_SECTIONS.includes(s));
  return (
    <div className="space-y-6">
      <PageHeader title={t("homepage.title")} sub={t("homepage.sub")} actions={<><Link href="/admin/homepage/preview" className="btn-outline" data-testid="home-preview-link">{t("homepage.preview")}</Link><Link href="/" target="_blank" className="btn-outline">{t("homepage.view")}</Link></>} />
      <div className={`card ${draft ? "border-gold-300 bg-gold-50" : ""}`} data-testid="home-draft-status">
        {draft ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="flex-1 text-sm"><b>{t("homepage.draftPending")}</b> {summary(t, draft)}</p>
            <ActionForm action={publishHomeDraft} submit={t("homepage.publish")}><input type="hidden" name="stamp" value={layoutStamp(draft)} /></ActionForm>
            <ActionForm action={discardHomeDraft} submit={t("homepage.discard")} submitClass="btn-outline text-red-700">{null}</ActionForm>
          </div>
        ) : <p className="text-sm">{t("homepage.noDraft")} {summary(t, live)}</p>}
      </div>
      <div className="card" data-testid="homepage-layout">
        <ActionForm action={saveHomeDraft} submit={t("homepage.save")} className="space-y-4">
          <input type="hidden" name="stamp" value={layoutStamp(draft)} />
          <table className="table">
            <thead><tr><th>{t("homepage.f.position")}</th><th>{t("homepage.f.section")}</th><th>{t("homepage.f.shown")}</th></tr></thead>
            <tbody>
              <tr data-testid="home-row-hero"><td>1</td><td><strong>{t("homepage.section.hero")}</strong><p className="text-xs text-charcoal-600">{t("homepage.heroFixed")}</p></td><td>✓</td></tr>
              {movable.map((s, i) => (
                <tr key={s} data-testid={`home-row-${s}`}>
                  <td>
                    <select className="input w-20" name={`pos_${s}`} defaultValue={i + 2} aria-label={`${t("homepage.f.position")}: ${t(`homepage.section.${s}`)}`}>
                      {movable.map((_, j) => <option key={j} value={j + 2}>{j + 2}</option>)}
                    </select>
                  </td>
                  <td><strong>{t(`homepage.section.${s}`)}</strong><p className="text-xs text-charcoal-600">{t(`homepage.sectionHelp.${s}`)}</p></td>
                  <td><input type="checkbox" name={`show_${s}`} defaultChecked={!layout.hidden.includes(s)} aria-label={`${t("homepage.f.shown")}: ${t(`homepage.section.${s}`)}`} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-charcoal-600">{t("homepage.positionHelp")}</p>
          <Select label={t("homepage.f.heroImage")} name="heroImage" options={media} defaultValue={layout.heroImage ?? ""} />
          <p className="text-xs text-charcoal-600">{t("homepage.heroImageHelp")} <Link className="text-forest-700 hover:underline" href="/admin/media">{t("homepage.openMedia")}</Link></p>
        </ActionForm>
      </div>
      <section className="card" data-testid="home-history">
        <h2 className="section-title mb-2">{t("homepage.history")}</h2>
        {history.length === 0 ? <p className="text-sm text-charcoal-500">{t("homepage.noHistory")}</p> : (
          <ul className="space-y-2">
            {history.map((h) => (
              <li key={h.at} className="flex flex-wrap items-center gap-3 border-b border-ivory-200 pb-2 text-sm last:border-0">
                <span className="flex-1"><span className="text-charcoal-500">{t("homepage.replacedOn", { date: fmtDateTime(new Date(h.at), intl), name: h.by || "—" })}</span><br />{summary(t, h.layout)}</span>
                <ActionForm action={restoreHomeVersion} submit={t("homepage.restore")} submitClass="btn-outline btn-sm"><input type="hidden" name="at" value={h.at} /></ActionForm>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="text-sm text-charcoal-600">{t("homepage.wordingNote")} <Link className="text-forest-700 hover:underline" href="/admin/translations?locale=en&filter=all&ns=home">{t("homepage.editWording")}</Link></p>
    </div>
  );
}

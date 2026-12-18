import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { PageHeader, Select } from "@/components/ui";
import { saveHomeLayout } from "@/app/actions/homepage";
import { getHomeLayout } from "@/lib/homepage";
import { FIXED_SECTIONS } from "@/lib/homepage-rules";
import { mediaOptions } from "@/lib/media";
import { getT } from "@/i18n/server";

/** Website manager › Homepage: order and visibility of the homepage sections, and the hero picture. Live at once. */
export default async function HomepageManager() {
  await requirePermission("site:manage");
  const t = await getT();
  const [layout, media] = await Promise.all([getHomeLayout(), mediaOptions()]);
  const movable = layout.order.filter((s) => !FIXED_SECTIONS.includes(s));
  return (
    <div className="space-y-6">
      <PageHeader title={t("homepage.title")} sub={t("homepage.sub")} actions={<Link href="/" target="_blank" className="btn-outline">{t("homepage.view")}</Link>} />
      <div className="card" data-testid="homepage-layout">
        <ActionForm action={saveHomeLayout} submit={t("homepage.save")} className="space-y-4">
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
          <Select label={t("homepage.f.heroImage")} name="heroImage" options={media} defaultValue={layout.heroImage ?? ""} />
          <p className="text-xs text-charcoal-600">{t("homepage.heroImageHelp")} <Link className="text-forest-700 hover:underline" href="/admin/media">{t("homepage.openMedia")}</Link></p>
        </ActionForm>
      </div>
      <p className="text-sm text-charcoal-600">{t("homepage.wordingNote")} <Link className="text-forest-700 hover:underline" href="/admin/translations?locale=en&filter=all&ns=home">{t("homepage.editWording")}</Link></p>
    </div>
  );
}

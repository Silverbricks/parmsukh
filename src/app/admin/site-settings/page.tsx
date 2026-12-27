import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Area, Field, PageHeader, Select } from "@/components/ui";
import { saveSiteSettings } from "@/app/actions/site-settings";
import { getSiteSettings, logoSrc } from "@/lib/site-settings";
import { FOOTER_TEXT_MAX, SEO_DESCRIPTION_IDEAL, SEO_DESCRIPTION_MAX, SITE_LANGS, SOCIAL_NAMES, SOCIAL_NETWORKS } from "@/lib/site-settings-rules";
import { mediaOptions } from "@/lib/media";
import { getT } from "@/i18n/server";

/**
 * Website › Site settings (Growth Centre phase 1): logo, footer wording, social profile links and the default
 * search description, without a developer. Clinic name, address and hours stay in Clinic settings.
 */
export default async function SiteSettingsPage() {
  await requirePermission("site:manage");
  const t = await getT();
  const [s, media, logo] = await Promise.all([getSiteSettings(), mediaOptions(), logoSrc()]);
  const langName = (l: string) => t(`growth.site.lang.${l}`);
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title={t("growth.site.title")} sub={t("growth.site.sub")} />
      <ActionForm action={saveSiteSettings} submit={t("growth.site.save")} className="space-y-6">
        <section className="card space-y-3" data-testid="site-logo-settings">
          <h2 className="section-title">{t("growth.site.logo")}</h2>
          <p className="text-sm text-charcoal-700">{t("growth.site.logoHelp")}</p>
          <Select label={t("growth.site.logoPick")} name="logo" options={[["", t("growth.site.logoDefault")], ...media]} defaultValue={s.logo ?? ""} />
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt={t("growth.site.logoCurrent")} className="h-12 w-auto rounded border border-ivory-200 bg-white p-1" data-testid="site-logo-current" />
          )}
          <p className="text-xs text-charcoal-600"><Link className="text-forest-700 hover:underline" href="/admin/media">{t("growth.site.openMedia")}</Link></p>
        </section>

        <section className="card space-y-3" data-testid="site-footer-settings">
          <h2 className="section-title">{t("growth.site.footer")}</h2>
          <p className="text-sm text-charcoal-700">{t("growth.site.footerHelp", { max: String(FOOTER_TEXT_MAX) })}</p>
          {SITE_LANGS.map((l) => <Area key={l} label={langName(l)} name={`footer_${l}`} defaultValue={s.footerText[l]} rows={2} />)}
        </section>

        <section className="card space-y-3" data-testid="site-social-settings">
          <h2 className="section-title">{t("growth.site.social")}</h2>
          <p className="text-sm text-charcoal-700">{t("growth.site.socialHelp")}</p>
          <div className="grid gap-3 md:grid-cols-2">
            {SOCIAL_NETWORKS.map((n) => <Field key={n} label={SOCIAL_NAMES[n]} name={`social_${n}`} type="url" defaultValue={s.social[n]} placeholder="https://" />)}
          </div>
        </section>

        <section className="card space-y-3" data-testid="site-newsletter-settings">
          <h2 className="section-title">{t("growth.site.newsletter")}</h2>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="newsletter_articles" defaultChecked={s.newsletterOnArticles} className="mt-1" /> <span>{t("growth.site.newsletterArticles")}</span></label>
        </section>

        <section className="card space-y-3" data-testid="site-seo-settings">
          <h2 className="section-title">{t("growth.site.seo")}</h2>
          <p className="text-sm text-charcoal-700">{t("growth.site.seoHelp", { ideal: String(SEO_DESCRIPTION_IDEAL), max: String(SEO_DESCRIPTION_MAX) })}</p>
          {SITE_LANGS.map((l) => <Area key={l} label={langName(l)} name={`seo_${l}`} defaultValue={s.seoDescription[l]} rows={2} />)}
        </section>
      </ActionForm>
      <p className="text-sm text-charcoal-600">{t("growth.site.clinicNote")} <Link className="text-forest-700 hover:underline" href="/admin/settings">{t("growth.site.clinicLink")}</Link></p>
    </div>
  );
}

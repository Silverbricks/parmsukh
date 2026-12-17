import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { helpCountries } from "@/lib/knowledge-data";
import { localEmergency } from "@/components/knowledge/system-chrome";
import { healthDataReady } from "@/lib/secure-data";
import { concernChoices } from "@/lib/private-data";
import { Breadcrumbs } from "@/components/knowledge/chrome";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { PrivateHelpForm } from "./form";
import { PrivacyPromise } from "@/components/privacy-note";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("mens.private.metaTitle"), description: t("mens.private.metaDescription"), alternates: { canonical: "/health/mens-health/private-help" }, robots: { index: true } };
}

/** Confidential help request (SRS §5): members and guests; staff are sent elsewhere. */
export default async function PrivateHelp({ searchParams }: { searchParams: Promise<{ concern?: string }> }) {
  const [t, s, locale, sp] = await Promise.all([getT(), getSession(), getLocale(), searchParams]);
  const countries = await helpCountries(LOCALES[locale].intl);
  const emergency = localEmergency(t);
  const ready = healthDataReady();
  const choices = ready ? await concernChoices() : [];
  const concern = sp.concern && (sp.concern === "other" || choices.some((c) => c.slug === sp.concern)) ? sp.concern : undefined;
  return (
    <div className="container-p max-w-3xl py-8">
      <Breadcrumbs t={t} base={siteUrl()} root={[{ name: t("mens.title"), href: "/health/mens-health" }]} items={[{ name: t("mens.private.title") }]} />
      <h1 className="text-4xl font-semibold">{t("mens.private.title")}</h1>
      <p className="mt-3 text-charcoal-700">{t("mens.private.intro")}</p>
      <div role="note" className="mt-4 rounded-lg border-2 border-red-700 bg-red-50 p-3 text-sm text-red-900" data-testid="not-emergency">
        <p className="font-semibold">{t("knowledge.help.emergency", { number: emergency })}</p>
        <p className="mt-1">{t("mens.private.limits")}</p>
      </div>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-charcoal-700">
        <li>{t("mens.private.point1")}</li><li>{t("mens.private.point2")}</li><li>{t("mens.private.point3")}</li><li>{t("mens.private.point4")}</li>
      </ul>
      <div className="card mt-6">
        {!ready ? <p className="text-charcoal-700" data-testid="private-unavailable">{t("mens.err.unavailable")}</p>
          : s && s.role !== "PATIENT" ? <p className="text-charcoal-700" data-testid="private-staff">{t("mens.err.staff")}</p>
          : <PrivateHelpForm member={!!s} choices={choices} concern={concern} countries={countries} />}
        {!s && ready && <p className="mt-4 text-sm text-charcoal-600"><Link href="/login?next=/health/mens-health/private-help" className="underline">{t("mens.private.signIn")}</Link></p>}
      </div>
      <div className="mt-6"><PrivacyPromise /></div>
      <div className="mt-6"><KnowledgeDisclaimer t={t} system="MENS_HEALTH" /></div>
    </div>
  );
}

import Link from "next/link";
import { siteUrl } from "@/lib/site";
import { getLocale, getT } from "@/i18n/server";
import { Breadcrumbs } from "@/components/knowledge/chrome";
import { emergencyInfo, type EmergencyInfo } from "@/lib/emergency";
import type { LocationSource } from "@/lib/emergency-rules";
import { EmergencyActions, EmergencyCard, Instructions, LocationChooser, SafetyNotes, VerifiedLine } from "./card";

export const EM_PAGE = "container-p max-w-5xl py-8";

/** Page header for every emergency page: breadcrumbs, red title, the no-dispatch statement. */
export async function EmergencyHeader({ title, trail = [] }: { title: string; trail?: { name: string; href: string }[] }) {
  const t = await getT();
  const root = trail.length ? [{ name: t("emergency.title"), href: "/emergency-services" }, ...trail.slice(0, -1)] : [];
  return (
    <>
      <Breadcrumbs t={t} base={siteUrl()} root={root} items={[{ name: title }]} />
      <h1 className="text-3xl font-bold text-red-900 sm:text-4xl">{title}</h1>
      <p className="mt-2 max-w-3xl text-charcoal-800">{t("emergency.intro")}</p>
      <p className="mt-1 max-w-3xl text-sm font-medium text-charcoal-800">{t("emergency.notDispatch")}</p>
    </>
  );
}

/** Full emergency information for one location (landing page and /emergency-services/[countryCode]). */
export async function EmergencyView({ info, source, travel }: { info: EmergencyInfo; source?: LocationSource; travel?: boolean }) {
  const t = await getT();
  const q = `country=${info.country.code}${info.region ? `&region=${info.region.code}` : ""}`;
  return (
    <div className="mt-6 space-y-6">
      {travel && <p className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white" data-testid="travel-banner">{t("emergency.travelBanner", { place: info.region ? `${info.region.name}, ${info.country.name}` : info.country.name })}</p>}
      <EmergencyActions info={info} />
      <EmergencyCard info={info} source={source} />
      <VerifiedLine info={info} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Link href={`/emergency-services/ambulance?${q}`} className="card hover:border-red-400"><span className="font-semibold">{t("emergency.ambulance.title")} →</span><p className="mt-1 text-sm text-charcoal-700">{t("emergency.ambulance.teaser")}</p></Link>
        <Link href={`/emergency-services/hospitals?${q}`} className="card hover:border-red-400"><span className="font-semibold">{t("emergency.hospitals.title")} →</span><p className="mt-1 text-sm text-charcoal-700">{t("emergency.hospitals.teaser", { n: info.hospitals })}</p></Link>
      </div>
      <Instructions info={info} />
      <SafetyNotes />
    </div>
  );
}

/** Loads info for a country/region given in the query (ambulance and hospital pages), or null. */
export async function infoFromQuery(sp: { country?: string; region?: string }, fallback: { country: string | null; region: string }) {
  const locale = await getLocale();
  const country = (sp.country ?? fallback.country ?? "").toUpperCase();
  if (!/^[A-Z]{2}$/.test(country)) return null;
  return emergencyInfo(country, sp.country ? (sp.region ?? "").toUpperCase() : fallback.region, locale);
}

export { LocationChooser };

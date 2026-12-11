import { notFound } from "next/navigation";
import { getLocale, getT } from "@/i18n/server";
import { emergencyInfo } from "@/lib/emergency";
import { EM_PAGE, EmergencyHeader, EmergencyView } from "@/components/emergency/view";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ countryCode: string }>; searchParams: Promise<{ region?: string }> };

const load = async ({ params, searchParams }: P) => {
  const [{ countryCode }, { region }, locale] = await Promise.all([params, searchParams, getLocale()]);
  const cc = countryCode.toUpperCase();
  return /^[A-Z]{2}$/.test(cc) ? emergencyInfo(cc, (region ?? "").toUpperCase(), locale) : null;
};

export async function generateMetadata(p: P) {
  const [t, info] = await Promise.all([getT(), load(p)]);
  if (!info) return {};
  return { title: t("emergency.countryTitle", { country: info.country.name }), description: t("emergency.metaDescription"), alternates: { canonical: `/emergency-services/${info.country.code.toLowerCase()}` } };
}

/** /emergency-services/[countryCode] (ISO 3166-1 alpha-2, e.g. /emergency-services/au?region=AU-VIC). */
export default async function CountryEmergency(p: P) {
  const [t, info] = await Promise.all([getT(), load(p)]);
  if (!info) notFound();
  return (
    <div className={EM_PAGE}>
      <EmergencyHeader title={t("emergency.countryTitle", { country: info.country.name })} trail={[{ name: info.country.name, href: "" }]} />
      <EmergencyView info={info} />
    </div>
  );
}

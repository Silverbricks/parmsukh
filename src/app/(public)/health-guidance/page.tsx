import { listCountries, DEFAULT_COUNTRY } from "@/lib/countries";
import { GuidanceForm } from "./form";
import { PrivacyNote } from "@/components/privacy-note";
import { getLocale, getT } from "@/i18n/server";
import { currentLocation, emergencyInfo, verifiedNationalNumbers } from "@/lib/emergency";
import { EmergencyCard, LocationChooser } from "@/components/emergency/card";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return { title: (await getT())("guidance.title") };
}

/**
 * Health Guidance (SRS v1.3, Emergency Services SRS §6): the emergency information for the visitor's current
 * location comes first, before any question; the rule-based red-flag check runs before general guidance.
 */
export default async function Guidance() {
  const [countries, t, locale, loc, numbers] = await Promise.all([listCountries(), getT(), getLocale(), currentLocation(), verifiedNationalNumbers()]);
  const info = loc.country ? await emergencyInfo(loc.country, loc.region, locale) : null;
  return (
    <div className="container-p max-w-4xl py-10">
      <h1 className="text-4xl font-semibold">{t("guidance.title")}</h1>
      <div className="mt-4" data-testid="guidance-emergency">
        {info ? <EmergencyCard info={info} source={loc.source} compact /> : <LocationChooser next="/health-guidance" suggestion={loc.suggestion} />}
      </div>
      <p className="mt-6 text-charcoal-600">
        {t("guidance.intro")}
      </p>
      <div className="mt-3"><PrivacyNote compact /></div>
      <GuidanceForm countries={countries.map((c) => ({ code: c.code, name: c.name, emergency: numbers[c.code] ?? "" }))} defaultCountry={loc.country && countries.some((c) => c.code === loc.country) ? loc.country : DEFAULT_COUNTRY} />
    </div>
  );
}

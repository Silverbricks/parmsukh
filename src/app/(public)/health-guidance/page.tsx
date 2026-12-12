import { listCountries, DEFAULT_COUNTRY } from "@/lib/countries";
import { GuidanceForm } from "./form";
import { PrivacyNote } from "@/components/privacy-note";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return { title: (await getT())("guidance.title") };
}

/**
 * Health Guidance (SRS v1.3): the emergency warning comes first, before any question; the rule-based red-flag check
 * runs before general guidance. PARMSUKH is not an emergency service: emergencies go to the local emergency number.
 */
export default async function Guidance() {
  const [countries, t] = await Promise.all([listCountries(), getT()]);
  return (
    <div className="container-p max-w-4xl py-10">
      <h1 className="text-4xl font-semibold">{t("guidance.title")}</h1>
      <p className="mt-6 text-charcoal-600">
        {t("guidance.intro")}
      </p>
      <div className="mt-3"><PrivacyNote compact /></div>
      <GuidanceForm countries={countries.map((c) => ({ code: c.code, name: c.name }))} defaultCountry={DEFAULT_COUNTRY} />
    </div>
  );
}

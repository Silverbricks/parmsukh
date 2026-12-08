import { listCountries, DEFAULT_COUNTRY } from "@/lib/countries";
import { GuidanceForm } from "./form";
import { PrivacyNote } from "@/components/privacy-note";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return { title: (await getT())("guidance.title") };
}

export default async function Guidance() {
  const [countries, t] = await Promise.all([listCountries(), getT()]);
  return (
    <div className="container-p max-w-4xl py-10">
      <h1 className="text-4xl font-semibold">{t("guidance.title")}</h1>
      <p className="mt-2 text-charcoal-600">
        {t("guidance.intro")}
      </p>
      <div className="mt-3"><PrivacyNote compact /></div>
      <GuidanceForm countries={countries.map((c) => ({ code: c.code, name: c.name, emergency: c.emergencyNumber }))} defaultCountry={DEFAULT_COUNTRY} />
    </div>
  );
}

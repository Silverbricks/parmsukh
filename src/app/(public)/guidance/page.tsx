import { listCountries, DEFAULT_COUNTRY } from "@/lib/countries";
import { GuidanceForm } from "./form";
import { PrivacyNote } from "@/components/privacy-note";

export const dynamic = "force-dynamic";
export const metadata = { title: "Health Guidance" };

export default async function Guidance() {
  const countries = await listCountries();
  return (
    <div className="container-p max-w-4xl py-10">
      <h1 className="text-4xl font-semibold">Health Guidance</h1>
      <p className="mt-2 text-charcoal-600">
        Answer a few questions to get general information about natural approaches, safety points to watch, and which kind of practitioner could help.
        It is education, not a diagnosis or prescription. No account is needed, and we do not keep your name or anything you type in the description.
      </p>
      <div className="mt-3"><PrivacyNote compact /></div>
      <GuidanceForm countries={countries.map((c) => ({ code: c.code, name: c.name, emergency: c.emergencyNumber }))} defaultCountry={DEFAULT_COUNTRY} />
    </div>
  );
}

import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { getT } from "@/i18n/server";
import { saveEmergencyCountry, saveRegion } from "@/app/actions/admin-emergency";

/** Countries and regions for the emergency module (SRS §3.2.2–3.2.3). */
export default async function EmergencyCountries() {
  await requirePermission("emergency:manage");
  const t = await getT();
  const [countries, regions] = await Promise.all([
    db.country.findMany({ orderBy: { name: "asc" } }),
    db.region.findMany({ orderBy: [{ countryCode: "asc" }, { name: "asc" }] }),
  ]);
  return (
    <div className="space-y-6">
      <Link href="/admin/emergency-services" className="text-sm text-forest-800 underline">← {t("emergency.admin.back")}</Link>
      <PageHeader title={t("emergency.admin.countries")} sub={t("emergency.admin.countriesSub")} />
      <div className="grid gap-4 lg:grid-cols-2">
        {countries.map((c) => {
          const rs = regions.filter((r) => r.countryCode === c.code);
          return (
            <div key={c.code} className="card space-y-3" data-testid={`em-country-${c.code}`}>
              <h2 className="text-lg font-semibold">{c.name} <span className="text-sm text-charcoal-500">{c.code}</span></h2>
              <ActionForm action={saveEmergencyCountry} submit={t("emergency.admin.save")} className="space-y-2">
                <input type="hidden" name="code" value={c.code} />
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="block"><span className="label">{t("emergency.admin.f.dialCode")}</span><input className="input" name="dialCode" defaultValue={c.dialCode} maxLength={4} /></label>
                  <label className="block"><span className="label">{t("emergency.admin.f.postcodePattern")}</span><input className="input font-mono" name="postcodePattern" defaultValue={c.postcodePattern} /></label>
                </div>
                <div className="flex flex-wrap gap-4 text-sm">
                  <label className="flex items-center gap-2"><input type="checkbox" name="emergencyActive" defaultChecked={c.emergencyActive} /> {t("emergency.admin.f.emergencyActive")}</label>
                  <label className="flex items-center gap-2"><input type="checkbox" name="hasRegions" defaultChecked={c.hasRegions} /> {t("emergency.admin.f.hasRegions")}</label>
                  <label className="flex items-center gap-2"><input type="checkbox" name="postcodeRequired" defaultChecked={c.postcodeRequired} /> {t("emergency.admin.f.postcodeRequired")}</label>
                </div>
              </ActionForm>
              <details>
                <summary className="cursor-pointer text-sm font-medium">{t("emergency.admin.regions", { count: rs.length })}</summary>
                <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
                  {rs.map((r) => <li key={r.code} className={r.active ? "" : "text-charcoal-400 line-through"}>{r.code} · {r.name}</li>)}
                </ul>
                <ActionForm action={saveRegion} submit={t("emergency.admin.saveRegion")} resetOnSuccess className="mt-3 grid gap-2 sm:grid-cols-3">
                  <input type="hidden" name="countryCode" value={c.code} />
                  <input className="input" name="code" placeholder={`${c.code}-XX`} aria-label={t("emergency.admin.f.regionCode")} />
                  <input className="input" name="name" placeholder={t("emergency.admin.f.name")} aria-label={t("emergency.admin.f.name")} />
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked /> {t("emergency.admin.f.active")}</label>
                </ActionForm>
              </details>
            </div>
          );
        })}
      </div>
    </div>
  );
}

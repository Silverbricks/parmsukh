import Link from "next/link";
import { PAY_METHODS, parseMethods } from "@/lib/payments/methods";
import { requirePermission } from "@/lib/auth";
import { listCountries, COUNTRY_FEATURES, FEATURE_LABELS } from "@/lib/countries";
import { ActionForm } from "@/components/action-form";
import { Field, Notice, PageHeader } from "@/components/ui";
import { addCountry, saveCountry } from "@/app/actions/countries";
import { getT } from "@/i18n/server";

export default async function Countries() {
  await requirePermission("countries:manage");
  const t = await getT();
  const countries = await listCountries();
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.nav.countries")} sub={t("admin.countries.sub")} />
      <Notice tone="warn">{t("admin.countries.warn")}</Notice>
      <Link href="/admin/countries/addresses" className="text-sm font-medium text-forest-800 underline" data-testid="address-countries-link">{t("address.admin.countries")} →</Link>
      <div className="grid gap-4 lg:grid-cols-2">
        {countries.map((c) => (
          <div key={c.code} className="card" data-testid={`country-${c.code}`}>
            <div className="flex items-baseline justify-between"><h2 className="text-xl font-semibold">{c.name} <span className="text-sm text-charcoal-500">{c.code} · {c.currency}</span></h2>
              <span className={`badge ${c.enabled ? "bg-forest-100 text-forest-800" : "bg-stone-200 text-stone-700"}`}>{c.enabled ? t("admin.countries.on") : t("admin.countries.off")}</span></div>
            <p className="text-xs text-charcoal-500">{c.regulator}{c.privacyLaw ? ` · ${c.privacyLaw}` : ""}</p>
            <ActionForm action={saveCountry} submit={t("admin.countries.save")} className="mt-3 space-y-3">
              <input type="hidden" name="code" value={c.code} />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label={t("admin.countries.emergency")} name="emergencyNumber" required defaultValue={c.emergencyNumber} />
                <Field label={t("admin.countries.urgent")} name="urgentNumber" defaultValue={c.urgentNumber} />
                <Field label={t("admin.countries.crisis")} name="crisisLine" defaultValue={c.crisisLine} hint={t("admin.countries.checkOfficial")} className="sm:col-span-2" />
                <Field label={t("admin.countries.currency")} name="currency" required maxLength={3} defaultValue={c.currency} />
                <Field label={t("admin.countries.codMax", { currency: c.currency })} name="codMaxOrder" inputMode="numeric" defaultValue={String(c.codMaxOrder)} hint={t("admin.countries.codMaxHint")} />
              </div>
              <fieldset className="flex flex-wrap gap-4 text-sm" data-testid={`methods-${c.code}`}>
                <legend className="label w-full">{t("payments.admin.methodsLegend")}</legend>
                {PAY_METHODS.map((m) => <label key={m} className="flex items-center gap-2"><input type="checkbox" name={`pm_${m}`} defaultChecked={parseMethods(c).includes(m)} data-testid={`pm-${c.code}-${m}`} /> {t(`payments.method.${m}`)}</label>)}
              </fieldset>
              <div className="flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2 font-medium"><input type="checkbox" name="enabled" defaultChecked={c.enabled} /> {t("admin.countries.countryOn")}</label>
                <label className="flex items-center gap-2"><input type="checkbox" name="codEnabled" defaultChecked={c.codEnabled} data-testid={`cod-${c.code}`} /> {t("admin.countries.cod")}</label>
                {COUNTRY_FEATURES.map((f) => <label key={f} className="flex items-center gap-2"><input type="checkbox" name={f} defaultChecked={c[f]} /> {t.label("admin.feature", f, FEATURE_LABELS[f])}</label>)}
              </div>
            </ActionForm>
          </div>
        ))}
      </div>
      <div className="card">
        <h2 className="section-title">{t("admin.countries.add")}</h2>
        <ActionForm action={addCountry} submit={t("admin.countries.addBtn")} resetOnSuccess className="mt-3 grid gap-3 sm:grid-cols-4">
          <Field label={t("admin.countries.iso")} name="code" required maxLength={2} placeholder="NZ" />
          <Field label={t("admin.countries.name")} name="name" required />
          <Field label={t("admin.countries.emergency")} name="emergencyNumber" required hint={t("admin.countries.checkOfficial")} />
          <Field label={t("admin.countries.currency")} name="currency" required maxLength={3} placeholder="NZD" />
        </ActionForm>
      </div>
    </div>
  );
}

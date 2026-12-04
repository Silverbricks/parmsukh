import { requirePermission } from "@/lib/auth";
import { listCountries, COUNTRY_FEATURES, FEATURE_LABELS, PAYMENT_PROVIDERS } from "@/lib/countries";
import { ActionForm } from "@/components/action-form";
import { Field, Notice, PageHeader, Select } from "@/components/ui";
import { addCountry, saveCountry } from "@/app/actions/countries";

export default async function Countries() {
  await requirePermission("countries:manage");
  const countries = await listCountries();
  return (
    <div className="space-y-6">
      <PageHeader title="Countries" sub="Switch countries and their features on or off. A feature is live only when both the country and the feature are on. Emergency numbers are always shown, even for countries that are off." />
      <Notice tone="warn">Before switching a country on: complete its legal review, privacy notice, product classification and payment set-up (SRS v4.1 §4). No online payment provider is active yet: one is switched on only after its merchant account, webhooks, refunds and payment verification are tested. The store currently checks out in INR with Indian PIN codes only.</Notice>
      <div className="grid gap-4 lg:grid-cols-2">
        {countries.map((c) => (
          <div key={c.code} className="card" data-testid={`country-${c.code}`}>
            <div className="flex items-baseline justify-between"><h2 className="text-xl font-semibold">{c.name} <span className="text-sm text-charcoal-500">{c.code} · {c.currency}</span></h2>
              <span className={`badge ${c.enabled ? "bg-forest-100 text-forest-800" : "bg-stone-200 text-stone-700"}`}>{c.enabled ? "On" : "Off"}</span></div>
            <p className="text-xs text-charcoal-500">{c.regulator}{c.privacyLaw ? ` · ${c.privacyLaw}` : ""}</p>
            <ActionForm action={saveCountry} submit="Save" className="mt-3 space-y-3">
              <input type="hidden" name="code" value={c.code} />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Emergency number" name="emergencyNumber" required defaultValue={c.emergencyNumber} />
                <Field label="Urgent advice number" name="urgentNumber" defaultValue={c.urgentNumber} />
                <Field label="Currency" name="currency" required maxLength={3} defaultValue={c.currency} />
                <Select label="Payment provider" required name="paymentProvider" options={Object.entries(PAYMENT_PROVIDERS) as [string, string][]} defaultValue={c.paymentProvider} />
              </div>
              <div className="flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2 font-medium"><input type="checkbox" name="enabled" defaultChecked={c.enabled} /> Country on</label>
                {COUNTRY_FEATURES.map((f) => <label key={f} className="flex items-center gap-2"><input type="checkbox" name={f} defaultChecked={c[f]} /> {FEATURE_LABELS[f]}</label>)}
              </div>
            </ActionForm>
          </div>
        ))}
      </div>
      <div className="card">
        <h2 className="section-title">Add a country</h2>
        <ActionForm action={addCountry} submit="Add country" resetOnSuccess className="mt-3 grid gap-3 sm:grid-cols-4">
          <Field label="ISO code" name="code" required maxLength={2} placeholder="NZ" />
          <Field label="Name" name="name" required />
          <Field label="Emergency number" name="emergencyNumber" required hint="Check it with an official source." />
          <Field label="Currency" name="currency" required maxLength={3} placeholder="NZD" />
        </ActionForm>
      </div>
    </div>
  );
}

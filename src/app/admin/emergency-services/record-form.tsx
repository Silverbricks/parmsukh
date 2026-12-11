import type { EmergencyRecord } from "@prisma/client";
import { ActionForm } from "@/components/action-form";
import { Area, Field, Select } from "@/components/ui";
import { RECORD_KINDS, SERVICE_TYPES } from "@/lib/emergency-rules";
import { saveEmergencyRecord } from "@/app/actions/admin-emergency";
import type { getT } from "@/i18n/server";

type T = Awaited<ReturnType<typeof getT>>;

/** Create/edit form for an emergency record. Verification status is never edited here: approval is separate. */
export function RecordForm({ t, r, countries, regions }: { t: T; r?: EmergencyRecord | null; countries: { code: string; name: string }[]; regions: { code: string; name: string; countryCode: string }[] }) {
  const v = (k: keyof EmergencyRecord) => (r ? String(r[k] ?? "") : "");
  return (
    <ActionForm action={saveEmergencyRecord} submit={t("emergency.admin.save")} className="space-y-4">
      {r && <input type="hidden" name="id" value={r.id} />}
      <div className="grid gap-3 sm:grid-cols-3">
        <Select label={t("emergency.admin.f.country")} name="countryCode" required defaultValue={v("countryCode")} options={countries.map((c) => [c.code, `${c.name} (${c.code})`] as [string, string])} />
        <label className="block"><span className="label">{t("emergency.admin.f.region")}</span>
          <input className="input" name="regionCode" list="em-regions" defaultValue={v("regionCode")} placeholder="AU-NSW" />
          <datalist id="em-regions">{regions.map((g) => <option key={g.code} value={g.code}>{g.name}</option>)}</datalist>
          <span className="text-xs text-charcoal-500">{t("emergency.admin.f.regionHint")}</span></label>
        <Select label={t("emergency.admin.f.kind")} name="kind" required defaultValue={v("kind") || "SERVICE"} options={RECORD_KINDS.map((k) => [k, t.label("emergency.admin.kind", k, k)] as [string, string])} />
        <Select label={t("emergency.admin.f.serviceType")} name="serviceType" defaultValue={v("serviceType")} options={[["", "—"], ...SERVICE_TYPES.map((k) => [k, t.label("emergency.types", k, k)] as [string, string])]} />
        <Field label={t("emergency.admin.f.name")} name="name" required defaultValue={v("name")} />
        <Field label={t("emergency.admin.f.number")} name="number" defaultValue={v("number")} placeholder="112" />
        <Field label={t("emergency.admin.f.website")} name="website" defaultValue={v("website")} placeholder="https://" />
        <Field label={t("emergency.admin.f.locale")} name="locale" defaultValue={v("locale") || "en"} maxLength={5} />
        <Field label={t("emergency.admin.f.sort")} name="sort" type="number" defaultValue={v("sort") || "0"} />
      </div>
      <Area label={t("emergency.admin.f.description")} name="description" defaultValue={v("description")} />
      <Area label={t("emergency.admin.f.body")} name="body" rows={5} defaultValue={v("body")} />
      <details className="rounded-lg border border-stone-200 p-3">
        <summary className="cursor-pointer text-sm font-medium">{t("emergency.admin.f.more")}</summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Select label={t("emergency.admin.f.ownership")} name="ownership" defaultValue={v("ownership")} options={[["", "—"], ["GOVERNMENT", t("emergency.ambulance.government")], ["PRIVATE", t("emergency.ambulance.private")]]} />
          <Field label={t("emergency.admin.f.availability")} name="availability" defaultValue={v("availability")} />
          <Field label={t("emergency.admin.f.languages")} name="languages" defaultValue={v("languages")} />
          <Field label={t("emergency.admin.f.address")} name="address" defaultValue={v("address")} />
          <Field label={t("emergency.admin.f.city")} name="city" defaultValue={v("city")} />
          <Field label={t("emergency.admin.f.postcode")} name="postcode" defaultValue={v("postcode")} />
          <Field label={t("emergency.admin.f.lat")} name="lat" defaultValue={v("lat")} />
          <Field label={t("emergency.admin.f.lng")} name="lng" defaultValue={v("lng")} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="edVerified" defaultChecked={r?.edVerified} /> {t("emergency.admin.f.edVerified")}</label>
        </div>
        <div className="mt-3"><Area label={t("emergency.admin.f.eligibility")} name="eligibility" defaultValue={v("eligibility")} /></div>
      </details>
      <fieldset className="grid gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 sm:grid-cols-2">
        <legend className="px-1 text-sm font-semibold">{t("emergency.admin.f.verification")}</legend>
        <Field label={t("emergency.admin.f.sourceUrl")} name="sourceUrl" defaultValue={v("sourceUrl")} placeholder="https://" />
        <Field label={t("emergency.admin.f.sourceOrg")} name="sourceOrg" defaultValue={v("sourceOrg")} />
        <Field label={t("emergency.admin.f.lastVerified")} name="lastVerified" type="date" defaultValue={v("lastVerified")} />
        <Field label={t("emergency.admin.f.nextReview")} name="nextReview" type="date" defaultValue={v("nextReview")} />
        <p className="text-xs text-amber-950 sm:col-span-2">{t("emergency.admin.f.verificationHint")}</p>
      </fieldset>
    </ActionForm>
  );
}

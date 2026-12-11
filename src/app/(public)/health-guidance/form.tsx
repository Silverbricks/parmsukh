"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { runGuidance, type GuidanceResult, type GuidanceState } from "@/app/actions/guidance";
import { Submit } from "@/components/submit";
import { useLocale, useT } from "@/i18n/client";
import { regionName, type T } from "@/i18n/format";
import { LOCALES } from "@/i18n/config";
import { CONCERNS, EVIDENCE_LABELS, LIBRARY_SYSTEMS, type EvidenceLabel, type LibrarySystem } from "@/lib/library";
import { DURATIONS, EMERGENCY_QUESTIONS, FOR_WHOM, PREFERENCES, PREGNANCY, SEVERITIES } from "@/lib/guidance";
import { equipmentCategoryHref } from "@/lib/url-map";

type Country = { code: string; name: string; emergency: string };

/** Option labels for a radio group, translated by code (English kept as the fallback). */
const opts = (t: T, prefix: string, o: Record<string, string>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, t.label(prefix, k, v)]));

function Radio({ name, options, defaultValue, required = true }: { name: string; options: Record<string, string>; defaultValue?: string; required?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(options).map(([k, v]) => (
        <label key={k} className="flex cursor-pointer items-center gap-2 rounded-lg border border-ivory-200 bg-white px-3 py-2 text-sm has-[:checked]:border-forest-600 has-[:checked]:bg-forest-50">
          <input type="radio" name={name} value={k} defaultChecked={defaultValue === k} required={required} /> {v}
        </label>
      ))}
    </div>
  );
}

export function GuidanceForm({ countries, defaultCountry }: { countries: Country[]; defaultCountry: string }) {
  const locale = useLocale();
  const t = useT();
  const [state, action] = useActionState<GuidanceState, FormData>(runGuidance, null);
  const [key, setKey] = useState(0);
  const [country, setCountry] = useState(defaultCountry);
  const [flagged, setFlagged] = useState(false);
  const emergency = countries.find((c) => c.code === country)?.emergency ?? ""; // "" = no verified number yet
  if (state && "result" in state) return <Result r={state.result} onRestart={() => { setKey((k) => k + 1); window.location.reload(); }} />;
  // A red flag must always reach the emergency answer, so the browser's required-field checks are switched off.
  return (
    <form key={key} action={action} noValidate={flagged} className="mt-8 space-y-6" aria-label={t("guidance.form.aria")}>
      <div role="note" className="rounded-xl border-2 border-red-700 bg-red-50 p-4 text-sm text-red-900">
        <b>{emergency ? t("guidance.form.emergencyBanner", { number: emergency }) : t("guidance.form.emergencyBannerLocal")}</b>{" "}<a href="/emergency-services" className="underline">{t("guidance.form.emergencyPage")}</a>
      </div>
      <section className="card space-y-3">
        <h2 className="section-title">{t("guidance.form.s1")}</h2>
        <Radio name="forWhom" options={opts(t, "labels.forWhom", FOR_WHOM)} />
      </section>
      <section className="card grid gap-4 md:grid-cols-2">
        <h2 className="section-title md:col-span-2">{t("guidance.form.s2")}</h2>
        <label className="block"><span className="label">{t("guidance.form.dob")} <span className="text-red-600">*</span></span><input className="input" type="date" name="dob" required /></label>
        <label className="block"><span className="label">{t("guidance.form.country")} <span className="text-red-600">*</span></span>
          <select className="input" name="country" value={country} onChange={(e) => setCountry(e.target.value)}>{countries.map((c) => <option key={c.code} value={c.code}>{regionName(c.code, LOCALES[locale].intl, c.name)}</option>)}</select></label>
        <label className="flex items-start gap-2 text-sm md:col-span-2"><input type="checkbox" name="guardianConfirmed" className="mt-1" /> {t("guidance.form.guardian")}</label>
      </section>
      <section className="card space-y-3">
        <h2 className="section-title">{t("guidance.form.s3")}</h2>
        <p className="text-sm text-charcoal-500">{t("guidance.form.s3note")}</p>
        <div className="grid gap-2 sm:grid-cols-2" onChange={(e) => setFlagged(!!(e.currentTarget as HTMLDivElement).querySelector("input:checked"))}>
          {EMERGENCY_QUESTIONS.map((q) => <label key={q.id} className="flex items-start gap-2 text-sm"><input type="checkbox" name="emergency" value={q.id} className="mt-1" /> {t.label("guidance.q", q.id, q.label)}</label>)}
        </div>
        {flagged && <div role="alert" data-testid="emergency-now" className="rounded-xl border-2 border-red-700 bg-red-50 p-4 text-red-900"><p className="text-2xl font-bold">{emergency ? t("guidance.form.emergencyNow", { number: emergency }) : t("guidance.form.emergencyNowLocal")}</p><p className="mt-1 text-sm">{t("guidance.form.emergencyNowText")}</p></div>}
      </section>
      <section className="card space-y-4">
        <h2 className="section-title">{t("guidance.form.s4")}</h2>
        <label className="block"><span className="label">{t("guidance.form.concern")} <span className="text-red-600">*</span></span>
          <select className="input" name="concern" required defaultValue=""><option value="" disabled>{t("guidance.form.choose")}</option>{Object.entries(CONCERNS).map(([k, v]) => <option key={k} value={k}>{t.label("labels.concern", k, v)}</option>)}</select></label>
        <label className="block"><span className="label">{t("guidance.form.describe")}</span>
          <textarea className="textarea" name="description" rows={3} maxLength={1000} placeholder={t("guidance.form.describePlaceholder")} /></label>
        <div><span className="label">{t("guidance.form.howLong")} <span className="text-red-600">*</span></span><Radio name="duration" options={opts(t, "labels.duration", DURATIONS)} /></div>
        <div><span className="label">{t("guidance.form.howSevere")} <span className="text-red-600">*</span></span><Radio name="severity" options={opts(t, "labels.severity", SEVERITIES)} /></div>
      </section>
      <section className="card space-y-4">
        <h2 className="section-title">{t("guidance.form.s5")}</h2>
        <p className="text-sm text-charcoal-500">{t("guidance.form.s5note")}</p>
        <div className="grid gap-2 sm:grid-cols-3 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" name="hasConditions" /> {t("guidance.form.hasConditions")}</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="hasAllergies" /> {t("guidance.form.hasAllergies")}</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="takesMedicines" /> {t("guidance.form.takesMedicines")}</label>
        </div>
        <div><span className="label">{t("guidance.form.pregnant")}</span><Radio name="pregnancy" options={opts(t, "labels.pregnancy", PREGNANCY)} defaultValue="NA" /></div>
      </section>
      <section className="card space-y-3">
        <h2 className="section-title">{t("guidance.form.s6")}</h2>
        <Radio name="preference" options={opts(t, "labels.preference", PREFERENCES)} defaultValue="UNSURE" />
      </section>
      <FormError state={state} />
      <Submit pendingText={t("guidance.form.checking")} className="btn-primary w-full">{t("guidance.form.show")}</Submit>
    </form>
  );
}

function FormError({ state }: { state: GuidanceState }) {
  if (!state || !("error" in state)) return null;
  return <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{state.error}</p>;
}

const TONE: Record<string, string> = {
  EMERGENCY: "border-red-700 bg-red-50 text-red-900", URGENT: "border-red-500 bg-red-50 text-red-900",
  SEE_DOCTOR: "border-amber-500 bg-amber-50 text-amber-900", SEE_PRACTITIONER: "border-forest-400 bg-forest-50 text-forest-900", INFORMATION: "border-forest-300 bg-white text-charcoal-900",
};

function Result({ r, onRestart }: { r: GuidanceResult; onRestart: () => void }) {
  const t = useT();
  const urgent = r.outcome === "EMERGENCY" || r.outcome === "URGENT";
  return (
    <div className="mt-8 space-y-6" data-testid="guidance-result" data-outcome={r.outcome}>
      <div role={urgent ? "alert" : undefined} className={`rounded-xl border-2 p-5 ${TONE[r.outcome]}`}>
        <h2 className="text-2xl font-semibold">{r.title}</h2>
        {r.outcome === "EMERGENCY" && <p className="mt-2 text-3xl font-bold">{r.emergencyNumber ? <a href={`tel:${r.emergencyNumber}`} className="underline">{t("guidance.result.call", { number: r.emergencyNumber })}</a> : t("guidance.result.callLocal")}</p>}
        {r.outcome === "EMERGENCY" && <p className="mt-1 text-sm"><a href="/emergency-services" className="font-semibold underline">{t("guidance.form.emergencyPage")}</a></p>}
        {r.outcome === "URGENT" && r.urgentNumber && <p className="mt-2 text-lg font-semibold">{t("guidance.result.urgentAlso", { country: r.countryName, number: r.urgentNumber })}</p>}
        <p className="mt-2">{r.text}</p>
        {r.rules.length > 0 && <ul className="mt-2 list-disc pl-5 text-sm">{r.rules.map((x) => <li key={x.id}>{x.title}</li>)}</ul>}
        {r.reasons.length > 0 && <ul className="mt-2 list-disc pl-5 text-sm">{r.reasons.map((x) => <li key={x}>{x}</li>)}</ul>}
      </div>
      {!r.countryLive && !urgent && <p className="rounded-lg bg-ivory-100 p-3 text-sm">{r.emergencyNumber ? t("guidance.result.notLive", { country: r.countryName, number: r.emergencyNumber }) : t("guidance.result.notLiveLocal", { country: r.countryName })}</p>}
      {r.cautions.length > 0 && (
        <section className="card"><h3 className="section-title">{t("guidance.result.safetyPoints")}</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{r.cautions.map((c) => <li key={c}>{c}</li>)}</ul></section>
      )}
      {r.entries.length > 0 && (
        <section>
          <h3 className="section-title">{t("guidance.result.generalInfo")}</h3>
          <p className="text-sm text-charcoal-500">{t("guidance.result.generalInfoNote")}</p>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {r.entries.map((e) => (
              <Link key={e.slug} href={`/knowledge/${e.slug}`} className="card block hover:shadow-md">
                <div className="text-xs uppercase tracking-wide text-charcoal-500">{t.label("labels.librarySystem", e.system, LIBRARY_SYSTEMS[e.system as LibrarySystem])}</div>
                <div className="font-semibold">{e.title}</div>
                <span className="badge mt-1 bg-ivory-200 text-charcoal-700">{t.label("labels.evidence", e.evidenceLabel, EVIDENCE_LABELS[e.evidenceLabel as EvidenceLabel]?.title)}</span>
                <p className="mt-2 line-clamp-3 text-sm text-charcoal-700">{e.summary}</p>
                <p className="mt-2 line-clamp-2 text-xs text-red-800">{t("guidance.result.safety")} {e.safety}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
      {r.practitionerSystems.length > 0 && (
        <section className="card flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="section-title">{t("guidance.result.talk")}</h3><p className="text-sm text-charcoal-600">{t("guidance.result.verified", { systems: r.practitionerSystems.map((x) => t.label("labels.system", x, x.charAt(0) + x.slice(1).toLowerCase())).join(t("guidance.result.or")) })}</p></div>
          <Link href="/find-care/practitioners" className="btn-primary">{t("guidance.result.find")}</Link>
        </section>
      )}
      {r.equipment.length > 0 && (
        <section className="card">
          <h3 className="section-title">{t("guidance.result.equipment")}</h3>
          <p className="text-sm text-charcoal-600">{t("guidance.result.equipmentNote")}</p>
          <div className="mt-2 flex flex-wrap gap-2">{r.equipment.map((c) => <Link key={c.slug} href={equipmentCategoryHref(c.slug)} className="btn-outline btn-sm">{c.name}</Link>)}</div>
        </section>
      )}
      <p className="text-sm text-charcoal-600">{r.disclaimer}{r.saved ? t("guidance.result.saved") : ""}</p>
      <button type="button" onClick={onRestart} className="btn-ghost">{t("guidance.result.restart")}</button>
    </div>
  );
}

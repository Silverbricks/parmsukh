"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { runGuidance, type GuidanceResult, type GuidanceState } from "@/app/actions/guidance";
import { Submit } from "@/components/submit";
import { CONCERNS, EVIDENCE_LABELS, LIBRARY_SYSTEMS, type EvidenceLabel, type LibrarySystem } from "@/lib/library";
import { DURATIONS, EMERGENCY_QUESTIONS, FOR_WHOM, PREFERENCES, PREGNANCY, SEVERITIES } from "@/lib/guidance";

type Country = { code: string; name: string; emergency: string };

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
  const [state, action] = useActionState<GuidanceState, FormData>(runGuidance, null);
  const [key, setKey] = useState(0);
  const [country, setCountry] = useState(defaultCountry);
  const [flagged, setFlagged] = useState(false);
  const emergency = countries.find((c) => c.code === country)?.emergency ?? "112";
  if (state && "result" in state) return <Result r={state.result} onRestart={() => { setKey((k) => k + 1); window.location.reload(); }} />;
  // A red flag must always reach the emergency answer, so the browser's required-field checks are switched off.
  return (
    <form key={key} action={action} noValidate={flagged} className="mt-8 space-y-6" aria-label="Health guidance questions">
      <div role="note" className="rounded-xl border-2 border-red-700 bg-red-50 p-4 text-sm text-red-900">
        <b>In an emergency, do not use this form. Call {emergency} now.</b>
      </div>
      <section className="card space-y-3">
        <h2 className="section-title">1. Who needs help?</h2>
        <Radio name="forWhom" options={FOR_WHOM} />
      </section>
      <section className="card grid gap-4 md:grid-cols-2">
        <h2 className="section-title md:col-span-2">2. About the person</h2>
        <label className="block"><span className="label">Date of birth <span className="text-red-600">*</span></span><input className="input" type="date" name="dob" required /></label>
        <label className="block"><span className="label">Country <span className="text-red-600">*</span></span>
          <select className="input" name="country" value={country} onChange={(e) => setCountry(e.target.value)}>{countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></label>
        <label className="flex items-start gap-2 text-sm md:col-span-2"><input type="checkbox" name="guardianConfirmed" className="mt-1" /> If the person is under 18: I am their parent or guardian, or they are completing this with one.</label>
      </section>
      <section className="card space-y-3">
        <h2 className="section-title">3. Does the person have any of these right now?</h2>
        <p className="text-sm text-charcoal-500">Tick any that apply. If you tick one, we will tell you to get emergency help.</p>
        <div className="grid gap-2 sm:grid-cols-2" onChange={(e) => setFlagged(!!(e.currentTarget as HTMLDivElement).querySelector("input:checked"))}>
          {EMERGENCY_QUESTIONS.map((q) => <label key={q.id} className="flex items-start gap-2 text-sm"><input type="checkbox" name="emergency" value={q.id} className="mt-1" /> {q.label}</label>)}
        </div>
        {flagged && <div role="alert" data-testid="emergency-now" className="rounded-xl border-2 border-red-700 bg-red-50 p-4 text-red-900"><p className="text-2xl font-bold">Get emergency help now: call {emergency}</p><p className="mt-1 text-sm">Or go to the nearest emergency department. Do not wait and do not use natural remedies instead.</p></div>}
      </section>
      <section className="card space-y-4">
        <h2 className="section-title">4. The concern</h2>
        <label className="block"><span className="label">Main concern <span className="text-red-600">*</span></span>
          <select className="input" name="concern" required defaultValue=""><option value="" disabled>Choose…</option>{Object.entries(CONCERNS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="block"><span className="label">Describe it briefly (optional, not stored)</span>
          <textarea className="textarea" name="description" rows={3} maxLength={1000} placeholder="For example: stiff knees in the morning, worse in winter" /></label>
        <div><span className="label">How long has it been going on? <span className="text-red-600">*</span></span><Radio name="duration" options={DURATIONS} /></div>
        <div><span className="label">How severe is it? <span className="text-red-600">*</span></span><Radio name="severity" options={SEVERITIES} /></div>
      </section>
      <section className="card space-y-4">
        <h2 className="section-title">5. Safety</h2>
        <p className="text-sm text-charcoal-500">Tick what applies. You do not need to say what the conditions, allergies or medicines are.</p>
        <div className="grid gap-2 sm:grid-cols-3 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" name="hasConditions" /> Has a long-term health condition</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="hasAllergies" /> Has allergies</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="takesMedicines" /> Takes medicines or supplements</label>
        </div>
        <div><span className="label">Pregnant or breastfeeding?</span><Radio name="pregnancy" options={PREGNANCY} defaultValue="NA" /></div>
      </section>
      <section className="card space-y-3">
        <h2 className="section-title">6. Which approach interests you?</h2>
        <Radio name="preference" options={PREFERENCES} defaultValue="UNSURE" />
      </section>
      <FormError state={state} />
      <Submit pendingText="Checking…" className="btn-primary w-full">Show guidance</Submit>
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
  const urgent = r.outcome === "EMERGENCY" || r.outcome === "URGENT";
  return (
    <div className="mt-8 space-y-6" data-testid="guidance-result" data-outcome={r.outcome}>
      <div role={urgent ? "alert" : undefined} className={`rounded-xl border-2 p-5 ${TONE[r.outcome]}`}>
        <h2 className="text-2xl font-semibold">{r.title}</h2>
        {r.outcome === "EMERGENCY" && <p className="mt-2 text-3xl font-bold">Call {r.emergencyNumber}</p>}
        {r.outcome === "URGENT" && r.urgentNumber && <p className="mt-2 text-lg font-semibold">In {r.countryName} you can also call {r.urgentNumber} for urgent advice.</p>}
        <p className="mt-2">{r.text}</p>
        {r.rules.length > 0 && <ul className="mt-2 list-disc pl-5 text-sm">{r.rules.map((x) => <li key={x.id}>{x.title}</li>)}</ul>}
        {r.reasons.length > 0 && <ul className="mt-2 list-disc pl-5 text-sm">{r.reasons.map((x) => <li key={x}>{x}</li>)}</ul>}
      </div>
      {!r.countryLive && !urgent && <p className="rounded-lg bg-ivory-100 p-3 text-sm">PARMSUKH guidance content is not available in {r.countryName} yet. Please speak to a local qualified practitioner. Emergency number: {r.emergencyNumber}.</p>}
      {r.cautions.length > 0 && (
        <section className="card"><h3 className="section-title">Safety points</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{r.cautions.map((c) => <li key={c}>{c}</li>)}</ul></section>
      )}
      {r.entries.length > 0 && (
        <section>
          <h3 className="section-title">General information</h3>
          <p className="text-sm text-charcoal-500">Education from our reviewed library. None of this is a recommendation for you personally; talk to a practitioner before using any product.</p>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {r.entries.map((e) => (
              <Link key={e.slug} href={`/library/${e.slug}`} className="card block hover:shadow-md">
                <div className="text-xs uppercase tracking-wide text-charcoal-500">{LIBRARY_SYSTEMS[e.system as LibrarySystem]}</div>
                <div className="font-semibold">{e.title}</div>
                <span className="badge mt-1 bg-ivory-200 text-charcoal-700">{EVIDENCE_LABELS[e.evidenceLabel as EvidenceLabel]?.title}</span>
                <p className="mt-2 line-clamp-3 text-sm text-charcoal-700">{e.summary}</p>
                <p className="mt-2 line-clamp-2 text-xs text-red-800">Safety: {e.safety}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
      {r.practitionerSystems.length > 0 && (
        <section className="card flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="section-title">Talk to a practitioner</h3><p className="text-sm text-charcoal-600">A verified {r.practitionerSystems.map((x) => x.charAt(0) + x.slice(1).toLowerCase()).join(" or ")} practitioner can assess this with you.</p></div>
          <Link href="/practitioners" className="btn-primary">Find a practitioner</Link>
        </section>
      )}
      {r.equipment.length > 0 && (
        <section className="card">
          <h3 className="section-title">Support equipment</h3>
          <p className="text-sm text-charcoal-600">If day-to-day support would help, these sections of our separate equipment store may be relevant. Ask a practitioner if you are unsure what fits.</p>
          <div className="mt-2 flex flex-wrap gap-2">{r.equipment.map((c) => <Link key={c.slug} href={`/equipment?category=${c.slug}`} className="btn-outline btn-sm">{c.name}</Link>)}</div>
        </section>
      )}
      <p className="text-sm text-charcoal-600">{r.disclaimer}{r.saved ? " A summary of your answers (no names or descriptions) is saved in your dashboard." : ""}</p>
      <button type="button" onClick={onRestart} className="btn-ghost">Start again</button>
    </div>
  );
}

import { CONDITION_CATEGORIES, RESTRICTED_CATEGORIES, type ConditionCategory } from "@/lib/conditions";
import { EvidenceBadge } from "./library-entry";

type C = {
  name: string; altNames: string; category: string; summary: string; causes: string; symptoms: string; selfCare: string; naturalApproaches: string;
  evidenceLabel: string; evidenceNote: string; precautions: string; seekHelp: string; emergencySigns: string; sources: string;
};

const para = (t: string) => t.split(/\n{2,}|\n/).filter(Boolean).map((p, i) => <p key={i} className="text-charcoal-800">{p}</p>);

function Section({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return <section className="space-y-2" id={id}><h2 className="text-xl font-semibold">{title}</h2>{children}</section>;
}

/** The standard condition page. Shared by the public page and the admin preview. */
export function ConditionView({ c, emergencyNumber = "112" }: { c: C; emergencyNumber?: string }) {
  return (
    <article className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-wide text-charcoal-500">{CONDITION_CATEGORIES[c.category as ConditionCategory] ?? c.category}</div>
        <h1 className="text-4xl font-semibold">{c.name}</h1>
        {c.altNames && <div className="text-sm text-charcoal-500">Also called: {c.altNames}</div>}
      </div>
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900" data-testid="emergency-signs">
        <b>Call {emergencyNumber} now if:</b> {c.emergencySigns}
      </div>
      {RESTRICTED_CATEGORIES.includes(c.category as ConditionCategory) && (
        <p className="rounded-lg border border-ivory-200 bg-ivory-100 p-3 text-xs text-charcoal-600">
          This page is general information. PARMSUKH does not sell or promote remedies for this condition. Please speak to a qualified practitioner.
        </p>
      )}
      <Section title="Overview">{para(c.summary)}</Section>
      {c.causes && <Section title="Common causes">{para(c.causes)}</Section>}
      {c.symptoms && <Section title="Common signs">{para(c.symptoms)}<p className="text-xs text-charcoal-500">Many conditions share these signs. Only a qualified professional can tell what is causing yours.</p></Section>}
      {c.selfCare && <Section title="Everyday self-care">{para(c.selfCare)}</Section>}
      {c.naturalApproaches && (
        <Section title="Ayurveda, Homoeopathy and herbal approaches">
          <div className="flex flex-wrap items-center gap-2 text-sm"><EvidenceBadge label={c.evidenceLabel} /> <span className="text-charcoal-600">{c.evidenceNote}</span></div>
          {para(c.naturalApproaches)}
          <p className="text-xs text-charcoal-500">Traditional use is not the same as proof that something works. Natural approaches should not delay medical care, and you should not stop prescribed medicines.</p>
        </Section>
      )}
      {c.precautions && <Section title="Precautions">{para(c.precautions)}</Section>}
      <Section title="When to see a doctor" id="seek-help">{para(c.seekHelp)}</Section>
      {c.sources && <section><h2 className="text-sm font-semibold">Sources</h2><ul className="list-disc pl-5 text-xs text-charcoal-600">{c.sources.split("\n").filter(Boolean).map((x) => <li key={x}>{x}</li>)}</ul></section>}
    </article>
  );
}

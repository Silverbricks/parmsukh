import type { ReactNode } from "react";
import { CONDITION_CATEGORIES, RESTRICTED_CATEGORIES, parseConditionFaqs, type ConditionCategory } from "@/lib/conditions";
import { conditionGroups, groupName } from "@/lib/condition-groups";
import { STANDARD_PRECAUTIONS, showsPremium, type Unlock } from "@/lib/health-library";
import { getLocale, getT } from "@/i18n/server";
import { EvidenceBadge } from "./library-entry";
import { FormulaDetails, FormulaSafety, type PublicFormula } from "./health-library/formulas";

type C = {
  name: string; altNames: string; category: string; summary: string; causes: string; symptoms: string; selfCare: string; naturalApproaches: string;
  evidenceLabel: string; evidenceNote: string; precautions: string; seekHelp: string; emergencySigns: string; sources: string;
  homoeopathyInfo?: string; ayurvedaInfo?: string; herbalInfo?: string; premiumGuide?: string;
  subgroup?: string; riskFactors?: string; diagnosis?: string; conventionalCare?: string; prevention?: string; faqs?: string;
};

const para = (t: string) => t.split(/\n{2,}|\n/).filter(Boolean).map((p, i) => <p key={i} className="text-charcoal-800">{p}</p>);

function Section({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return <section className="scroll-mt-24 space-y-2" id={id}><h2 className="text-xl font-semibold">{title}</h2>{children}</section>;
}

/**
 * The standard condition page, shared by the public library page and the admin preview. Condition text is database
 * content (translated through the content translation workflow).
 *
 * Natural Health & Treatment Library (owner decisions 23 Dec 2026): `unlock` decides the premium sections (self-care,
 * prevention, the complete guide, natural-approaches references and approved formulas). When they are locked they are
 * not rendered at all (so never sent to the browser) and `locked` is shown in their place. Safety is always free:
 * emergency signs, precautions, the standard precautions, formula safety, when to see a doctor.
 */
export async function ConditionView({ c, unlock = "FREE", formulas = [], locked }: { c: C; unlock?: Unlock; formulas?: PublicFormula[]; locked?: ReactNode }) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const v = (k: string) => t(`conditions.view.${k}`);
  const group = c.subgroup ? (await conditionGroups({ category: c.category })).find((g) => g.key === c.subgroup) : undefined;
  const faqs = parseConditionFaqs(c.faqs ?? "");
  const premium = showsPremium(unlock);
  const natural = ([["homoeopathy", c.homoeopathyInfo], ["ayurveda", c.ayurvedaInfo], ["herbal", c.herbalInfo]] as const).filter(([, text]) => text);
  return (
    <article className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-wide text-charcoal-500">
          {t.label("labels.conditionCategory", c.category, CONDITION_CATEGORIES[c.category as ConditionCategory] ?? c.category)}
          {group && <span data-testid="condition-subgroup"> · {groupName(group, locale)}</span>}
        </div>
        <h1 className="text-4xl font-semibold">{c.name}</h1>
        {c.altNames && <div className="text-sm text-charcoal-500">{t("conditions.view.alsoCalled", { names: c.altNames })}</div>}
      </div>
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900" data-testid="emergency-signs">
        <b>{t("conditions.view.callNow", { number: t("common.localEmergencyNumber") })}</b> {c.emergencySigns}
      </div>
      {RESTRICTED_CATEGORIES.includes(c.category as ConditionCategory) && (
        <p className="rounded-lg border border-ivory-200 bg-ivory-100 p-3 text-xs text-charcoal-600">{v("restricted")}</p>
      )}
      <Section title={v("overview")} id="overview">{para(c.summary)}</Section>
      {c.causes && <Section title={v("causes")} id="causes">{para(c.causes)}</Section>}
      {c.symptoms && <Section title={v("signs")} id="signs">{para(c.symptoms)}<p className="text-xs text-charcoal-500">{v("signsNote")}</p></Section>}
      {c.riskFactors && <Section title={v("riskFactors")} id="risk-factors">{para(c.riskFactors)}</Section>}
      {c.diagnosis && <Section title={v("diagnosis")} id="diagnosis">{para(c.diagnosis)}</Section>}
      {c.conventionalCare && <Section title={v("conventionalCare")} id="conventional-care">{para(c.conventionalCare)}<p className="text-xs text-charcoal-500">{v("conventionalNote")}</p></Section>}

      {premium && (
        <div className="space-y-6" id="premium" data-testid="premium-content">
          {unlock !== "FREE" && <p className="rounded-lg border border-gold-200 bg-gold-50 p-3 text-sm text-charcoal-700" data-testid="premium-unlocked">{t(unlock === "OPEN" ? "healthLibrary.openNow" : "healthLibrary.unlocked")}</p>}
          {c.selfCare && <Section title={v("selfCare")} id="self-care">{para(c.selfCare)}</Section>}
          {c.prevention && <Section title={v("prevention")} id="prevention">{para(c.prevention)}</Section>}
          {c.premiumGuide && <Section title={t("healthLibrary.completeGuide")} id="complete-guide">{para(c.premiumGuide)}</Section>}
          {(c.naturalApproaches || natural.length > 0) && (
            <Section title={v("natural")} id="natural-approaches">
              <div className="flex flex-wrap items-center gap-2 text-sm"><EvidenceBadge label={c.evidenceLabel} /> <span className="text-charcoal-600">{c.evidenceNote}</span></div>
              {c.naturalApproaches && para(c.naturalApproaches)}
              {natural.map(([k, text]) => (
                <div key={k} className="scroll-mt-24 space-y-1" id={k} data-testid={`condition-${k}`}><h3 className="font-semibold">{v(k)}</h3>{para(text!)}</div>
              ))}
              <p className="text-xs text-charcoal-500">{v("naturalNote")}</p>
            </Section>
          )}
          {formulas.length > 0 && <FormulaDetails formulas={formulas} />}
        </div>
      )}
      {!premium && locked}

      <Section title={v("precautions")} id="precautions">
        {c.precautions && para(c.precautions)}
        <ul className="list-disc space-y-1 pl-5 text-sm text-charcoal-800" data-testid="standard-precautions">
          {STANDARD_PRECAUTIONS.map((k) => <li key={k}>{t(`healthLibrary.precautions.${k}`)}</li>)}
        </ul>
      </Section>
      {formulas.length > 0 && <FormulaSafety formulas={formulas} />}
      <Section title={v("seeDoctor")} id="seek-help">{para(c.seekHelp)}</Section>
      {faqs.length > 0 && (
        <Section title={v("faqs")} id="faqs">
          <div className="space-y-2" data-testid="condition-faqs">
            {faqs.map((f) => <details key={f.q} className="rounded-lg border border-ivory-200 bg-white p-3"><summary className="cursor-pointer font-medium">{f.q}</summary><p className="mt-2 text-charcoal-800">{f.a}</p></details>)}
          </div>
        </Section>
      )}
      {c.sources && <section><h2 className="text-sm font-semibold">{v("sources")}</h2><ul className="list-disc pl-5 text-xs text-charcoal-600">{c.sources.split("\n").filter(Boolean).map((x) => <li key={x}>{x}</li>)}</ul></section>}
    </article>
  );
}

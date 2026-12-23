import { EvidenceBadge } from "../library-entry";
import { ingredientLines } from "@/lib/health-library";
import { getT } from "@/i18n/server";

export type PublicFormula = {
  id: string; code: string; name: string; system: string; ingredients: string; preparation: string; potency: string; potencyVerified: boolean;
  traditionalUse: string; evidenceLabel: string; evidenceNote: string; contraindications: string; interactions: string; pregnancySafety: string; pregnancyNote: string;
};

/**
 * Approved formulas (premium): traditional references, never prescriptions. Potency is shown only once verified by the
 * approving practitioner. No doses are ever stored or shown (the formula rules refuse them).
 */
export async function FormulaDetails({ formulas }: { formulas: PublicFormula[] }) {
  const t = await getT();
  return (
    <section className="scroll-mt-24 space-y-3" id="formulas" data-testid="formula-details">
      <h2 className="text-xl font-semibold">{t("healthLibrary.formulas.title")}</h2>
      <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{t("healthLibrary.formulas.notPrescription")}</p>
      {formulas.map((f) => (
        <div key={f.id} className="rounded-lg border border-ivory-200 bg-white p-4 text-sm" data-testid={`formula-${f.code}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">{f.name}</h3>
            <span className="text-xs text-charcoal-500">{f.code} · {t(`healthLibrary.system.${f.system}`)}</span>
          </div>
          <div className="mt-2"><b>{t("healthLibrary.formulas.ingredients")}</b><ul className="list-disc pl-5">{ingredientLines(f.ingredients).map((i) => <li key={i}>{i}</li>)}</ul></div>
          {f.preparation && <p className="mt-2"><b>{t("healthLibrary.formulas.preparation")}</b> {f.preparation}</p>}
          {f.potency && f.potencyVerified && <p className="mt-2" data-testid="formula-potency"><b>{t("healthLibrary.formulas.potency")}</b> {f.potency}</p>}
          <p className="mt-2"><b>{t("healthLibrary.formulas.traditionalUse")}</b> {f.traditionalUse}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2"><EvidenceBadge label={f.evidenceLabel} /><span className="text-charcoal-600">{f.evidenceNote}</span></div>
        </div>
      ))}
    </section>
  );
}

/** Safety of every approved formula: always free (owner rule: safety is never paid content). */
export async function FormulaSafety({ formulas }: { formulas: PublicFormula[] }) {
  const t = await getT();
  return (
    <section className="scroll-mt-24 space-y-3" id="formula-safety" data-testid="formula-safety">
      <h2 className="text-xl font-semibold">{t("healthLibrary.formulas.safetyTitle")}</h2>
      {formulas.map((f) => (
        <div key={f.id} className="rounded-lg border border-red-100 bg-red-50/40 p-4 text-sm">
          <h3 className="font-semibold">{f.name} <span className="text-xs font-normal text-charcoal-500">({f.code})</span></h3>
          <p className="mt-1"><b>{t("healthLibrary.formulas.contraindications")}</b> {f.contraindications}</p>
          <p className="mt-1"><b>{t("healthLibrary.formulas.interactions")}</b> {f.interactions}</p>
          <p className="mt-1"><b>{t("healthLibrary.formulas.pregnancy")}</b> {t(`healthLibrary.pregnancy.${f.pregnancySafety}`)}{f.pregnancyNote ? ` ${f.pregnancyNote}` : ""}</p>
        </div>
      ))}
    </section>
  );
}

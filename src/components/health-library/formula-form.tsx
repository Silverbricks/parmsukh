import { ActionForm } from "@/components/action-form";
import { Area, Field, Select } from "@/components/ui";
import { saveFormula } from "@/app/actions/formulas";
import { EVIDENCE_LABELS } from "@/lib/library";
import { FORMULA_SYSTEMS, PREGNANCY_SAFETY } from "@/lib/health-library";
import { getT } from "@/i18n/server";

type F = {
  id: string; name: string; system: string; conditionId: string; ingredients: string; preparation: string; potency: string; traditionalUse: string;
  evidenceLabel: string; evidenceNote: string; contraindications: string; interactions: string; pregnancySafety: string; pregnancyNote: string; safetyChecks: string; sources: string;
};

/** The formula template (owner request §4). Doses are refused; potency is shown publicly only once an approver verifies it. */
export async function FormulaForm({ f, conditions, conditionId }: { f?: F; conditions: { id: string; name: string }[]; conditionId?: string }) {
  const t = await getT();
  const k = (x: string) => t(`healthLibrary.formulaForm.${x}`);
  return (
    <ActionForm action={saveFormula} submit={f ? t("adminContent.common.saveDraft") : t("adminContent.common.createDraft")} id="formula-form">
      {f && <input type="hidden" name="id" value={f.id} />}
      <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{k("intro")}</p>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label={k("name")} name="name" required defaultValue={f?.name} />
        <Select label={k("condition")} name="conditionId" required defaultValue={f?.conditionId ?? conditionId} options={conditions.map((c) => [c.id, c.name] as [string, string])} />
        <Select label={k("system")} name="system" required defaultValue={f?.system} options={Object.keys(FORMULA_SYSTEMS).map((s) => [s, t(`healthLibrary.system.${s}`)] as [string, string])} />
      </div>
      <Area label={k("ingredients")} name="ingredients" rows={5} defaultValue={f?.ingredients} placeholder={k("ingredientsHint")} />
      <div className="grid gap-4 md:grid-cols-2">
        <Area label={k("preparation")} name="preparation" rows={3} defaultValue={f?.preparation} />
        <Area label={k("potency")} name="potency" rows={3} defaultValue={f?.potency} placeholder={k("potencyHint")} />
      </div>
      <Area label={k("traditionalUse")} name="traditionalUse" rows={3} defaultValue={f?.traditionalUse} />
      <div className="grid gap-4 md:grid-cols-3">
        <Select label={k("evidenceLabel")} name="evidenceLabel" defaultValue={f?.evidenceLabel ?? "TRADITIONAL"} options={Object.entries(EVIDENCE_LABELS).map(([x, v]) => [x, t.label("labels.evidence", x, v.title)] as [string, string])} />
        <Area label={k("evidenceNote")} name="evidenceNote" rows={3} defaultValue={f?.evidenceNote} className="md:col-span-2" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Area label={k("contraindications")} name="contraindications" rows={4} defaultValue={f?.contraindications} />
        <Area label={k("interactions")} name="interactions" rows={4} defaultValue={f?.interactions} />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Select label={k("pregnancySafety")} name="pregnancySafety" defaultValue={f?.pregnancySafety ?? "NOT_REVIEWED"} options={Object.keys(PREGNANCY_SAFETY).map((x) => [x, t(`healthLibrary.pregnancy.${x}`)] as [string, string])} />
        <Area label={k("pregnancyNote")} name="pregnancyNote" rows={2} defaultValue={f?.pregnancyNote} className="md:col-span-2" />
      </div>
      <Area label={k("safetyChecks")} name="safetyChecks" rows={4} defaultValue={f?.safetyChecks} placeholder={k("safetyChecksHint")} />
      <Area label={t("adminContent.common.sources")} name="sources" rows={3} defaultValue={f?.sources} />
    </ActionForm>
  );
}

import { ActionForm } from "./action-form";
import { Area, Field, Select } from "./ui";
import { saveCondition } from "@/app/actions/conditions";
import { CONDITION_CATEGORIES, splitCsv } from "@/lib/conditions";
import { conditionGroups, groupName } from "@/lib/condition-groups";
import { EVIDENCE_LABELS } from "@/lib/library";
import { SYSTEMS } from "@/lib/constants";
import { getLocale, getT } from "@/i18n/server";

type C = {
  id: string; name: string; altNames: string; category: string; subgroup: string; summary: string; causes: string; symptoms: string; selfCare: string;
  naturalApproaches: string; evidenceLabel: string; evidenceNote: string; precautions: string; seekHelp: string; emergencySigns: string;
  sources: string; practitionerSystems: string; relatedEntries: string; seoTitle: string; seoDescription: string;
  riskFactors: string; diagnosis: string; conventionalCare: string; prevention: string; faqs: string;
  homoeopathyInfo: string; ayurvedaInfo: string; herbalInfo: string;
  premiumGuide?: string; linkTo?: string; extraCategories?: string;
};

export async function ConditionForm({ c }: { c?: C }) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  // Active groups, plus the page's current group even if it has since been switched off.
  const groups = (await conditionGroups()).filter((g) => g.active || (g.category === c?.category && g.key === c?.subgroup));
  const systems = splitCsv(c?.practitionerSystems ?? "");
  return (
    <ActionForm action={saveCondition} submit={c ? t("adminContent.common.saveDraft") : t("adminContent.common.createDraft")}>
      {c && <input type="hidden" name="id" value={c.id} />}
      <p className="text-sm text-charcoal-600">{t("adminContent.conditions.fIntro")}</p>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label={t("adminContent.conditions.fName")} name="name" required defaultValue={c?.name} />
        <Select label={t("adminContent.conditions.fCategory")} name="category" required options={Object.entries(CONDITION_CATEGORIES).map(([k, v]) => [k, t.label("labels.conditionCategory", k, v)] as [string, string])} defaultValue={c?.category} />
        <Field label={t("adminContent.conditions.fAltNames")} name="altNames" defaultValue={c?.altNames} />
      </div>
      <Select label={t("adminContent.conditions.fSubgroup")} name="subgroup" defaultValue={c?.subgroup ?? ""}
        options={[["", t("adminContent.conditions.noSubgroup")] as [string, string], ...groups.map((g) => [g.key, `${t.label("labels.conditionCategory", g.category, CONDITION_CATEGORIES[g.category as keyof typeof CONDITION_CATEGORIES] ?? g.category)}: ${groupName(g, locale)}`] as [string, string])]} />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label={t("healthLibrary.form.linkTo")} name="linkTo" defaultValue={c?.linkTo} hint={t("healthLibrary.form.linkToHint")} />
        <fieldset className="rounded-lg border border-ivory-200 p-3">
          <legend className="px-1 text-sm font-medium">{t("healthLibrary.form.extraCategories")}</legend>
          <div className="flex flex-wrap gap-3 text-sm">
            {Object.entries(CONDITION_CATEGORIES).map(([k, v]) => <label key={k} className="flex items-center gap-1"><input type="checkbox" name="extraCategories" value={k} defaultChecked={splitCsv(c?.extraCategories ?? "").includes(k)} /> {t.label("labels.conditionCategory", k, v)}</label>)}
          </div>
        </fieldset>
      </div>
      <Area label={t("adminContent.conditions.fSummary")} name="summary" rows={4} defaultValue={c?.summary} />
      <div className="grid gap-4 md:grid-cols-2">
        <Area label={t("adminContent.conditions.fCauses")} name="causes" rows={4} defaultValue={c?.causes} />
        <Area label={t("adminContent.conditions.fSymptoms")} name="symptoms" rows={4} defaultValue={c?.symptoms} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Area label={t("adminContent.conditions.fRiskFactors")} name="riskFactors" rows={3} defaultValue={c?.riskFactors} />
        <Area label={t("adminContent.conditions.fDiagnosis")} name="diagnosis" rows={3} defaultValue={c?.diagnosis} />
      </div>
      <Area label={t("adminContent.conditions.fConventional")} name="conventionalCare" rows={4} defaultValue={c?.conventionalCare} />
      <Area label={t("adminContent.conditions.fSelfCare")} name="selfCare" rows={4} defaultValue={c?.selfCare} />
      <Area label={t("adminContent.conditions.fPrevention")} name="prevention" rows={3} defaultValue={c?.prevention} />
      <Area label={t("healthLibrary.form.premiumGuide")} name="premiumGuide" rows={8} defaultValue={c?.premiumGuide} placeholder={t("healthLibrary.form.premiumGuideHint")} />
      <Area label={t("adminContent.conditions.fNatural")} name="naturalApproaches" rows={3} defaultValue={c?.naturalApproaches} />
      <div className="grid gap-4 md:grid-cols-3">
        <Area label={t("adminContent.conditions.fHomoeopathy")} name="homoeopathyInfo" rows={4} defaultValue={c?.homoeopathyInfo} />
        <Area label={t("adminContent.conditions.fAyurveda")} name="ayurvedaInfo" rows={4} defaultValue={c?.ayurvedaInfo} />
        <Area label={t("adminContent.conditions.fHerbal")} name="herbalInfo" rows={4} defaultValue={c?.herbalInfo} />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Select label={t("adminContent.conditions.fEvidenceLabel")} name="evidenceLabel" options={Object.entries(EVIDENCE_LABELS).map(([k, v]) => [k, t.label("labels.evidence", k, v.title)] as [string, string])} defaultValue={c?.evidenceLabel ?? "TRADITIONAL"} />
        <Area label={t("adminContent.common.evidenceNote")} name="evidenceNote" rows={2} defaultValue={c?.evidenceNote} className="md:col-span-2" />
      </div>
      <Area label={t("adminContent.conditions.fPrecautions")} name="precautions" rows={3} defaultValue={c?.precautions} />
      <div className="grid gap-4 md:grid-cols-2">
        <Area label={t("adminContent.conditions.fSeekHelp")} name="seekHelp" rows={3} defaultValue={c?.seekHelp} />
        <Area label={t("adminContent.conditions.fEmergency")} name="emergencySigns" rows={3} defaultValue={c?.emergencySigns} />
      </div>
      <Area label={t("adminContent.conditions.fFaqs")} name="faqs" rows={5} defaultValue={c?.faqs} placeholder={t("adminContent.conditions.fFaqsHint")} />
      <Area label={t("adminContent.common.sources")} name="sources" rows={3} defaultValue={c?.sources} />
      <fieldset className="rounded-lg border border-ivory-200 p-4">
        <legend className="px-1 text-sm font-medium">{t("adminContent.conditions.fPractitioners")}</legend>
        <div className="flex flex-wrap gap-4 text-sm">
          {Object.entries(SYSTEMS).map(([k, v]) => <label key={k} className="flex items-center gap-2"><input type="checkbox" name="practitionerSystems" value={k} defaultChecked={systems.includes(k)} /> {t.label("labels.system", k, v)}</label>)}
        </div>
      </fieldset>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label={t("adminContent.conditions.fRelated")} name="relatedEntries" defaultValue={c?.relatedEntries} className="md:col-span-3" hint={t("adminContent.conditions.fRelatedHint")} />
        <Field label={t("adminContent.conditions.fSeoTitle")} name="seoTitle" defaultValue={c?.seoTitle} />
        <Field label={t("adminContent.conditions.fSeoDescription")} name="seoDescription" defaultValue={c?.seoDescription} className="md:col-span-2" />
      </div>
    </ActionForm>
  );
}

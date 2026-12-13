import { ActionForm } from "./action-form";
import { Area, Field, Select } from "./ui";
import { saveEntry } from "@/app/actions/library";
import { CONCERNS, EVIDENCE_LABELS, LIBRARY_SYSTEMS, splitList } from "@/lib/library";
import { getT } from "@/i18n/server";

type E = {
  id: string; system: string; title: string; altNames: string; summary: string; traditional: string; evidenceLabel: string; evidenceNote: string;
  safety: string; forms: string; sources: string; concerns: string; countries: string; minAge: number;
  partsUsed: string; preparation: string; contraindications: string; interactions: string;
};

export async function LibraryForm({ e }: { e?: E }) {
  const t = await getT();
  const tagged = splitList(e?.concerns ?? "");
  return (
    <ActionForm action={saveEntry} submit={e ? t("adminContent.common.saveDraft") : t("adminContent.common.createDraft")}>
      {e && <input type="hidden" name="id" value={e.id} />}
      <div className="grid gap-4 md:grid-cols-3">
        <Select label={t("adminContent.library.fLibrary")} name="system" required options={Object.entries(LIBRARY_SYSTEMS).map(([k, v]) => [k, t.label("labels.librarySystem", k, v)] as [string, string])} defaultValue={e?.system} />
        <Field label={t("adminContent.library.fTitle")} name="title" required defaultValue={e?.title} className="md:col-span-2" />
        <Field label={t("adminContent.library.fAltNames")} name="altNames" defaultValue={e?.altNames} className="md:col-span-2" />
        <Field label={t("adminContent.library.fForms")} name="forms" defaultValue={e?.forms} placeholder={t("adminContent.library.fFormsPlaceholder")} />
      </div>
      <Area label={t("adminContent.library.fSummary")} name="summary" rows={4} defaultValue={e?.summary} />
      <Area label={t("adminContent.library.fTraditional")} name="traditional" rows={4} defaultValue={e?.traditional} />
      <div className="grid gap-4 md:grid-cols-3">
        <Select label={t("adminContent.library.fEvidenceLabel")} name="evidenceLabel" required options={Object.entries(EVIDENCE_LABELS).map(([k, v]) => [k, t.label("labels.evidence", k, v.title)] as [string, string])} defaultValue={e?.evidenceLabel ?? "TRADITIONAL"} />
        <Area label={t("adminContent.common.evidenceNote")} name="evidenceNote" rows={2} defaultValue={e?.evidenceNote} className="md:col-span-2" />
      </div>
      <fieldset className="space-y-3 rounded-lg border border-ivory-200 p-4" data-testid="herb-fields">
        <legend className="px-1 text-sm font-medium">{t("adminContent.library.herbFields")}</legend>
        <p className="text-xs text-charcoal-500">{t("adminContent.library.herbFieldsHint")}</p>
        <Field label={t("adminContent.library.fPartsUsed")} name="partsUsed" defaultValue={e?.partsUsed} />
        <Area label={t("adminContent.library.fPreparation")} name="preparation" rows={3} defaultValue={e?.preparation} />
        <Area label={t("adminContent.library.fContraindications")} name="contraindications" rows={3} defaultValue={e?.contraindications} />
        <Area label={t("adminContent.library.fInteractions")} name="interactions" rows={3} defaultValue={e?.interactions} />
      </fieldset>
      <Area label={t("adminContent.library.fSafety")} name="safety" rows={4} defaultValue={e?.safety} />
      <Area label={t("adminContent.common.sources")} name="sources" rows={3} defaultValue={e?.sources} />
      <fieldset className="rounded-lg border border-ivory-200 p-4">
        <legend className="px-1 text-sm font-medium">{t("adminContent.library.fConcerns")}</legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(CONCERNS).map(([k, v]) => (
            <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" name="concerns" value={k} defaultChecked={tagged.includes(k)} /> {t.label("labels.concern", k, v)}</label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label={t("adminContent.library.fCountries")} name="countries" defaultValue={e?.countries ?? "ALL"} hint={t("adminContent.library.fCountriesHint")} />
        <Field label={t("adminContent.library.fMinAge")} name="minAge" type="number" min={0} max={120} defaultValue={e?.minAge ?? 18} />
      </div>
    </ActionForm>
  );
}

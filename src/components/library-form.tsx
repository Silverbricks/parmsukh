import { ActionForm } from "./action-form";
import { Area, Field, Select } from "./ui";
import { saveEntry } from "@/app/actions/library";
import { CONCERNS, EVIDENCE_LABELS, LIBRARY_SYSTEMS, splitList } from "@/lib/library";

type E = {
  id: string; system: string; title: string; altNames: string; summary: string; traditional: string; evidenceLabel: string; evidenceNote: string;
  safety: string; forms: string; sources: string; concerns: string; countries: string; minAge: number;
};

export function LibraryForm({ e }: { e?: E }) {
  const tagged = splitList(e?.concerns ?? "");
  return (
    <ActionForm action={saveEntry} submit={e ? "Save draft" : "Create draft"}>
      {e && <input type="hidden" name="id" value={e.id} />}
      <div className="grid gap-4 md:grid-cols-3">
        <Select label="Library" name="system" required options={Object.entries(LIBRARY_SYSTEMS) as [string, string][]} defaultValue={e?.system} />
        <Field label="Title" name="title" required defaultValue={e?.title} className="md:col-span-2" />
        <Field label="Other names (scientific, Sanskrit, remedy abbreviations)" name="altNames" defaultValue={e?.altNames} className="md:col-span-2" />
        <Field label="Available forms" name="forms" defaultValue={e?.forms} placeholder="Powder, tablet, oil, dilution…" />
      </div>
      <Area label="Summary (plain language – no doses, no cure claims)" name="summary" rows={4} defaultValue={e?.summary} />
      <Area label="Traditional / historical description (kept separate from evidence)" name="traditional" rows={4} defaultValue={e?.traditional} />
      <div className="grid gap-4 md:grid-cols-3">
        <Select label="Evidence label" name="evidenceLabel" required options={Object.entries(EVIDENCE_LABELS).map(([k, v]) => [k, v.title] as [string, string])} defaultValue={e?.evidenceLabel ?? "TRADITIONAL"} />
        <Area label="Evidence note" name="evidenceNote" rows={2} defaultValue={e?.evidenceNote} className="md:col-span-2" />
      </div>
      <Area label="Safety: warnings, contraindications, interactions, quality cautions, who should avoid it" name="safety" rows={4} defaultValue={e?.safety} />
      <Area label="Sources (one per line)" name="sources" rows={3} defaultValue={e?.sources} />
      <fieldset className="rounded-lg border border-ivory-200 p-4">
        <legend className="px-1 text-sm font-medium">Concerns this entry is relevant to (used by health guidance)</legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(CONCERNS).map(([k, v]) => (
            <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" name="concerns" value={k} defaultChecked={tagged.includes(k)} /> {v}</label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Countries where it may be shown" name="countries" defaultValue={e?.countries ?? "ALL"} hint="ALL, or ISO codes such as IN, AU" />
        <Field label="Youngest age to show it to in guidance" name="minAge" type="number" min={0} max={120} defaultValue={e?.minAge ?? 18} />
      </div>
    </ActionForm>
  );
}

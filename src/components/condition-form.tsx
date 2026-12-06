import { ActionForm } from "./action-form";
import { Area, Field, Select } from "./ui";
import { saveCondition } from "@/app/actions/conditions";
import { CONDITION_CATEGORIES, splitCsv } from "@/lib/conditions";
import { EVIDENCE_LABELS } from "@/lib/library";
import { SYSTEMS } from "@/lib/constants";

type C = {
  id: string; name: string; altNames: string; category: string; summary: string; causes: string; symptoms: string; selfCare: string;
  naturalApproaches: string; evidenceLabel: string; evidenceNote: string; precautions: string; seekHelp: string; emergencySigns: string;
  sources: string; practitionerSystems: string; relatedEntries: string; seoTitle: string; seoDescription: string;
};

export function ConditionForm({ c }: { c?: C }) {
  const systems = splitCsv(c?.practitionerSystems ?? "");
  return (
    <ActionForm action={saveCondition} submit={c ? "Save draft" : "Create draft"}>
      {c && <input type="hidden" name="id" value={c.id} />}
      <p className="text-sm text-charcoal-600">General education only. Describe the condition in general terms – never &quot;you have…&quot;. No doses, no cure claims, no product names.</p>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Condition name" name="name" required defaultValue={c?.name} />
        <Select label="Category" name="category" required options={Object.entries(CONDITION_CATEGORIES) as [string, string][]} defaultValue={c?.category} />
        <Field label="Other names people search for" name="altNames" defaultValue={c?.altNames} />
      </div>
      <Area label="Overview (what it is)" name="summary" rows={4} defaultValue={c?.summary} />
      <div className="grid gap-4 md:grid-cols-2">
        <Area label="Common causes" name="causes" rows={4} defaultValue={c?.causes} />
        <Area label="Common signs" name="symptoms" rows={4} defaultValue={c?.symptoms} />
      </div>
      <Area label="Everyday self-care and lifestyle" name="selfCare" rows={4} defaultValue={c?.selfCare} />
      <Area label="Ayurveda, Homoeopathy and herbal approaches – what is known, and the limits of the evidence" name="naturalApproaches" rows={5} defaultValue={c?.naturalApproaches} />
      <div className="grid gap-4 md:grid-cols-3">
        <Select label="Evidence label for these approaches" name="evidenceLabel" options={Object.entries(EVIDENCE_LABELS).map(([k, v]) => [k, v.title] as [string, string])} defaultValue={c?.evidenceLabel ?? "TRADITIONAL"} />
        <Area label="Evidence note" name="evidenceNote" rows={2} defaultValue={c?.evidenceNote} className="md:col-span-2" />
      </div>
      <Area label="Precautions (what to avoid, pregnancy, children, medicines)" name="precautions" rows={3} defaultValue={c?.precautions} />
      <div className="grid gap-4 md:grid-cols-2">
        <Area label="When to see a doctor (required)" name="seekHelp" rows={3} defaultValue={c?.seekHelp} />
        <Area label="Emergency warning signs – call 112 (required)" name="emergencySigns" rows={3} defaultValue={c?.emergencySigns} />
      </div>
      <Area label="Sources (one per line)" name="sources" rows={3} defaultValue={c?.sources} />
      <fieldset className="rounded-lg border border-ivory-200 p-4">
        <legend className="px-1 text-sm font-medium">Practitioners to suggest (verified practitioners offering these appointments)</legend>
        <div className="flex flex-wrap gap-4 text-sm">
          {Object.entries(SYSTEMS).map(([k, v]) => <label key={k} className="flex items-center gap-2"><input type="checkbox" name="practitionerSystems" value={k} defaultChecked={systems.includes(k)} /> {v}</label>)}
        </div>
      </fieldset>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Related library entries (slugs, comma separated)" name="relatedEntries" defaultValue={c?.relatedEntries} className="md:col-span-3" hint="For example: ashwagandha, triphala" />
        <Field label="Search title (max 70)" name="seoTitle" defaultValue={c?.seoTitle} />
        <Field label="Search description (max 160)" name="seoDescription" defaultValue={c?.seoDescription} className="md:col-span-2" />
      </div>
    </ActionForm>
  );
}

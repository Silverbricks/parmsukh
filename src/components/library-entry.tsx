import { EVIDENCE_LABELS, LIBRARY_SYSTEMS, type EvidenceLabel, type LibrarySystem } from "@/lib/library";
import { getT } from "@/i18n/server";

const EVIDENCE_TONE: Record<string, string> = {
  ESTABLISHED: "border-forest-300 bg-forest-50 text-forest-900", LIMITED: "border-blue-200 bg-blue-50 text-blue-900",
  TRADITIONAL: "border-amber-300 bg-amber-50 text-amber-900", INSUFFICIENT: "border-stone-300 bg-stone-100 text-stone-800",
};

export async function EvidenceBadge({ label }: { label: string }) {
  const t = await getT();
  const l = EVIDENCE_LABELS[label as EvidenceLabel];
  return <span className={`badge border ${EVIDENCE_TONE[label] ?? ""}`} title={l ? t.label("labels.evidenceText", label, l.text) : undefined}>{t.label("labels.evidence", label, l?.title ?? label)}</span>;
}

/** A library entry. Entry text is database content and stays in English; the headings and safety wording are translated. */
export async function LibraryEntryView({ e }: { e: { system: string; title: string; altNames: string; summary: string; traditional: string; evidenceLabel: string; evidenceNote: string; safety: string; forms: string; sources: string; partsUsed?: string; preparation?: string; contraindications?: string; interactions?: string } }) {
  const t = await getT();
  const l = EVIDENCE_LABELS[e.evidenceLabel as EvidenceLabel];
  return (
    <article className="space-y-5">
      <div>
        <div className="text-xs uppercase tracking-wide text-charcoal-500">{t.label("labels.librarySystem", e.system, LIBRARY_SYSTEMS[e.system as LibrarySystem])}</div>
        <h2 className="text-3xl font-semibold">{e.title}</h2>
        {e.altNames && <div className="text-sm text-charcoal-500">{e.altNames}</div>}
      </div>
      <div className={`rounded-lg border p-3 text-sm ${EVIDENCE_TONE[e.evidenceLabel] ?? ""}`} data-testid="evidence">
        <b>{t("library.entry.evidence", { label: l ? t.label("labels.evidence", e.evidenceLabel, l.title) : "" })}</b> {l ? t.label("labels.evidenceText", e.evidenceLabel, l.text) : undefined} {e.evidenceNote}
      </div>
      <p className="text-charcoal-800">{e.summary}</p>
      {e.traditional && <section><h3 className="text-lg font-semibold">{t("library.entry.traditional")}</h3><p className="text-sm text-charcoal-700">{e.traditional}</p>
        <p className="mt-1 text-xs text-charcoal-500">{t("library.entry.traditionalNote")}</p></section>}
      {e.partsUsed && <section data-testid="entry-parts"><h3 className="text-lg font-semibold">{t("library.entry.partsUsed")}</h3><p className="text-sm text-charcoal-700">{e.partsUsed}</p></section>}
      {e.forms && <section><h3 className="text-lg font-semibold">{t("library.entry.forms")}</h3><p className="text-sm text-charcoal-700">{e.forms}</p></section>}
      {e.preparation && <section data-testid="entry-preparation"><h3 className="text-lg font-semibold">{t("library.entry.preparation")}</h3><p className="whitespace-pre-line text-sm text-charcoal-700">{e.preparation}</p></section>}
      {(e.contraindications || e.interactions) && (
        <section className="grid gap-3 md:grid-cols-2">
          {e.contraindications && <div className="rounded-lg border border-red-200 bg-red-50 p-3" data-testid="entry-contraindications"><h3 className="font-semibold text-red-900">{t("library.entry.contraindications")}</h3><p className="whitespace-pre-line text-sm text-red-900">{e.contraindications}</p></div>}
          {e.interactions && <div className="rounded-lg border border-amber-300 bg-amber-50 p-3" data-testid="entry-interactions"><h3 className="font-semibold text-amber-900">{t("library.entry.interactions")}</h3><p className="whitespace-pre-line text-sm text-amber-900">{e.interactions}</p></div>}
        </section>
      )}
      <section className="rounded-lg border border-red-200 bg-red-50 p-3"><h3 className="font-semibold text-red-900">{t("library.entry.safety")}</h3><p className="text-sm text-red-900">{e.safety}</p>
        <p className="mt-1 text-xs text-red-900">{t("library.entry.safetyNote")}</p></section>
      {e.sources && <section><h3 className="text-sm font-semibold">{t("library.entry.sources")}</h3><ul className="list-disc pl-5 text-xs text-charcoal-600">{e.sources.split("\n").filter(Boolean).map((x) => <li key={x}>{x}</li>)}</ul></section>}
    </article>
  );
}

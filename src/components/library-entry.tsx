import { EVIDENCE_LABELS, LIBRARY_SYSTEMS, type EvidenceLabel, type LibrarySystem } from "@/lib/library";

const EVIDENCE_TONE: Record<string, string> = {
  ESTABLISHED: "border-forest-300 bg-forest-50 text-forest-900", LIMITED: "border-blue-200 bg-blue-50 text-blue-900",
  TRADITIONAL: "border-amber-300 bg-amber-50 text-amber-900", INSUFFICIENT: "border-stone-300 bg-stone-100 text-stone-800",
};

export function EvidenceBadge({ label }: { label: string }) {
  const l = EVIDENCE_LABELS[label as EvidenceLabel];
  return <span className={`badge border ${EVIDENCE_TONE[label] ?? ""}`} title={l?.text}>{l?.title ?? label}</span>;
}

export function LibraryEntryView({ e }: { e: { system: string; title: string; altNames: string; summary: string; traditional: string; evidenceLabel: string; evidenceNote: string; safety: string; forms: string; sources: string } }) {
  const l = EVIDENCE_LABELS[e.evidenceLabel as EvidenceLabel];
  return (
    <article className="space-y-5">
      <div>
        <div className="text-xs uppercase tracking-wide text-charcoal-500">{LIBRARY_SYSTEMS[e.system as LibrarySystem]}</div>
        <h2 className="text-3xl font-semibold">{e.title}</h2>
        {e.altNames && <div className="text-sm text-charcoal-500">{e.altNames}</div>}
      </div>
      <div className={`rounded-lg border p-3 text-sm ${EVIDENCE_TONE[e.evidenceLabel] ?? ""}`} data-testid="evidence">
        <b>Evidence: {l?.title}.</b> {l?.text} {e.evidenceNote}
      </div>
      <p className="text-charcoal-800">{e.summary}</p>
      {e.traditional && <section><h3 className="text-lg font-semibold">Traditional use</h3><p className="text-sm text-charcoal-700">{e.traditional}</p>
        <p className="mt-1 text-xs text-charcoal-500">Traditional use describes how something has been used historically. It is not evidence that it works.</p></section>}
      {e.forms && <section><h3 className="text-lg font-semibold">Forms</h3><p className="text-sm text-charcoal-700">{e.forms}</p></section>}
      <section className="rounded-lg border border-red-200 bg-red-50 p-3"><h3 className="font-semibold text-red-900">Safety</h3><p className="text-sm text-red-900">{e.safety}</p>
        <p className="mt-1 text-xs text-red-900">Natural does not always mean safe. Check with a practitioner before use if you are pregnant, breastfeeding, buying for a child, or take any medicines. Do not stop prescribed medicines.</p></section>
      {e.sources && <section><h3 className="text-sm font-semibold">Sources</h3><ul className="list-disc pl-5 text-xs text-charcoal-600">{e.sources.split("\n").filter(Boolean).map((x) => <li key={x}>{x}</li>)}</ul></section>}
    </article>
  );
}

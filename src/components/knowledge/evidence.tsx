import type { T } from "@/i18n/format";
import { EVIDENCE_LEVELS, type EvidenceLevel } from "@/lib/knowledge-systems";

const STYLE: Record<EvidenceLevel, string> = {
  strong: "bg-forest-700 text-white",
  moderate: "bg-forest-100 text-forest-900",
  limited: "bg-amber-100 text-amber-950",
  traditional: "bg-gold-100 text-charcoal-900",
  none: "bg-ivory-200 text-charcoal-800",
};

/** Small label saying how strong the evidence is for the claim beside it. Never colour alone: the words carry it. */
export function EvidenceBadge({ t, level }: { t: T; level: EvidenceLevel }) {
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${STYLE[level]}`}>{t(`knowledge.evidence.${level}`)}</span>;
}

/** Key explaining every evidence label, for hub pages. */
export function EvidenceKey({ t }: { t: T }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2" data-testid="evidence-key">
      {EVIDENCE_LEVELS.map((l) => (
        <div key={l} className="rounded-lg border border-ivory-200 bg-white p-3">
          <dt><EvidenceBadge t={t} level={l} /></dt>
          <dd className="mt-1 text-sm text-charcoal-700">{t(`knowledge.evidenceText.${l}`)}</dd>
        </div>
      ))}
    </dl>
  );
}

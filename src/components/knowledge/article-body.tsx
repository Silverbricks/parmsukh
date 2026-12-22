import Link from "next/link";
import { AlertTriangle, BookOpen, FlaskConical, Info, Siren } from "lucide-react";
import type { T } from "@/i18n/format";
import { parseBody, type Block, type BoxKind, type Inline } from "@/lib/knowledge-markup";
import { DilutionDiagram, PreparationDiagram } from "./diagrams";
import { BreathingGuide, DailyChecklist, FindHelp, LabelTool, PotencyTool, type HelpCountry } from "./tools";
import { EvidenceBadge } from "./evidence";

const BOX: Record<BoxKind, { cls: string; icon: typeof Info; role?: string }> = {
  warning: { cls: "border-amber-300 bg-amber-50 text-amber-950", icon: AlertTriangle, role: "note" },
  emergency: { cls: "border-2 border-red-700 bg-red-50 text-red-950", icon: Siren, role: "alert" },
  note: { cls: "border-forest-200 bg-forest-50 text-forest-950", icon: Info, role: "note" },
  traditional: { cls: "border-gold-300 bg-ivory-100 text-charcoal-900", icon: BookOpen, role: "note" },
  science: { cls: "border-blue-200 bg-blue-50 text-blue-950", icon: FlaskConical, role: "note" },
};

export function Inl({ items }: { items: Inline[] }) {
  return <>{items.map((i, n) => i.t === "b" ? <strong key={n}>{i.v}</strong>
    : i.t === "link" ? (i.href.startsWith("/")
      ? <Link key={n} href={i.href} className="text-forest-700 underline underline-offset-2">{i.v}</Link>
      : <a key={n} href={i.href} target="_blank" rel="noopener noreferrer" className="text-forest-700 underline underline-offset-2">{i.v}</a>)
    : <span key={n}>{i.v}</span>)}</>;
}

/** Renders a Knowledge Centre body. Text only ever becomes React text nodes; no HTML is passed through. */
export function ArticleBody({ body, t, countries, blocks }: { body?: string; blocks?: Block[]; t: T; countries: HelpCountry[] }) {
  const list = blocks ?? parseBody(body ?? "");
  return (
    <div className="knowledge-body space-y-4 text-[1.0625rem] leading-relaxed text-charcoal-800">
      {list.map((b, n) => {
        switch (b.t) {
          case "h2": return <h2 key={n} id={b.id} className="scroll-mt-24 pt-4 text-2xl font-semibold text-forest-900">{b.text}</h2>;
          case "h3": return <h3 key={n} id={b.id} className="scroll-mt-24 pt-2 text-xl font-semibold text-forest-800">{b.text}</h3>;
          case "p": return <p key={n}><Inl items={b.inl} /></p>;
          case "ul": return <ul key={n} className="list-disc space-y-1 pl-6">{b.items.map((it, i) => <li key={i}><Inl items={it} /></li>)}</ul>;
          case "ol": return <ol key={n} className="list-decimal space-y-1 pl-6">{b.items.map((it, i) => <li key={i}><Inl items={it} /></li>)}</ol>;
          case "box": {
            const s = BOX[b.kind];
            return (
              <aside key={n} role={s.role} className={`rounded-xl border p-4 ${s.cls}`} data-box={b.kind}>
                <div className="mb-1 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide"><s.icon size={16} aria-hidden="true" />{t(`knowledge.box.${b.kind}`)}</div>
                <p><Inl items={b.inl} /></p>
              </aside>
            );
          }
          case "evidence":
            return (
              <div key={n} className="rounded-lg border-l-4 border-forest-300 bg-white py-1 pl-3" data-evidence={b.level}>
                <EvidenceBadge t={t} level={b.level} />
                <p className="mt-1"><Inl items={b.inl} /></p>
              </div>
            );
          case "timeline":
            return (
              <ol key={n} className="relative ml-2 space-y-4 border-l-2 border-forest-200 pl-6" data-testid="timeline">
                {b.items.map((it, i) => (
                  <li key={i} className="relative">
                    <span className="absolute -left-[1.95rem] top-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-forest-600" aria-hidden="true" />
                    <div className="font-semibold text-gold-600">{it.when}</div>
                    <div><Inl items={it.inl} /></div>
                  </li>
                ))}
              </ol>
            );
          case "widget":
            if (b.name === "diagram:preparation") return <PreparationDiagram key={n} t={t} />;
            if (b.name === "diagram:dilution") return <DilutionDiagram key={n} t={t} />;
            if (b.name === "tool:potency") return <PotencyTool key={n} />;
            if (b.name === "tool:label") return <LabelTool key={n} />;
            if (b.name === "find-help") return <FindHelp key={n} countries={countries} />;
            if (b.name === "tool:breathing") return <BreathingGuide key={n} />;
            if (b.name === "tool:checklist") return <DailyChecklist key={n} />;
            return null;
        }
      })}
    </div>
  );
}

/** Official SRS §16 medical disclaimer, shown on every Knowledge Centre page. */
/** Disclaimer paragraphs per system; the Homoeopathy text is the SRS §16 wording. */
const DISCLAIMER: Record<string, string[]> = {
  LIFESTYLE: ["lifestyle.disclaimer.p1", "lifestyle.disclaimer.p2"],
  MENS_HEALTH: ["mens.disclaimer.p1", "mens.disclaimer.p2", "mens.disclaimer.p3"],
  // Sexual Health SRS §11.2: the SRS wording first, then the Men's Health notes on traditional medicine and privacy.
  SEXUAL_HEALTH: ["mens.sh.disclaimer", "mens.disclaimer.p2", "mens.disclaimer.p3"],
  HOMOEOPATHY: ["knowledge.disclaimer.p1", "knowledge.disclaimer.p2", "knowledge.disclaimer.p3"],
  WELLNESS: ["wellness.disclaimer.p1", "wellness.disclaimer.p2"],
  PHYSIOTHERAPY: ["physio.disclaimer.p1", "physio.disclaimer.p2"],
  AYURVEDA: ["ayurveda.disclaimer.p1", "ayurveda.disclaimer.p2"],
  BLOG: ["blog.disclaimer.p1", "blog.disclaimer.p2"],
};

export function KnowledgeDisclaimer({ t, compact = false, system = "HOMOEOPATHY" }: { t: T; compact?: boolean; system?: string }) {
  const paras = DISCLAIMER[system] ?? DISCLAIMER.HOMOEOPATHY;
  return (
    <aside className={`rounded-xl border border-ivory-200 bg-ivory-50 ${compact ? "p-3 text-xs" : "p-4 text-sm"} text-charcoal-700`} data-testid="medical-disclaimer" aria-label={t("knowledge.disclaimer.title")}>
      <div className="mb-1 font-semibold text-charcoal-900">{t("knowledge.disclaimer.title")}</div>
      {paras.map((k, i) => <p key={k} className={i === 0 ? "" : i === 1 && system === "HOMOEOPATHY" ? "mt-2 font-medium" : "mt-2"}>{t(k)}</p>)}
      <Link href="/medical-disclaimer" className="mt-2 inline-block text-forest-700 underline no-print">{t("knowledge.disclaimer.full")}</Link>
    </aside>
  );
}

import { FlaskConical, Leaf, Droplets, Pill } from "lucide-react";
import type { T } from "@/i18n/format";

/** Four-step preparation diagram. Built from HTML so the labels translate and wrap on small screens. */
export function PreparationDiagram({ t }: { t: T }) {
  const steps = [
    { icon: Leaf, title: t("knowledge.diagram.prep1"), text: t("knowledge.diagram.prep1d") },
    { icon: FlaskConical, title: t("knowledge.diagram.prep2"), text: t("knowledge.diagram.prep2d") },
    { icon: Droplets, title: t("knowledge.diagram.prep3"), text: t("knowledge.diagram.prep3d") },
    { icon: Pill, title: t("knowledge.diagram.prep4"), text: t("knowledge.diagram.prep4d") },
  ];
  return (
    <figure className="my-6 rounded-xl border border-forest-100 bg-forest-50/60 p-4" data-testid="diagram-preparation" role="group" aria-label={t("knowledge.diagram.prepAlt")}>
      <figcaption className="mb-3 font-semibold text-forest-900">{t("knowledge.diagram.prepTitle")}</figcaption>
      <ol className="grid gap-3 sm:grid-cols-4">
        {steps.map((s, i) => (
          <li key={i} className="relative rounded-lg bg-white p-3 text-center shadow-sm">
            <span className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-forest-100 text-forest-800" aria-hidden="true"><s.icon size={20} /></span>
            <div className="text-xs font-semibold text-gold-600">{i + 1}</div>
            <div className="font-semibold text-charcoal-900">{s.title}</div>
            <div className="text-xs text-charcoal-600">{s.text}</div>
          </li>
        ))}
      </ol>
    </figure>
  );
}

/** Dilution scale: each C step is ×100. Bars are on a log scale; the Avogadro line marks ~12C. */
export function DilutionDiagram({ t }: { t: T }) {
  const rows = [
    { p: "1C", e: 2 }, { p: "3C", e: 6 }, { p: "6C", e: 12 }, { p: "12C", e: 24 }, { p: "30C", e: 60 }, { p: "200C", e: 400 },
  ];
  const max = 60;
  return (
    <figure className="my-6 rounded-xl border border-forest-100 bg-white p-4" data-testid="diagram-dilution" role="group" aria-label={t("knowledge.diagram.dilAlt")}>
      <figcaption className="mb-3 font-semibold text-forest-900">{t("knowledge.diagram.dilTitle")}</figcaption>
      <ul className="space-y-2">
        {rows.map((r) => {
          const over = r.e >= 24;
          return (
            <li key={r.p} className="grid grid-cols-[3.5rem_1fr] items-center gap-2 text-sm sm:grid-cols-[3.5rem_1fr_9rem]">
              <span className="font-semibold">{r.p}</span>
              <span className="h-3 overflow-hidden rounded-full bg-ivory-100" aria-hidden="true">
                <span className={`block h-3 rounded-full ${over ? "bg-gold-500" : "bg-forest-600"}`} style={{ width: `${Math.min(100, (Math.min(r.e, max) / max) * 100)}%` }} />
              </span>
              <span className="col-span-2 text-xs text-charcoal-600 sm:col-span-1" dir="ltr">1 : 10<sup>{r.e}</sup></span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-charcoal-700">{t("knowledge.diagram.dilNote")}</p>
    </figure>
  );
}

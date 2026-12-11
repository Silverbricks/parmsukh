"use client";
import Link from "next/link";
import { useState } from "react";
import { useT } from "@/i18n/client";
import type { Hotspot } from "@/lib/anatomy-rules";

type Diagram = {
  id: string; title: string; altText: string; description: string; width: number; height: number; hotspots: Hotspot[];
  attribution: string; sourceUrl: string; licence: string; licenceUrl: string; adapted: boolean;
};

/**
 * Anatomy SRS §5: a reviewed diagram with labelled hotspots. Hotspots are real buttons (keyboard and screen readers
 * reach them); zoom enlarges the picture inside a scrollable frame (drag or scroll to pan). The same labels are
 * listed as text, and the full description is available for anyone who cannot see the picture.
 */
export function AnatomyDiagram({ d, src }: { d: Diagram; src: string }) {
  const t = useT();
  const [zoom, setZoom] = useState(1);
  const [active, setActive] = useState<string | null>(null);
  const [labels, setLabels] = useState(true);
  const current = d.hotspots.find((h) => h.id === active) ?? null;
  const step = (z: number) => setZoom((v) => Math.min(3, Math.max(1, Math.round((v + z) * 4) / 4)));
  return (
    <figure className="card min-w-0 space-y-3" data-testid="anatomy-diagram" aria-labelledby={`dg-${d.id}`} onKeyDown={(e) => { if (e.key === "Escape") setActive(null); }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={`dg-${d.id}`} className="text-lg font-semibold">{d.title}</h2>
        <div className="flex flex-wrap gap-2 text-sm" role="group" aria-label={t("anatomy.viewer.controls")}>
          <button type="button" className="btn-outline px-3 py-1" onClick={() => step(-0.5)} disabled={zoom <= 1} aria-label={t("anatomy.viewer.zoomOut")}>−</button>
          <span className="self-center tabular-nums" aria-live="polite" data-testid="zoom-level">{Math.round(zoom * 100)}%</span>
          <button type="button" className="btn-outline px-3 py-1" onClick={() => step(0.5)} disabled={zoom >= 3} aria-label={t("anatomy.viewer.zoomIn")}>+</button>
          <button type="button" className="btn-outline px-3 py-1" onClick={() => { setZoom(1); setActive(null); }}>{t("anatomy.viewer.reset")}</button>
          {d.hotspots.length > 0 && (
            <label className="flex items-center gap-1"><input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} /> {t("anatomy.viewer.labels")}</label>
          )}
        </div>
      </div>
      <div className="max-h-[75vh] overflow-auto rounded-lg border border-ivory-200 bg-white" data-testid="diagram-frame">
        <div className="relative origin-top-left" style={{ width: `${zoom * 100}%` }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- served from our own route with fixed headers */}
          <img src={src} alt={d.altText} width={d.width || undefined} height={d.height || undefined} className="block h-auto w-full select-none" draggable={false} />
          {d.hotspots.map((h) => (
            <button key={h.id} type="button" data-testid="hotspot"
              className={`absolute rounded-md border-2 text-left text-[11px] font-semibold leading-tight transition focus:outline-none focus-visible:ring-4 focus-visible:ring-forest-400 ${h.id === active ? "border-forest-700 bg-forest-500/25" : "border-transparent hover:border-forest-500 hover:bg-forest-500/10"}`}
              style={{ left: `${h.x}%`, top: `${h.y}%`, width: `${h.w}%`, height: `${h.h}%` }}
              aria-pressed={h.id === active} aria-label={h.label}
              onClick={() => setActive(h.id === active ? null : h.id)}>
              {labels && <span className="absolute -top-5 left-0 whitespace-nowrap rounded bg-charcoal-900/85 px-1.5 py-0.5 text-white">{h.label}</span>}
            </button>
          ))}
        </div>
      </div>
      <p className="min-h-6 text-sm" aria-live="polite" data-testid="hotspot-info">
        {current ? (
          <>
            <b>{current.label}</b>
            {current.part && <> · <Link className="text-forest-800 underline" href={`/anatomy/organs/${current.part}`}>{t("anatomy.viewer.more")}</Link></>}
          </>
        ) : d.hotspots.length > 0 ? <span className="text-charcoal-500">{t("anatomy.viewer.hint")}</span> : null}
      </p>
      {d.hotspots.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer font-medium">{t("anatomy.viewer.labelList", { count: d.hotspots.length })}</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-5" data-testid="hotspot-list">
            {d.hotspots.map((h) => (
              <li key={h.id}>{h.part ? <Link className="text-forest-800 underline" href={`/anatomy/organs/${h.part}`}>{h.label}</Link> : h.label}</li>
            ))}
          </ol>
        </details>
      )}
      <details className="text-sm">
        <summary className="cursor-pointer font-medium">{t("anatomy.viewer.describe")}</summary>
        <p className="mt-2 whitespace-pre-line text-charcoal-800" data-testid="diagram-description">{d.description}</p>
      </details>
      <figcaption className="text-xs text-charcoal-600 [overflow-wrap:anywhere]" data-testid="diagram-credit">
        {d.attribution}{" "}
        {d.sourceUrl && <a className="underline" href={d.sourceUrl} target="_blank" rel="noopener noreferrer">{t("anatomy.viewer.source")}</a>}
        {d.licenceUrl && <> · <a className="underline" href={d.licenceUrl} target="_blank" rel="license noopener noreferrer">{d.licence}</a></>}
        {d.adapted && <> · {t("anatomy.viewer.adapted")}</>}
      </figcaption>
    </figure>
  );
}

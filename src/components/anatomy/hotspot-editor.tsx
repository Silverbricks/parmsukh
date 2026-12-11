"use client";
import { useRef, useState } from "react";
import { useT } from "@/i18n/client";
import { ActionForm } from "@/components/action-form";
import { saveHotspots } from "@/app/actions/anatomy";
import type { Hotspot } from "@/lib/anatomy-rules";

const round = (n: number) => Math.round(Math.min(100, Math.max(0, n)) * 10) / 10;

/**
 * Admin hotspot editor (Anatomy SRS §6): drag on the picture to draw a labelled area; edit labels and the organ page
 * each one links to; save. Positions are stored as percentages so they fit any screen size.
 */
export function HotspotEditor({ diagramId, src, initial, editable }: { diagramId: string; src: string; initial: Hotspot[]; editable: boolean }) {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const [spots, setSpots] = useState<Hotspot[]>(initial);
  const [draft, setDraft] = useState<{ x0: number; y0: number; x: number; y: number } | null>(null);
  const pos = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return { x: round(((e.clientX - r.left) / r.width) * 100), y: round(((e.clientY - r.top) / r.height) * 100) };
  };
  const finish = () => {
    if (!draft) return;
    const x = Math.min(draft.x0, draft.x), y = Math.min(draft.y0, draft.y), w = round(Math.abs(draft.x - draft.x0)), h = round(Math.abs(draft.y - draft.y0));
    setDraft(null);
    if (w < 1 || h < 1) return;
    const id = `h${Date.now().toString(36)}`;
    setSpots((s) => [...s, { id, label: t("anatomy.admin.newLabel", { n: s.length + 1 }), x, y, w, h }]);
  };
  const update = (id: string, patch: Partial<Hotspot>) => setSpots((s) => s.map((h) => (h.id === id ? { ...h, ...patch } : h)));
  const rect = draft && { left: Math.min(draft.x0, draft.x), top: Math.min(draft.y0, draft.y), width: Math.abs(draft.x - draft.x0), height: Math.abs(draft.y - draft.y0) };
  return (
    <div className="space-y-3" data-testid="hotspot-editor">
      {editable && <p className="text-xs text-charcoal-600">{t("anatomy.admin.drawHint")}</p>}
      <div ref={box} className={`relative select-none overflow-hidden rounded-lg border ${editable ? "cursor-crosshair" : ""}`} style={{ touchAction: "none" }}
        onPointerDown={(e) => { if (!editable) return; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); const p = pos(e); setDraft({ x0: p.x, y0: p.y, ...p }); }}
        onPointerMove={(e) => { if (draft) setDraft({ ...draft, ...pos(e) }); }}
        onPointerUp={finish}>
        {/* eslint-disable-next-line @next/next/no-img-element -- staff preview of a stored upload */}
        <img src={src} alt="" className="block h-auto w-full" draggable={false} />
        {spots.map((h, i) => (
          <div key={h.id} className="absolute border-2 border-forest-600 bg-forest-500/15" style={{ left: `${h.x}%`, top: `${h.y}%`, width: `${h.w}%`, height: `${h.h}%` }}>
            <span className="absolute -top-5 left-0 rounded bg-charcoal-900/85 px-1 text-[11px] text-white">{i + 1}. {h.label}</span>
          </div>
        ))}
        {rect && <div className="absolute border-2 border-dashed border-gold-500" style={{ left: `${rect.left}%`, top: `${rect.top}%`, width: `${rect.width}%`, height: `${rect.height}%` }} />}
      </div>
      <ol className="space-y-2 text-sm">
        {spots.map((h, i) => (
          <li key={h.id} className="flex flex-wrap items-center gap-2">
            <span className="w-6 text-right">{i + 1}.</span>
            <input className="input w-56" value={h.label} maxLength={80} disabled={!editable} aria-label={t("anatomy.admin.hotspotLabel")} onChange={(e) => update(h.id, { label: e.target.value })} />
            <input className="input w-48" value={h.part ?? ""} placeholder={t("anatomy.admin.hotspotPart")} disabled={!editable} aria-label={t("anatomy.admin.hotspotPart")} onChange={(e) => update(h.id, { part: e.target.value.trim().toLowerCase() || undefined })} />
            {editable && <button type="button" className="text-red-700 underline" onClick={() => setSpots((s) => s.filter((x) => x.id !== h.id))}>{t("anatomy.admin.remove")}</button>}
          </li>
        ))}
      </ol>
      {editable && (
        <ActionForm action={saveHotspots} submit={t("anatomy.admin.saveHotspots")}>
          <input type="hidden" name="id" value={diagramId} />
          <input type="hidden" name="hotspots" value={JSON.stringify(spots)} />
        </ActionForm>
      )}
    </div>
  );
}

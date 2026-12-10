"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useT } from "@/i18n/client";
import { BODY_PARTS } from "@/lib/knowledge-systems";

export type BodyItem = { title: string; href: string; kind: "condition" | "exercise" | "other" };
type View = "front" | "back";

/** Where each region's button sits on the figure (percent of width/height). */
const SPOTS: Record<View, Record<string, [number, number]>> = {
  front: { "head-neck": [50, 13], shoulder: [31, 22], chest: [50, 27], "arm-elbow": [23, 37], "wrist-hand": [17, 50], abdomen: [50, 40], hip: [40, 51], knee: [41, 71], "ankle-foot": [40, 93] },
  back: { "head-neck": [50, 13], shoulder: [31, 22], "upper-back": [50, 28], "lower-back": [50, 42], glutes: [50, 52], hamstrings: [41, 62], knee: [41, 72], calf: [41, 83] },
};

/**
 * Interactive body explorer (Physiotherapy SRS §6): choose front or back, pick a region, see the related condition
 * and exercise pages. Every region is a real button, and a searchable list of regions sits beside the figure.
 */
export function BodyExplorer({ items, initial }: { items: Record<string, BodyItem[]>; initial?: string }) {
  const t = useT();
  const [view, setView] = useState<View>(initial && !(BODY_PARTS.front as readonly string[]).includes(initial) ? "back" : "front");
  const [part, setPart] = useState<string | null>(initial ?? null);
  const [q, setQ] = useState("");
  const name = (k: string) => t(`physio.part.${k}`);
  const parts = BODY_PARTS[view] as readonly string[];
  const list = useMemo(() => {
    const all = [...new Set([...BODY_PARTS.front, ...BODY_PARTS.back])];
    const s = q.trim().toLocaleLowerCase();
    if (!s) return all;
    return all.filter((k) => name(k).toLocaleLowerCase().includes(s) || (items[k] ?? []).some((i) => i.title.toLocaleLowerCase().includes(s)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, items]);
  const chosen = part ? items[part] ?? [] : [];
  const group = (kind: BodyItem["kind"]) => chosen.filter((i) => i.kind === kind);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,20rem)_1fr]" data-testid="body-explorer">
      <div>
        <div className="flex gap-2" role="group" aria-label={t("physio.explorer.view")}>
          {(["front", "back"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}
              className={`rounded-full px-4 py-1.5 text-sm ${view === v ? "bg-forest-700 text-white" : "bg-ivory-200 hover:bg-forest-50"}`}>{t(`physio.explorer.${v}`)}</button>
          ))}
        </div>
        <div className="relative mx-auto mt-4 aspect-[200/440] w-full max-w-[16rem]">
          <svg viewBox="0 0 200 440" className="absolute inset-0 h-full w-full text-forest-100" aria-hidden="true">
            <g fill="currentColor" stroke="#7fb393" strokeWidth="2">
              <circle cx="100" cy="42" r="26" />
              <rect x="90" y="66" width="20" height="14" rx="4" />
              <path d="M62 82 Q100 72 138 82 L146 200 Q100 214 54 200 Z" />
              <path d="M62 84 L36 150 L26 222 L40 226 L52 156 L70 110 Z" />
              <path d="M138 84 L164 150 L174 222 L160 226 L148 156 L130 110 Z" />
              <path d="M56 202 Q100 218 144 202 L138 300 L124 420 L104 420 L100 260 L96 420 L76 420 L62 300 Z" />
            </g>
            {view === "back" && <path d="M100 86 L100 206" stroke="#4f8d66" strokeWidth="2" strokeDasharray="4 4" />}
          </svg>
          {parts.map((k) => {
            const [x, y] = SPOTS[view][k];
            const on = part === k;
            return (
              <button key={k} type="button" onClick={() => setPart(k)} aria-pressed={on} aria-label={name(k)} title={name(k)} data-part={k}
                style={{ left: `${x}%`, top: `${y}%` }}
                className={`absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow focus:outline-none focus-visible:ring-4 focus-visible:ring-gold-300 ${on ? "bg-gold-500" : "bg-forest-600 hover:bg-forest-500"}`} />
            );
          })}
        </div>
      </div>

      <div className="min-w-0">
        <label htmlFor="bp-q" className="label">{t("physio.explorer.searchLabel")}</label>
        <input id="bp-q" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("physio.explorer.searchPlaceholder")} />
        <ul className="mt-3 flex flex-wrap gap-2" aria-label={t("physio.explorer.textAlt")} data-testid="body-part-list">
          {list.map((k) => (
            <li key={k}><button type="button" onClick={() => { setPart(k); if (!(BODY_PARTS[view] as readonly string[]).includes(k)) setView(view === "front" ? "back" : "front"); }} aria-pressed={part === k}
              className={`rounded-full border px-3 py-1 text-sm ${part === k ? "border-forest-700 bg-forest-700 text-white" : "border-ivory-200 bg-white hover:border-forest-300"}`}>{name(k)}</button></li>
          ))}
        </ul>

        <section className="mt-5 rounded-xl border border-ivory-200 bg-white p-4" aria-live="polite" data-testid="body-part-results">
          {!part ? <p className="text-charcoal-700">{t("physio.explorer.choose")}</p> : (
            <>
              <h2 className="text-xl font-semibold text-forest-900">{name(part)}</h2>
              {chosen.length === 0 ? <p className="mt-2 text-sm italic text-charcoal-600">{t("physio.explorer.noneYet")}</p> : (
                (["condition", "exercise", "other"] as const).map((kind) => group(kind).length > 0 && (
                  <div key={kind} className="mt-3">
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-gold-600">{t(`physio.explorer.kind.${kind}`)}</h3>
                    <ul className="mt-1 space-y-1">{group(kind).map((i) => <li key={i.href}><Link href={i.href} className="text-forest-700 underline-offset-2 hover:underline">{i.title}</Link></li>)}</ul>
                  </div>
                ))
              )}
              <Link href="/practitioners?type=PHYSIOTHERAPY" className="btn-primary mt-4">{t("systems.physio.find")}</Link>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

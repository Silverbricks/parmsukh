"use client";
// Lifestyle Guidance tools (Lifestyle SRS §7.2, §17). Everything is calculated and kept in this browser only
// (localStorage): nothing is sent to PARMSUKH, so no health records are created. No tool diagnoses or sets targets.
import { useEffect, useState } from "react";
import { useT } from "@/i18n/client";
import { adultBmi, bmiBand } from "@/lib/lifestyle";

/** BMI for adults, with its limits stated. Never a diagnosis and never a target weight. */
export function BmiCalculator() {
  const t = useT();
  const [h, setH] = useState(""), [w, setW] = useState(""), [age, setAge] = useState("");
  const r = adultBmi(Number(h), Number(w), Number(age));
  return (
    <section className="card space-y-4" data-testid="bmi-tool" aria-labelledby="bmi-title">
      <h2 id="bmi-title" className="text-2xl font-semibold">{t("lifestyle.tools.bmi.title")}</h2>
      <p className="text-sm text-charcoal-700">{t("lifestyle.tools.bmi.intro")}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block text-sm"><span className="label">{t("lifestyle.tools.bmi.age")}</span><input className="input mt-1 w-full" inputMode="numeric" name="age" value={age} onChange={(e) => setAge(e.target.value)} /></label>
        <label className="block text-sm"><span className="label">{t("lifestyle.tools.bmi.height")}</span><input className="input mt-1 w-full" inputMode="decimal" name="height" value={h} onChange={(e) => setH(e.target.value)} /></label>
        <label className="block text-sm"><span className="label">{t("lifestyle.tools.bmi.weight")}</span><input className="input mt-1 w-full" inputMode="decimal" name="weight" value={w} onChange={(e) => setW(e.target.value)} /></label>
      </div>
      <div aria-live="polite" data-testid="bmi-result">
        {r.kind === "child" && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">{t("lifestyle.tools.bmi.child")}</p>}
        {r.kind === "invalid" && (h || w) && <p className="text-sm text-charcoal-600">{t("lifestyle.tools.bmi.enter")}</p>}
        {r.kind === "ok" && (
          <div className="rounded-lg bg-forest-50 p-4">
            <p className="text-lg"><b data-testid="bmi-value">{r.bmi.toFixed(1)}</b> · {t(`lifestyle.tools.bmi.band.${bmiBand(r.bmi)}`)}</p>
            <p className="mt-1 text-sm text-charcoal-700">{t("lifestyle.tools.bmi.who")}</p>
          </div>
        )}
      </div>
      <div className="text-sm text-charcoal-700">
        <h3 className="font-semibold">{t("lifestyle.tools.bmi.limitsTitle")}</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5">{[1, 2, 3, 4, 5].map((i) => <li key={i}>{t(`lifestyle.tools.bmi.limit${i}`)}</li>)}</ul>
      </div>
    </section>
  );
}

type Field = { key: string; type: "number" | "time" | "text" | "rating" };
const TRACKERS: Record<string, Field[]> = {
  water: [{ key: "glasses", type: "number" }],
  walking: [{ key: "minutes", type: "number" }, { key: "steps", type: "number" }],
  sleep: [{ key: "bedtime", type: "time" }, { key: "wake", type: "time" }, { key: "quality", type: "rating" }, { key: "note", type: "text" }],
  food: [{ key: "breakfast", type: "text" }, { key: "lunch", type: "text" }, { key: "dinner", type: "text" }, { key: "snacks", type: "text" }],
  activity: [{ key: "type", type: "text" }, { key: "minutes", type: "number" }],
};
export type TrackerKind = keyof typeof TRACKERS;
const KEEP_DAYS = 31;
const today = () => new Date().toLocaleDateString("en-CA");

/** A simple daily record (water, walking, sleep diary, food diary, activity) kept only on this device. */
export function DailyLog({ kind }: { kind: TrackerKind }) {
  const t = useT();
  const storeKey = `parmsukh.lifestyle.${kind}.v1`;
  const fields = TRACKERS[kind];
  const [data, setData] = useState<Record<string, Record<string, string>>>({});
  const [day, setDay] = useState(today());
  useEffect(() => { try { const raw = localStorage.getItem(storeKey); if (raw) setData(JSON.parse(raw)); } catch { /* storage unavailable */ } }, [storeKey]);
  const save = (next: Record<string, Record<string, string>>) => {
    const keep = Object.keys(next).sort().slice(-KEEP_DAYS);
    const trimmed = Object.fromEntries(keep.map((k) => [k, next[k]]));
    setData(trimmed);
    try { localStorage.setItem(storeKey, JSON.stringify(trimmed)); } catch { /* storage unavailable */ }
  };
  const set = (k: string, v: string) => save({ ...data, [day]: { ...(data[day] ?? {}), [k]: v.slice(0, 200) } });
  const recent = Object.keys(data).sort().reverse().slice(0, 7);
  return (
    <section className="card space-y-3" data-testid={`tracker-${kind}`} aria-labelledby={`tr-${kind}`}>
      <h2 id={`tr-${kind}`} className="text-2xl font-semibold">{t(`lifestyle.tools.${kind}.title`)}</h2>
      <p className="text-sm text-charcoal-700">{t(`lifestyle.tools.${kind}.intro`)}</p>
      <label className="block text-sm"><span className="label">{t("lifestyle.tools.day")}</span><input className="input mt-1" type="date" value={day} max={today()} onChange={(e) => setDay(e.target.value || today())} /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map((f) => (
          <label key={f.key} className="block text-sm"><span className="label">{t(`lifestyle.tools.${kind}.${f.key}`)}</span>
            {f.type === "rating"
              ? <select className="input mt-1 w-full" name={f.key} value={data[day]?.[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)}><option value="">—</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{t(`lifestyle.tools.rating.${n}`)}</option>)}</select>
              : <input className="input mt-1 w-full" name={f.key} type={f.type === "time" ? "time" : "text"} inputMode={f.type === "number" ? "numeric" : undefined} value={data[day]?.[f.key] ?? ""} onChange={(e) => set(f.key, f.type === "number" ? e.target.value.replace(/[^0-9]/g, "") : e.target.value)} />}
          </label>
        ))}
      </div>
      {recent.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm" data-testid={`tracker-${kind}-history`}>
            <caption className="sr-only">{t("lifestyle.tools.history")}</caption>
            <thead><tr><th className="py-1 pr-3">{t("lifestyle.tools.day")}</th>{fields.map((f) => <th key={f.key} className="py-1 pr-3">{t(`lifestyle.tools.${kind}.${f.key}`)}</th>)}</tr></thead>
            <tbody>{recent.map((d) => <tr key={d} className="border-t border-ivory-200"><td className="py-1 pr-3">{d}</td>{fields.map((f) => <td key={f.key} className="py-1 pr-3">{f.type === "rating" && data[d]?.[f.key] ? t(`lifestyle.tools.rating.${data[d][f.key]}`) : data[d]?.[f.key] ?? ""}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal-500">
        <span>{t("lifestyle.tools.private")}</span>
        {recent.length > 0 && <button type="button" className="btn-ghost btn-sm" onClick={() => save({})}>{t("lifestyle.tools.clear")}</button>}
      </div>
    </section>
  );
}

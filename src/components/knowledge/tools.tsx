"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LifeBuoy, Phone } from "lucide-react";
import { useT } from "@/i18n/client";
import { expiryState, ingredientFlags, likelyNoMoleculesLeft, nominalDilutionExponent, parsePotency, registrationKind } from "@/lib/knowledge";

/** Explains a potency such as 30C. Describes how the medicine was made; never a dose. */
export function PotencyTool() {
  const t = useT();
  const [raw, setRaw] = useState("");
  const [shown, setShown] = useState<string | null>(null);
  const p = shown !== null ? parsePotency(shown) : null;
  let text: string[] = [];
  if (shown !== null && !p) text = [t("knowledge.potency.invalid")];
  else if (p?.scale === "MT") text = [t("knowledge.potency.mt")];
  else if (p) {
    const vars = { potency: shown!.trim().toUpperCase(), steps: p.steps.toLocaleString("en-IN"), exp: String(nominalDilutionExponent(p)) };
    text = [
      t(p.scale === "X" ? "knowledge.potency.decimal" : p.scale === "C" ? "knowledge.potency.centesimal" : "knowledge.potency.lm", vars),
      t(likelyNoMoleculesLeft(p) ? "knowledge.potency.molecules" : "knowledge.potency.someLeft"),
    ];
  }
  return (
    <section className="my-6 rounded-xl border border-gold-300 bg-ivory-50 p-4" data-testid="potency-tool" aria-labelledby="potency-tool-title">
      <h3 id="potency-tool-title" className="font-semibold text-forest-900">{t("knowledge.potency.title")}</h3>
      <p className="mt-1 text-sm text-charcoal-700">{t("knowledge.potency.intro")}</p>
      <form className="mt-3 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); setShown(raw); }}>
        <label className="text-sm">
          <span className="block font-medium">{t("knowledge.potency.label")}</span>
          <input className="input mt-1 w-40" value={raw} onChange={(e) => setRaw(e.target.value)} maxLength={20} placeholder="30C" name="potency" />
        </label>
        <button className="btn-primary" type="submit">{t("knowledge.potency.explain")}</button>
      </form>
      {text.length > 0 && (
        <div className="mt-3 space-y-2 rounded-lg bg-white p-3 text-sm text-charcoal-800" role="status" data-testid="potency-result">
          {text.map((x) => <p key={x}>{x}</p>)}
          <p className="text-xs text-charcoal-600">{t("knowledge.potency.notDose")}</p>
        </div>
      )}
    </section>
  );
}

const LABEL_FIELDS = ["productName", "manufacturer", "active", "potency", "other", "directions", "warnings", "expiry", "storage", "registration"] as const;
type LabelField = (typeof LABEL_FIELDS)[number];

/**
 * "Understand Your Medicine Label". Everything stays in the browser: nothing typed here is saved or sent.
 * Explains each field; never suggests a dose or whether a medicine suits someone.
 */
export function LabelTool() {
  const t = useT();
  const empty = Object.fromEntries(LABEL_FIELDS.map((f) => [f, ""])) as Record<LabelField, string>;
  const [v, setV] = useState(empty);
  const [shown, setShown] = useState<Record<LabelField, string> | null>(null);
  const out: { field: LabelField; value: string; notes: { text: string; tone?: "bad" | "warn" | "good" }[] }[] = [];
  if (shown) {
    for (const f of LABEL_FIELDS) {
      const value = shown[f].trim();
      if (!value) continue;
      const notes: { text: string; tone?: "bad" | "warn" | "good" }[] = [];
      if (f === "potency") {
        const p = parsePotency(value);
        if (!p) notes.push({ text: t("knowledge.potency.invalid") });
        else if (p.scale === "MT") notes.push({ text: t("knowledge.potency.mt") });
        else {
          const vars = { potency: value.toUpperCase(), steps: p.steps.toLocaleString("en-IN"), exp: String(nominalDilutionExponent(p)) };
          notes.push({ text: t(p.scale === "X" ? "knowledge.potency.decimal" : p.scale === "C" ? "knowledge.potency.centesimal" : "knowledge.potency.lm", vars) });
          notes.push({ text: t(likelyNoMoleculesLeft(p) ? "knowledge.potency.molecules" : "knowledge.potency.someLeft") });
        }
        notes.push({ text: t("knowledge.potency.notDose") });
      } else if (f === "expiry") {
        notes.push({ text: t("knowledge.label.x.expiry") });
        const s = expiryState(value);
        notes.push(s === "expired" ? { text: t("knowledge.label.x.expired"), tone: "bad" }
          : s === "soon" ? { text: t("knowledge.label.x.expiresSoon"), tone: "warn" }
          : s === "ok" ? { text: t("knowledge.label.x.inDate"), tone: "good" }
          : { text: t("knowledge.label.x.expiryUnreadable") });
      } else if (f === "registration") {
        const k = registrationKind(value);
        notes.push({ text: t(k === "aust" ? "knowledge.label.x.regAust" : k === "india" ? "knowledge.label.x.regIndia" : "knowledge.label.x.regOther") });
      } else {
        notes.push({ text: t(`knowledge.label.x.${f}`) });
        if (f === "other" || f === "active") for (const flag of ingredientFlags(value)) notes.push({ text: t(`knowledge.label.x.${flag}`), tone: "warn" });
      }
      out.push({ field: f, value, notes });
    }
  }
  const tone = { bad: "border-red-300 bg-red-50 text-red-900", warn: "border-amber-300 bg-amber-50 text-amber-900", good: "border-forest-200 bg-forest-50 text-forest-900" };
  return (
    <section className="my-6 rounded-xl border border-forest-200 bg-white p-4" data-testid="label-tool" aria-labelledby="label-tool-title">
      <h3 id="label-tool-title" className="text-lg font-semibold text-forest-900">{t("knowledge.label.title")}</h3>
      <p className="mt-1 text-sm text-charcoal-700">{t("knowledge.label.intro")}</p>
      <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-900">{t("knowledge.label.noDose")}</p>
      <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); setShown({ ...v }); }}>
        {LABEL_FIELDS.map((f) => (
          <label key={f} className={`text-sm ${f === "directions" || f === "warnings" || f === "other" ? "sm:col-span-2" : ""}`}>
            <span className="block font-medium">{t(`knowledge.label.f.${f}`)}</span>
            {f === "directions" || f === "warnings"
              ? <textarea className="input mt-1 w-full" rows={2} maxLength={500} name={f} value={v[f]} placeholder={t(`knowledge.label.hint.${f}`)} onChange={(e) => setV({ ...v, [f]: e.target.value })} />
              : <input className="input mt-1 w-full" maxLength={200} name={f} value={v[f]} placeholder={t(`knowledge.label.hint.${f}`)} onChange={(e) => setV({ ...v, [f]: e.target.value })} />}
          </label>
        ))}
        <div className="flex gap-2 sm:col-span-2">
          <button className="btn-primary" type="submit">{t("knowledge.label.explain")}</button>
          <button className="btn-outline" type="button" onClick={() => { setV(empty); setShown(null); }}>{t("knowledge.label.reset")}</button>
        </div>
      </form>
      {shown && (
        <div className="mt-5" role="status" data-testid="label-result">
          <h4 className="font-semibold">{t("knowledge.label.resultTitle")}</h4>
          {out.length === 0 ? <p className="mt-2 text-sm text-charcoal-600">{t("knowledge.label.empty")}</p> : (
            <dl className="mt-2 space-y-3">
              {out.map((o) => (
                <div key={o.field} className="rounded-lg border border-ivory-200 p-3" data-field={o.field}>
                  <dt className="text-sm"><b>{t(`knowledge.label.f.${o.field}`)}:</b> <span className="break-words text-charcoal-700">{o.value}</span></dt>
                  {o.notes.map((n, i) => <dd key={i} className={`mt-1 text-sm ${n.tone ? `rounded border px-2 py-1 ${tone[n.tone]}` : "text-charcoal-700"}`}>{n.text}</dd>)}
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
    </section>
  );
}

export type HelpCountry = { code: string; name: string; emergency: string; crisis?: string; enabled?: boolean };
const HELP_LINKS: Record<string, { key: string; href: string }[]> = {
  IN: [{ key: "knowledge.help.book", href: "/appointments/book" }],
  AU: [{ key: "knowledge.help.healthdirect", href: "https://www.healthdirect.gov.au/" }],
  GB: [{ key: "knowledge.help.nhs", href: "https://111.nhs.uk/" }],
};

/** "Find Medical Help": emergency number and services for the chosen country (country packs, India by default). */
export function FindHelp({ countries, defaultCountry = "IN" }: { countries: HelpCountry[]; defaultCountry?: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState(defaultCountry);
  const c = countries.find((x) => x.code === code) ?? countries[0];
  const emergency = c?.emergency || t("emergency.localNumber"); // only verified numbers
  const services = t.maybe(`knowledge.help.${c?.code}`);
  return (
    <section className="my-6 rounded-xl border-2 border-red-700 bg-red-50 p-4 text-red-950" data-testid="find-help" aria-labelledby="find-help-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="find-help-title" className="flex items-center gap-2 text-lg font-semibold"><LifeBuoy size={20} aria-hidden="true" />{t("knowledge.help.title")}</h3>
        <a href={`tel:${emergency}`} className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 font-semibold text-white hover:bg-red-800"><Phone size={16} aria-hidden="true" />{emergency}</a>
      </div>
      <p className="mt-2 font-semibold">{t("knowledge.help.emergency", { number: emergency })}</p>
      {c?.crisis && <p className="mt-1" data-testid="crisis-line">{t("knowledge.help.crisis", { line: c.crisis })}</p>}
      <button type="button" className="btn mt-3 bg-red-700 text-white hover:bg-red-800" aria-expanded={open} aria-controls="find-help-panel" onClick={() => setOpen(!open)}>{t("knowledge.help.button")}</button>
      {open && (
        <div id="find-help-panel" className="mt-3 space-y-2 rounded-lg bg-white p-3 text-sm text-charcoal-800">
          <label className="block">
            <span className="font-medium">{t("knowledge.help.country")}</span>
            <select className="input mt-1 w-full sm:w-64" value={code} onChange={(e) => setCode(e.target.value)} name="country">
              {countries.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}
            </select>
          </label>
          <ul className="list-disc space-y-1 pl-5">
            <li><b>{t("knowledge.help.emergency", { number: emergency })}</b></li>
            <li>{t("knowledge.help.urgent")}</li>
            <li>{t("knowledge.help.routine")}</li>
            <li>{t("knowledge.help.complementary")}</li>
          </ul>
          {services && <p><b>{t("knowledge.help.services")}:</b> {services}</p>}
          <div className="flex flex-wrap gap-2">
            {(HELP_LINKS[c?.code ?? ""] ?? []).map((l) => l.href.startsWith("/")
              ? <Link key={l.href} href={l.href} className="btn-outline">{t(l.key)}</Link>
              : <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="btn-outline">{t(l.key)}</a>)}
          </div>
        </div>
      )}
    </section>
  );
}

const PATTERNS = { equal: [4, 0, 4, 0], longer: [4, 0, 6, 0], box: [4, 4, 4, 4] } as const;
type Pattern = keyof typeof PATTERNS;
const PHASES = ["in", "holdIn", "out", "holdOut"] as const;

/** Paced breathing guide. Runs only in the browser; nothing is recorded. */
export function BreathingGuide() {
  const t = useT();
  const [pattern, setPattern] = useState<Pattern>("equal");
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(0);
  const [left, setLeft] = useState(0);
  const [rounds, setRounds] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) return;
    const steps = PATTERNS[pattern];
    let p = 0;
    let remaining: number = steps[0];
    setPhase(0); setLeft(remaining); setRounds(0);
    timer.current = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        do { p = (p + 1) % 4; if (p === 0) setRounds((r) => r + 1); } while (steps[p] === 0);
        remaining = steps[p];
        setPhase(p);
      }
      setLeft(remaining);
    }, 1000);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [running, pattern]);

  const steps = PATTERNS[pattern];
  const name = PHASES[phase];
  const big = name === "in" || name === "holdIn";
  return (
    <section className="my-6 rounded-xl border border-forest-200 bg-forest-50 p-4" data-testid="breathing-guide" aria-labelledby="breathing-title">
      <h3 id="breathing-title" className="font-semibold text-forest-900">{t("knowledge.breathing.title")}</h3>
      <p className="mt-1 text-sm text-charcoal-700">{t("knowledge.breathing.intro")}</p>
      <fieldset className="mt-3 flex flex-wrap gap-3 text-sm" disabled={running}>
        <legend className="sr-only">{t("knowledge.breathing.pattern")}</legend>
        {(Object.keys(PATTERNS) as Pattern[]).map((k) => (
          <label key={k} className="flex items-center gap-2">
            <input type="radio" name="breathing-pattern" value={k} checked={pattern === k} onChange={() => setPattern(k)} />
            {t(`knowledge.breathing.p.${k}`)}
          </label>
        ))}
      </fieldset>
      <div className="mt-4 flex flex-col items-center gap-3">
        <div aria-hidden="true" className={`flex items-center justify-center rounded-full bg-forest-600 text-white transition-all ease-in-out motion-reduce:transition-none ${running && big ? "h-40 w-40" : "h-24 w-24"}`}
          style={{ transitionDuration: running ? `${steps[phase] * 1000}ms` : "300ms" }}>
          {running && <span className="text-2xl font-semibold">{left}</span>}
        </div>
        <p className="min-h-[1.5rem] text-lg font-medium text-forest-900" role="status" aria-live="polite" data-testid="breathing-phase">
          {running ? t(`knowledge.breathing.${name}`) : ""}
        </p>
        {running && <p className="text-xs text-charcoal-600">{t("knowledge.breathing.rounds", { n: rounds })}</p>}
        <button type="button" className="btn-primary" onClick={() => setRunning((r) => !r)}>{running ? t("knowledge.breathing.stop") : t("knowledge.breathing.start")}</button>
      </div>
      <p className="mt-3 text-xs text-charcoal-700">{t("knowledge.breathing.safety")}</p>
    </section>
  );
}

const HABITS = ["water", "move", "plants", "outside", "screens", "connect", "relax", "sleep"] as const;
const STORE_KEY = "parmsukh.wellness.checklist.v1";
const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Daily wellness checklist. Ticks are kept only in this browser (localStorage); they are never sent to PARMSUKH. */
export function DailyChecklist() {
  const t = useT();
  const [data, setData] = useState<Record<string, string[]>>({});
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const raw = localStorage.getItem(STORE_KEY); if (raw) setData(JSON.parse(raw)); } catch { /* storage unavailable */ }
    setReady(true);
  }, []);
  const today = dayKey(new Date());
  const done = new Set(data[today] ?? []);
  const save = (next: Record<string, string[]>) => {
    // Keep only the last 30 days.
    const keep = Object.keys(next).sort().slice(-30);
    const trimmed = Object.fromEntries(keep.map((k) => [k, next[k]]));
    setData(trimmed);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(trimmed)); } catch { /* storage unavailable */ }
  };
  const toggle = (h: string) => {
    const s = new Set(done);
    if (s.has(h)) s.delete(h); else s.add(h);
    save({ ...data, [today]: [...s] });
  };
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return { k: dayKey(d), n: (data[dayKey(d)] ?? []).length }; });
  return (
    <section className="my-6 rounded-xl border border-gold-300 bg-ivory-50 p-4" data-testid="daily-checklist" aria-labelledby="checklist-title">
      <h3 id="checklist-title" className="font-semibold text-forest-900">{t("knowledge.checklist.title")}</h3>
      <p className="mt-1 text-sm text-charcoal-700">{t("knowledge.checklist.intro")}</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {HABITS.map((h) => (
          <li key={h}>
            <label className="flex cursor-pointer items-start gap-2 rounded-lg bg-white p-2 text-sm">
              <input type="checkbox" className="mt-1" checked={done.has(h)} onChange={() => toggle(h)} disabled={!ready} data-habit={h} />
              <span>{t(`knowledge.checklist.h.${h}`)}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm font-medium text-forest-900" role="status" data-testid="checklist-count">{t("knowledge.checklist.count", { n: done.size, total: HABITS.length })}</p>
      <div className="mt-2" aria-label={t("knowledge.checklist.week")}>
        <div className="text-xs text-charcoal-600">{t("knowledge.checklist.week")}</div>
        <ol className="mt-1 flex gap-1">
          {week.map((d) => <li key={d.k} title={`${d.k}: ${d.n}/${HABITS.length}`} className="flex h-8 w-8 items-center justify-center rounded bg-white text-xs" style={{ background: d.n ? `rgba(47,107,69,${0.15 + 0.85 * d.n / HABITS.length})` : undefined, color: d.n > HABITS.length / 2 ? "white" : undefined }}>{d.n}</li>)}
        </ol>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className="btn-outline text-sm" onClick={() => save({})}>{t("knowledge.checklist.clear")}</button>
        <span className="text-xs text-charcoal-600">{t("knowledge.checklist.privacy")}</span>
      </div>
    </section>
  );
}

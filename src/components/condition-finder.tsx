import { CONDITION_CATEGORIES } from "@/lib/conditions";

/** "What is troubling you today?" – a plain GET search into the condition pages. Works without JavaScript. */
export function ConditionFinder({ category, q, dark = false }: { category?: string; q?: string; dark?: boolean }) {
  return (
    <form action="/conditions" className="space-y-3" role="search" data-testid="condition-finder">
      <h2 className={`font-serif text-2xl ${dark ? "text-ivory-50" : "text-forest-800"}`}>What is troubling you today?</h2>
      <div className="grid gap-2 sm:grid-cols-[220px_1fr_auto]">
        <select className="input" name="category" defaultValue={category ?? ""} aria-label="Category">
          <option value="">All topics</option>
          {Object.entries(CONDITION_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <input className="input" name="q" defaultValue={q} maxLength={80} placeholder="For example: acidity, back pain, poor sleep" aria-label="Your health concern" />
        <button className="btn-gold">Find health information</button>
      </div>
      <p className={`text-xs ${dark ? "text-ivory-100/70" : "text-charcoal-500"}`}>Educational information only. Not a diagnosis or an emergency service – in an emergency call 112.</p>
    </form>
  );
}

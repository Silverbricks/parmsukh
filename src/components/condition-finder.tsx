import { CONDITION_CATEGORIES } from "@/lib/conditions";
import { getT } from "@/i18n/server";

/** "What is troubling you today?" – a plain GET search into the condition pages. Works without JavaScript. */
export async function ConditionFinder({ category, q, dark = false }: { category?: string; q?: string; dark?: boolean }) {
  const t = await getT();
  return (
    <form action="/conditions" className="space-y-3" role="search" data-testid="condition-finder">
      <h2 className={`font-serif text-2xl ${dark ? "text-ivory-50" : "text-forest-800"}`}>{t("conditions.finder.title")}</h2>
      <div className="grid gap-2 sm:grid-cols-[220px_1fr_auto]">
        <select className="input" name="category" defaultValue={category ?? ""} aria-label={t("conditions.finder.category")}>
          <option value="">{t("conditions.finder.allTopics")}</option>
          {Object.entries(CONDITION_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{t.label("labels.conditionCategory", k, v)}</option>)}
        </select>
        <input className="input" name="q" defaultValue={q} maxLength={80} placeholder={t("conditions.finder.placeholder")} aria-label={t("conditions.finder.concern")} />
        <button className="btn-gold">{t("conditions.finder.button")}</button>
      </div>
      <p className={`text-xs ${dark ? "text-ivory-100/90" : "text-charcoal-500"}`}>{t("conditions.finder.note")}</p>
    </form>
  );
}

import { CONDITION_CATEGORIES } from "@/lib/conditions";
import { FORMULA_SYSTEMS } from "@/lib/health-library";
import { LIBRARY_PATH } from "@/lib/url-map";
import { getT } from "@/i18n/server";

/**
 * "What is troubling you today?": a plain GET search of the Natural Health & Treatment Library by condition, symptom
 * or ingredient, with optional category and medicine system. Works without JavaScript.
 */
export async function ConditionFinder({ category, q, system, dark = false }: { category?: string; q?: string; system?: string; dark?: boolean }) {
  const t = await getT();
  return (
    <form action={LIBRARY_PATH} className="space-y-3" role="search" data-testid="condition-finder">
      <h2 className={`font-serif text-2xl ${dark ? "text-ivory-50" : "text-forest-800"}`}>{t("conditions.finder.title")}</h2>
      <div className="grid gap-2 sm:grid-cols-[200px_160px_1fr_auto]">
        <select className="input" name="category" defaultValue={category ?? ""} aria-label={t("conditions.finder.category")}>
          <option value="">{t("conditions.finder.allTopics")}</option>
          {Object.entries(CONDITION_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{t.label("labels.conditionCategory", k, v)}</option>)}
        </select>
        <select className="input" name="system" defaultValue={system ?? ""} aria-label={t("healthLibrary.systems")}>
          <option value="">{t("healthLibrary.anySystem")}</option>
          {Object.keys(FORMULA_SYSTEMS).map((k) => <option key={k} value={k}>{t(`healthLibrary.system.${k}`)}</option>)}
        </select>
        <input className="input" name="q" defaultValue={q} maxLength={80} placeholder={t("healthLibrary.searchPlaceholder")} aria-label={t("conditions.finder.concern")} />
        <button className="btn-gold">{t("conditions.finder.button")}</button>
      </div>
      <p className={`text-xs ${dark ? "text-ivory-100/90" : "text-charcoal-500"}`}>{t("conditions.finder.note")}</p>
    </form>
  );
}

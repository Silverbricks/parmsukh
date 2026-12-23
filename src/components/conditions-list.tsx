import Link from "next/link";
import { db } from "@/lib/db";
import { DEFAULT_COUNTRY, featureLive } from "@/lib/countries";
import { FeatureOff } from "@/components/feature-off";
import { ConditionFinder } from "@/components/condition-finder";
import { CONDITION_CATEGORIES, LIBRARY_CATEGORIES, categoriesOf, type ConditionCategory } from "@/lib/conditions";
import { conditionGroups, groupName } from "@/lib/condition-groups";
import { FORMULA_SYSTEMS, type FormulaSystem } from "@/lib/health-library";
import { liveLinkTargets } from "@/lib/health-library-data";
import { getLocale, getT } from "@/i18n/server";
import { contentSelect, localizeRows, translatedMatches } from "@/lib/content-i18n";
import { Rich } from "@/i18n/rich";
import { LIBRARY_PATH, conditionCategoryHref, entryHref } from "@/lib/url-map";
import { HealthHubGrid } from "@/components/health-hub-grid";
import { FilterChip, PAGE_CLASS, PageHero } from "@/components/page-hero";

const link = (href: string) => function RichLink(s: string) { return <Link href={href} className="underline">{s}</Link>; };
const SYSTEM_FIELD: Record<FormulaSystem, "homoeopathyInfo" | "ayurvedaInfo" | "herbalInfo"> = { HOMOEOPATHY: "homoeopathyInfo", AYURVEDA: "ayurvedaInfo", HERBAL: "herbalInfo" };

/**
 * The Natural Health & Treatment Library (/health-library) and a category's page (/health-library/{category}).
 * Search by condition, symptom or ingredient (?q=) and by medicine system (?system=). Search results are not indexed
 * (see the pages' metadata). Linked entries lead to their Sexual Health page and are listed only while it is public.
 */
export async function ConditionsList({ category, q: rawQ, group: rawGroup, system: rawSystem }: { category?: ConditionCategory; q?: string; group?: string; system?: string }) {
  const t = await getT();
  if (!(await featureLive(DEFAULT_COUNTRY, "libraryEnabled"))) return <FeatureOff title={t("conditions.list.featureTitle")} what={t("conditions.list.featureWhat")} />;
  const q = rawQ?.trim().slice(0, 80);
  const system = rawSystem && rawSystem in FORMULA_SYSTEMS ? (rawSystem as FormulaSystem) : undefined;
  // Groups within a category (General, Digestive by organ, Bones/Joints/Muscles): ?group= narrows the list.
  const groups = category ? await conditionGroups({ category, activeOnly: true }) : [];
  const group = rawGroup && groups.some((g) => g.key === rawGroup) ? rawGroup : undefined;
  const locale = await getLocale();
  const [inTranslation, byIngredient, bySystem] = await Promise.all([
    q ? translatedMatches("condition", q) : Promise.resolve([]),
    // Ingredient search looks only at approved, switched-on formulas (what the public may see).
    q && q.length >= 3 ? db.healthFormula.findMany({ where: { status: "APPROVED", enabled: true, OR: [{ ingredients: { contains: q } }, { name: { contains: q } }] }, select: { conditionId: true } }).then((r) => r.map((x) => x.conditionId)) : Promise.resolve([]),
    system ? db.healthFormula.findMany({ where: { status: "APPROVED", enabled: true, system }, select: { conditionId: true } }).then((r) => r.map((x) => x.conditionId)) : Promise.resolve([]),
  ]);
  const all = await db.healthCondition.findMany({
    where: {
      status: "PUBLISHED",
      ...(group ? { subgroup: group } : {}),
      AND: [
        q ? { OR: [{ name: { contains: q } }, { altNames: { contains: q } }, { summary: { contains: q } }, { symptoms: { contains: q } }, { causes: { contains: q } }, { id: { in: [...inTranslation, ...byIngredient] } }] } : {},
        system ? { OR: [{ [SYSTEM_FIELD[system]]: { not: "" } }, { id: { in: bySystem } }] } : {},
      ],
    },
    select: contentSelect("condition", { slug: true, category: true, extraCategories: true, linkTo: true, access: true }),
    orderBy: { name: "asc" },
  });
  const live = await liveLinkTargets(all.map((c) => c.linkTo).filter(Boolean));
  const rows = await localizeRows("condition", all.filter((c) => (!category || categoriesOf(c).includes(category)) && (!c.linkTo || live.has(c.linkTo))));
  // "Coming soon" entries (Super Admin flag): their name only, never their unpublished text.
  const soon = !q && !system ? (await db.healthCondition.findMany({ where: { comingSoon: true, status: { not: "PUBLISHED" } }, select: { id: true, name: true, category: true, extraCategories: true }, orderBy: { name: "asc" } }))
    .filter((c) => !category || categoriesOf(c).includes(category)) : [];
  const cat = (k: string) => t.label("labels.conditionCategory", k, CONDITION_CATEGORIES[k as ConditionCategory]);
  const filtered = !!(category || q || system);
  const here = category ? conditionCategoryHref(category) : LIBRARY_PATH;
  return (
    <div className={PAGE_CLASS}>
      <PageHero section={category ? "health-hub" : undefined} title={category ? cat(category) : t("healthLibrary.title")}
        intro={<><p className="font-medium">{t("healthLibrary.tagline")}</p><p>{t("healthLibrary.intro")}</p></>} />
      <div className="card mt-6"><ConditionFinder category={category} q={q} system={system} /></div>
      {!filtered && <div className="mt-6"><HealthHubGrid /></div>}
      <nav className="mt-6 flex flex-wrap gap-2 text-sm" aria-label={t("healthLibrary.categories")} data-testid="library-categories">
        <FilterChip href={LIBRARY_PATH} on={!category}>{t("healthLibrary.allCategories")}</FilterChip>
        {/* The library's categories first, then every other category, so existing pages stay one click away. */}
        {[...LIBRARY_CATEGORIES, ...(Object.keys(CONDITION_CATEGORIES) as ConditionCategory[]).filter((k) => !LIBRARY_CATEGORIES.includes(k))].map((k) => (
          <FilterChip key={k} href={conditionCategoryHref(k)} on={category === k}>{cat(k)}</FilterChip>
        ))}
      </nav>
      <nav className="mt-3 flex flex-wrap gap-2 text-sm" aria-label={t("healthLibrary.systems")} data-testid="library-systems">
        <FilterChip href={q ? `${here}?q=${encodeURIComponent(q)}` : here} on={!system}>{t("healthLibrary.anySystem")}</FilterChip>
        {(Object.keys(FORMULA_SYSTEMS) as FormulaSystem[]).map((k) => (
          <FilterChip key={k} href={`${here}?system=${k}${q ? `&q=${encodeURIComponent(q)}` : ""}`} on={system === k}>{t(`healthLibrary.system.${k}`)}</FilterChip>
        ))}
      </nav>
      {groups.length > 0 && category && (
        <nav className="mt-3 flex flex-wrap gap-2 text-sm" aria-label={t("conditions.list.groups")} data-testid="condition-groups">
          <FilterChip href={conditionCategoryHref(category)} on={!group}>{t("conditions.list.allGroups")}</FilterChip>
          {groups.map((g) => <FilterChip key={g.key} href={`${conditionCategoryHref(category)}?group=${g.key}`} on={group === g.key}>{groupName(g, locale)}</FilterChip>)}
        </nav>
      )}
      <h2 className="mt-8 text-2xl font-semibold">{filtered ? t("conditions.list.results") : t("conditions.list.az")}</h2>
      <div className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-testid="condition-list">
        {rows.map((c) => (
          <Link key={c.slug} href={entryHref(c)} className="card block hover:border-forest-400" data-testid={`library-card-${c.slug}`}>
            <div className="flex items-center justify-between gap-2 text-xs uppercase tracking-wide text-charcoal-500">
              <span>{cat(c.category)}</span>
              <span className={`rounded-full px-2 py-0.5 normal-case ${c.access === "PREMIUM" ? "bg-gold-100 text-gold-800" : "bg-forest-50 text-forest-700"}`}>{c.access === "PREMIUM" ? t("healthLibrary.premiumBadge") : t("healthLibrary.freeBadge")}</span>
            </div>
            <div className="mt-1 text-lg font-semibold text-forest-800">{c.name}</div>
            <p className="mt-1 line-clamp-3 text-sm text-charcoal-600">{c.summary}</p>
          </Link>
        ))}
      </div>
      {soon.length > 0 && (
        <section className="mt-8" data-testid="library-coming-soon">
          <h2 className="text-xl font-semibold">{t("healthLibrary.comingSoon")}</h2>
          <ul className="mt-3 flex flex-wrap gap-2 text-sm">{soon.map((c) => <li key={c.id} className="rounded-full border border-dashed border-ivory-300 px-3 py-1 text-charcoal-600">{c.name}</li>)}</ul>
        </section>
      )}
      {rows.length === 0 && (
        <div className="card mt-6 space-y-2 text-sm" data-testid="no-conditions">
          <p>{t("conditions.list.noPage")}</p>
          <p><Rich text={t("conditions.list.next")} tags={{ guidance: link("/health-guidance"), library: link("/knowledge/health-library"), book: link("/appointments/book"), ask: link("/ask-parmsukh") }} /></p>
        </div>
      )}
    </div>
  );
}

import Link from "next/link";
import { db } from "@/lib/db";
import { DEFAULT_COUNTRY, featureLive } from "@/lib/countries";
import { FeatureOff } from "@/components/feature-off";
import { ConditionFinder } from "@/components/condition-finder";
import { HealthHubGrid } from "@/components/health-hub-grid";
import { CONDITION_CATEGORIES, type ConditionCategory } from "@/lib/conditions";
import { conditionGroups, groupName } from "@/lib/condition-groups";
import { getLocale, getT } from "@/i18n/server";
import { contentSelect, localizeRows, translatedMatches } from "@/lib/content-i18n";
import { Rich } from "@/i18n/rich";
import { conditionCategoryHref } from "@/lib/url-map";
import { FilterChip, PAGE_CLASS, PageHero } from "@/components/page-hero";


const link = (href: string) => function RichLink(s: string) { return <Link href={href} className="underline">{s}</Link>; };

/**
 * The conditions A–Z (/conditions) and a category's page (/conditions/category/{slug}, URL SRS). Search words
 * (?q=) keep the same page; search results are not indexed (see the pages' metadata).
 */
export async function ConditionsList({ category, q: rawQ, group: rawGroup }: { category?: ConditionCategory; q?: string; group?: string }) {
  const t = await getT();
  if (!(await featureLive(DEFAULT_COUNTRY, "libraryEnabled"))) return <FeatureOff title={t("conditions.list.featureTitle")} what={t("conditions.list.featureWhat")} />;
  const q = rawQ?.trim().slice(0, 80);
  // Groups within a category (General, Digestive by organ, Bones/Joints/Muscles): ?group= narrows the list.
  const groups = category ? await conditionGroups({ category, activeOnly: true }) : [];
  const group = rawGroup && groups.some((g) => g.key === rawGroup) ? rawGroup : undefined;
  const locale = await getLocale();
  const inTranslation = q ? await translatedMatches("condition", q) : [];
  const rows = await localizeRows("condition", await db.healthCondition.findMany({
    where: { status: "PUBLISHED", ...(category ? { category } : {}), ...(group ? { subgroup: group } : {}), ...(q ? { OR: [{ name: { contains: q } }, { altNames: { contains: q } }, { summary: { contains: q } }, { symptoms: { contains: q } }, { id: { in: inTranslation } }] } : {}) },
    select: contentSelect("condition", { slug: true, category: true }),
    orderBy: { name: "asc" },
  }));
  const cat = (k: string) => t.label("labels.conditionCategory", k, CONDITION_CATEGORIES[k as ConditionCategory]);
  return (
    <div className={PAGE_CLASS}>
      <PageHero section={category ? "health-hub" : undefined} title={category ? cat(category) : t("conditions.list.hubTitle")} intro={<p>{t("conditions.list.intro")}</p>} />
      <div className="card mt-6"><ConditionFinder category={category} q={q} /></div>
      {!category && !q && <div className="mt-6"><HealthHubGrid /></div>}
      <h2 className="mt-8 text-2xl font-semibold">{category || q ? t("conditions.list.results") : t("conditions.list.az")}</h2>
      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        {Object.keys(CONDITION_CATEGORIES).map((k) => (
          <FilterChip key={k} href={conditionCategoryHref(k)} on={category === k}>{cat(k)}</FilterChip>
        ))}
      </div>
      {groups.length > 0 && category && (
        <nav className="mt-4 flex flex-wrap gap-2 text-sm" aria-label={t("conditions.list.groups")} data-testid="condition-groups">
          <FilterChip href={conditionCategoryHref(category)} on={!group}>{t("conditions.list.allGroups")}</FilterChip>
          {groups.map((g) => <FilterChip key={g.key} href={`${conditionCategoryHref(category)}?group=${g.key}`} on={group === g.key}>{groupName(g, locale)}</FilterChip>)}
        </nav>
      )}
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-testid="condition-list">
        {rows.map((c) => (
          <Link key={c.slug} href={`/conditions/${c.slug}`} className="card block hover:border-forest-400">
            <div className="text-xs uppercase tracking-wide text-charcoal-500">{cat(c.category)}</div>
            <div className="mt-1 text-lg font-semibold text-forest-800">{c.name}</div>
            <p className="mt-1 line-clamp-3 text-sm text-charcoal-600">{c.summary}</p>
          </Link>
        ))}
      </div>
      {rows.length === 0 && (
        <div className="card mt-6 space-y-2 text-sm" data-testid="no-conditions">
          <p>{t("conditions.list.noPage")}</p>
          <p><Rich text={t("conditions.list.next")} tags={{ guidance: link("/health-guidance"), library: link("/knowledge/health-library"), book: link("/appointments/book"), ask: link("/ask-parmsukh") }} /></p>
        </div>
      )}
    </div>
  );
}

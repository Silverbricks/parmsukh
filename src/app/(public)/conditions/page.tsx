import Link from "next/link";
import { db } from "@/lib/db";
import { DEFAULT_COUNTRY, featureLive } from "@/lib/countries";
import { FeatureOff } from "@/components/feature-off";
import { ConditionFinder } from "@/components/condition-finder";
import { HealthHubGrid } from "@/components/health-hub-grid";
import { CONDITION_CATEGORIES, type ConditionCategory } from "@/lib/conditions";
import { getT } from "@/i18n/server";
import { contentSelect, localizeRows, translatedMatches } from "@/lib/content-i18n";
import { Rich } from "@/i18n/rich";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("conditions.list.metaTitle"), description: t("conditions.list.metaDescription") };
}

const link = (href: string) => (s: string) => <Link href={href} className="underline">{s}</Link>;

export default async function Conditions({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  const t = await getT();
  if (!(await featureLive(DEFAULT_COUNTRY, "libraryEnabled"))) return <FeatureOff title={t("conditions.list.featureTitle")} what={t("conditions.list.featureWhat")} />;
  const sp = await searchParams;
  const category = sp.category && sp.category in CONDITION_CATEGORIES ? (sp.category as ConditionCategory) : undefined;
  const q = sp.q?.trim().slice(0, 80);
  const inTranslation = q ? await translatedMatches("condition", q) : [];
  const rows = await localizeRows("condition", await db.healthCondition.findMany({
    where: { status: "PUBLISHED", ...(category ? { category } : {}), ...(q ? { OR: [{ name: { contains: q } }, { altNames: { contains: q } }, { summary: { contains: q } }, { symptoms: { contains: q } }, { id: { in: inTranslation } }] } : {}) },
    select: contentSelect("condition", { slug: true, category: true }),
    orderBy: { name: "asc" },
  }));
  const cat = (k: string) => t.label("labels.conditionCategory", k, CONDITION_CATEGORIES[k as ConditionCategory]);
  return (
    <div className="container-p py-10">
      <h1 className="text-4xl font-semibold">{category ? cat(category) : t("conditions.list.hubTitle")}</h1>
      <p className="mt-1 max-w-3xl text-sm text-charcoal-500">{t("conditions.list.intro")}</p>
      <div className="card mt-6"><ConditionFinder category={category} q={q} /></div>
      {!category && !q && <div className="mt-6"><HealthHubGrid /></div>}
      <h2 className="mt-8 text-2xl font-semibold">{category || q ? t("conditions.list.results") : t("conditions.list.az")}</h2>
      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        {Object.keys(CONDITION_CATEGORIES).map((k) => (
          <Link key={k} href={`/conditions?category=${k}`} className={`rounded-full border px-3 py-1 ${category === k ? "border-forest-700 bg-forest-700 text-white" : "border-ivory-200 hover:border-forest-500"}`}>{cat(k)}</Link>
        ))}
      </div>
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
          <p><Rich text={t("conditions.list.next")} tags={{ guidance: link("/guidance"), library: link("/library"), book: link("/book"), ask: link("/ask") }} /></p>
        </div>
      )}
    </div>
  );
}

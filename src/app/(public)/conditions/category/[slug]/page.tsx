import { notFound } from "next/navigation";
import { getT } from "@/i18n/server";
import { ConditionsList } from "@/components/conditions-list";
import { CONDITION_CATEGORIES, type ConditionCategory } from "@/lib/conditions";
import { conditionCategoryFromSlug } from "@/lib/url-map";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ slug: string }>; searchParams: Promise<{ q?: string; group?: string }> };

const categoryOf = (slug: string) => conditionCategoryFromSlug(slug) as ConditionCategory | null;

export async function generateMetadata({ params, searchParams }: P) {
  const [t, { slug }, { q, group }] = await Promise.all([getT(), params, searchParams]);
  const c = categoryOf(slug);
  if (!c) return {};
  const name = t.label("labels.conditionCategory", c, CONDITION_CATEGORIES[c]);
  return { title: name, description: t("conditions.list.metaDescription"), ...(q || group ? { robots: { index: false, follow: true } } : {}) };
}

/** /conditions/category/{slug} (URL SRS): one condition category. */
export default async function ConditionCategoryPage({ params, searchParams }: P) {
  const [{ slug }, { q, group }] = await Promise.all([params, searchParams]);
  const c = categoryOf(slug);
  if (!c) notFound();
  return <ConditionsList category={c} q={q} group={group} />;
}

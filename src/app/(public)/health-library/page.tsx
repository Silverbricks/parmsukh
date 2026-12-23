import { redirect } from "next/navigation";
import { getT } from "@/i18n/server";
import { ConditionsList } from "@/components/conditions-list";
import { CONDITION_CATEGORIES } from "@/lib/conditions";
import { conditionCategoryHref } from "@/lib/url-map";

export const dynamic = "force-dynamic";
type P = { searchParams: Promise<{ q?: string; system?: string; category?: string }> };

export async function generateMetadata({ searchParams }: P) {
  const [t, { q, system }] = await Promise.all([getT(), searchParams]);
  return { title: t("healthLibrary.metaTitle"), description: t("healthLibrary.metaDescription"), ...(q || system ? { robots: { index: false, follow: true } } : {}) };
}

/** The Natural Health & Treatment Library (owner request 22 Dec 2026). It replaced /conditions, which redirects here. */
export default async function HealthLibrary({ searchParams }: P) {
  const { q, system, category } = await searchParams;
  // The finder's category choice leads to that category's own address.
  if (category && category in CONDITION_CATEGORIES) {
    const qs = new URLSearchParams({ ...(q ? { q } : {}), ...(system ? { system } : {}) }).toString();
    redirect(`${conditionCategoryHref(category)}${qs ? `?${qs}` : ""}`);
  }
  return <ConditionsList q={q} system={system} />;
}

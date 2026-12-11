import { getT } from "@/i18n/server";
import { ConditionsList } from "@/components/conditions-list";

export const dynamic = "force-dynamic";
type P = { searchParams: Promise<{ q?: string }> };

export async function generateMetadata({ searchParams }: P) {
  const [t, { q }] = await Promise.all([getT(), searchParams]);
  return { title: t("conditions.list.metaTitle"), description: t("conditions.list.metaDescription"), ...(q ? { robots: { index: false, follow: true } } : {}) };
}

export default async function Conditions({ searchParams }: P) {
  return <ConditionsList q={(await searchParams).q} />;
}

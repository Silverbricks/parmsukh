import { getT } from "@/i18n/server";
import { SectionPage, sectionMetadata } from "@/components/knowledge/section-page";
import { FindPhysioCard } from "@/components/knowledge/system-chrome";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ section: string }>; searchParams: Promise<{ level?: string }> };

export async function generateMetadata({ params }: P) {
  return sectionMetadata("PHYSIOTHERAPY", (await params).section);
}

/** A Physiotherapy section (/physiotherapy/conditions …): its CMS categories and their pages. */
export default async function PhysioSectionPage({ params, searchParams }: P) {
  const [{ section }, { level }, t] = await Promise.all([params, searchParams, getT()]);
  const intro = section === "exercises"
    ? <p role="note" className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950" data-testid="exercise-note">{t("physio.exerciseNote")}</p>
    : null;
  return <SectionPage system="PHYSIOTHERAPY" section={section} level={level} intro={intro} footer={<FindPhysioCard t={t} />} />;
}

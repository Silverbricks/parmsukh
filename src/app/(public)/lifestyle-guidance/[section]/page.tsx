import { getT } from "@/i18n/server";
import { SectionPage, sectionMetadata } from "@/components/knowledge/section-page";
import { NeedHelpCard } from "@/components/knowledge/system-chrome";
import { Banners } from "@/components/banners";
import { isPlacement } from "@/lib/banners";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ section: string }>; searchParams: Promise<{ level?: string }> };

export async function generateMetadata({ params }: P) {
  return sectionMetadata("LIFESTYLE", (await params).section);
}

/** A Lifestyle Guidance section (/lifestyle-guidance/nutrition …): its CMS categories and their pages. */
export default async function LifestyleSection({ params, searchParams }: P) {
  const [{ section }, { level }, t] = await Promise.all([params, searchParams, getT()]);
  const placement = `lifestyle-${section}`;
  const intro = (
    <>
      {isPlacement(placement) && <Banners placement={placement} />}
      {(section === "meal-planning" || section === "healthy-diet") && <p role="note" className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950" data-testid="diet-note">{t("lifestyle.dietNote")}</p>}
      {section === "exercise" && <p role="note" className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950" data-testid="exercise-note">{t("lifestyle.exerciseNote")}</p>}
      {section === "weight-management" && <p role="note" className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950" data-testid="weight-note">{t("lifestyle.weightNote")}</p>}
    </>
  );
  return <SectionPage system="LIFESTYLE" section={section} level={level} intro={intro} footer={<NeedHelpCard t={t} />} />;
}

import { getT } from "@/i18n/server";
import { SectionPage } from "@/components/knowledge/section-page";
import { FindPhysioCard } from "@/components/knowledge/system-chrome";

/** A Physiotherapy section page: /treatments/physiotherapy/{section}, or the two that are Knowledge pages (URL SRS). */
export async function PhysioSection({ section, level }: { section: string; level?: string }) {
  const t = await getT();
  const intro = section === "exercises"
    ? <p role="note" className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950" data-testid="exercise-note">{t("physio.exerciseNote")}</p>
    : null;
  return <SectionPage system="PHYSIOTHERAPY" section={section} level={level} intro={intro} footer={<FindPhysioCard t={t} />} />;
}

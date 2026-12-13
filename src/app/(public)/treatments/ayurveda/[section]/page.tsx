import Link from "next/link";
import { getT } from "@/i18n/server";
import { SectionPage, sectionMetadata } from "@/components/knowledge/section-page";
import { OtherSystems } from "@/components/knowledge/system-chrome";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: P) {
  return sectionMetadata("AYURVEDA", (await params).section);
}

/** An Ayurveda Knowledge Centre section (/treatments/ayurveda/doshas …): its CMS categories and their reviewed pages. */
export default async function AyurvedaSection({ params }: P) {
  const [{ section }, t] = await Promise.all([params, getT()]);
  const intro = (
    <>
      {section === "herbs" && (
        <p role="note" className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950" data-testid="herbs-note">
          {t("ayurveda.herbsNote")} <Link href="/treatments/herbal-care" className="font-medium underline">{t("ayurveda.herbalLibrary")}</Link>
        </p>
      )}
      {section === "therapies" && <p role="note" className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950" data-testid="therapies-note">{t("ayurveda.therapiesNote")}</p>}
    </>
  );
  return <SectionPage system="AYURVEDA" section={section} intro={intro} footer={<OtherSystems t={t} />} />;
}

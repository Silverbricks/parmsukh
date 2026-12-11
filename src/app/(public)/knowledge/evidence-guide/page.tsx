import { getT } from "@/i18n/server";
import { AboutSubPage, EvidenceLabels } from "@/components/about-sections";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("about.evidenceTitle"), description: t("about.metaDescription") };
}

/** /knowledge/evidence-guide (URL SRS). */
export default function Page() {
  return <AboutSubPage titleKey="about.evidenceTitle"><EvidenceLabels /></AboutSubPage>;
}

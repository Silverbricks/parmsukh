import { getT } from "@/i18n/server";
import { AboutSubPage, ApproachList } from "@/components/about-sections";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("about.approachTitle"), description: t("about.metaDescription") };
}

/** /about/our-approach (URL SRS). */
export default function Page() {
  return <AboutSubPage titleKey="about.approachTitle"><ApproachList /></AboutSubPage>;
}

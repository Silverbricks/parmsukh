import { getT } from "@/i18n/server";
import { AboutSubPage, StandardsList } from "@/components/about-sections";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("about.standardsTitle"), description: t("about.metaDescription") };
}

/** /about/practitioner-standards (URL SRS). */
export default function Page() {
  return <AboutSubPage titleKey="about.standardsTitle"><StandardsList /></AboutSubPage>;
}

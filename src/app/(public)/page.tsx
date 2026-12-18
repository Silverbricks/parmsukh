import { HomeSections } from "@/components/home-sections";
import { getHomeLayout } from "@/lib/homepage";
import { siteUrl } from "@/lib/site";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

/** The public homepage: the published layout from Admin › Homepage, with the organisation's structured data. */
export default async function Home() {
  const [layout, t] = await Promise.all([getHomeLayout(), getT()]);
  const base = siteUrl();
  const jsonLd = { "@context": "https://schema.org", "@type": "Organization", name: "PARMSUKH Natural Cure Centre", alternateName: "PARMSUKH", url: base, description: t("common.siteDescription") };
  return (
    <>
      <script type="application/ld+json" data-testid="home-jsonld" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <HomeSections layout={layout} />
    </>
  );
}

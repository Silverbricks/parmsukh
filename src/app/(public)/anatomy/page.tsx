import Link from "next/link";
import { getT } from "@/i18n/server";
import { PAGE_CLASS, PageHero, ComingSoon } from "@/components/page-hero";
import { AnatomyNote } from "@/components/anatomy/page-view";
import { publishedSystems } from "@/lib/anatomy";
import { anatomyHref } from "@/lib/anatomy-rules";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("anatomy.title"), description: t("anatomy.metaDescription") };
}

/** /anatomy (Anatomy SRS): the body systems whose pages have been reviewed and published. */
export default async function AnatomyHome() {
  const [t, systems] = await Promise.all([getT(), publishedSystems()]);
  return (
    <div className={PAGE_CLASS}>
      <PageHero section="knowledge" title={t("anatomy.title")} intro={t("anatomy.intro")} testid="anatomy-hero" />
      <div className="mt-4"><AnatomyNote /></div>
      {systems.length === 0 ? (
        <ComingSoon testid="anatomy-coming-soon" title={t("anatomy.soonTitle")} text={t("anatomy.soonText")}
          links={[{ href: "/treatments/physiotherapy/body-parts", label: t("anatomy.bodyExplorer") }, { href: "/health-library", label: t("anatomy.conditions") }]} />
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="anatomy-systems">
          {systems.map((s) => (
            <li key={s.id}>
              <Link href={anatomyHref(s)} className="card block h-full hover:border-forest-400">
                <h2 className="text-lg font-semibold text-forest-900">{s.title}</h2>
                <p className="mt-1 text-sm text-charcoal-700">{s.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

import Link from "next/link";
import { BadgeCheck, Scale, ShieldCheck } from "lucide-react";
import { getT } from "@/i18n/server";
import { ManagedPageBody } from "@/components/cms/managed-page-body";

// The managed text (Admin › CMS › Pages, Addendum AD phase 6) can be published or scheduled at any time.
export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("about.metaTitle"), description: t("about.metaDescription") };
}

/** Old in-page links (/about#evidence …) open the page that now holds that part (URL SRS rows 46, 80, 81). */
const MOVED_PARTS = { "#our-approach": "/about/our-approach", "#evidence": "/knowledge/evidence-guide", "#practitioners": "/about/practitioner-standards" };

export default async function About() {
  const t = await getT();
  const parts = [
    { href: MOVED_PARTS["#our-approach"], title: t("about.approachTitle"), text: t("about.approach1"), Icon: ShieldCheck },
    { href: MOVED_PARTS["#evidence"], title: t("about.evidenceTitle"), text: t("about.evidenceIntro"), Icon: Scale },
    { href: MOVED_PARTS["#practitioners"], title: t("about.standardsTitle"), text: t("about.standards2"), Icon: BadgeCheck },
  ];
  return (
    <div className="container-p max-w-3xl py-12">
      <script dangerouslySetInnerHTML={{ __html: `(function(){var m=${JSON.stringify(MOVED_PARTS)};var to=m[location.hash];if(to)location.replace(to);})();` }} />
      <h1 className="text-4xl font-semibold">{t("about.title")}</h1>
      <p className="mt-4 text-charcoal-700">{t("about.intro", { address: t("common.address") })}</p>
      <ManagedPageBody pageKey="ABOUT" />
      <ul className="mt-8 space-y-4" data-testid="about-parts">
        {parts.map(({ href, title, text, Icon }) => (
          <li key={href}>
            <Link href={href} className="card flex items-start gap-3 hover:border-forest-400">
              <Icon className="mt-1 shrink-0 text-forest-600" aria-hidden="true" />
              <span><span className="block text-xl font-semibold text-forest-900">{title}</span><span className="mt-1 block text-sm text-charcoal-700">{text}</span></span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-10 rounded-lg bg-ivory-100 p-4 text-sm text-charcoal-700">{t("about.disclaimer")}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/appointments/book" className="btn-primary">{t("about.book")}</Link>
        <Link href="/privacy" className="btn-outline"><ShieldCheck size={18} aria-hidden="true" />{t("about.privacyCentre")}</Link>
      </div>
    </div>
  );
}

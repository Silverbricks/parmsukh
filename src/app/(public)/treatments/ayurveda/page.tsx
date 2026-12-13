import Link from "next/link";
import { SystemPage } from "@/components/system-page";
import { getT } from "@/i18n/server";
import { AYURVEDA_SECTIONS, sectionHref, sectionKey } from "@/lib/knowledge-systems";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("systems.AYURVEDA.title") };
}

/** Three kinds of information, kept apart on every Ayurveda page (master command phase 6). */
const INFO_KINDS = ["traditional", "scientific", "reviewed"] as const;

/** Ayurveda hub: the treatment actions, then the Knowledge Centre sections and how its information is labelled. */
export default async function Ayurveda() {
  const t = await getT();
  return (
    <SystemPage system="AYURVEDA">
      <section className="mt-10" aria-labelledby="ay-centre" data-testid="ayurveda-centre">
        <h2 id="ay-centre" className="text-2xl font-semibold">{t("ayurveda.centreTitle")}</h2>
        <p className="mt-2 max-w-3xl text-charcoal-700">{t("ayurveda.centreText")}</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" data-testid="ayurveda-sections">
          {AYURVEDA_SECTIONS.map((s) => (
            <li key={s}>
              <Link href={sectionHref("AYURVEDA", s)} className="card flex h-full flex-col hover:border-forest-300">
                <span className="font-semibold text-forest-900">{t(sectionKey("AYURVEDA", s))}</span>
                <span className="mt-1 text-sm text-charcoal-700">{t(sectionKey("AYURVEDA", s, "intro"))}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-10 rounded-xl border border-ivory-200 bg-white p-5" aria-labelledby="ay-kinds" data-testid="ayurveda-info-kinds">
        <h2 id="ay-kinds" className="text-xl font-semibold">{t("ayurveda.kinds.title")}</h2>
        <dl className="mt-3 grid gap-4 md:grid-cols-3">
          {INFO_KINDS.map((k) => (
            <div key={k}>
              <dt className="font-semibold text-forest-900">{t(`ayurveda.kinds.${k}`)}</dt>
              <dd className="mt-1 text-sm text-charcoal-700">{t(`ayurveda.kinds.${k}Text`)}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="mt-8"><KnowledgeDisclaimer t={t} system="AYURVEDA" /></div>
    </SystemPage>
  );
}

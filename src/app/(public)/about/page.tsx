import Link from "next/link";
import { BadgeCheck, Scale, ShieldCheck } from "lucide-react";
import { CLINIC } from "@/lib/constants";
import { EVIDENCE_LABELS } from "@/lib/library";
import { getT } from "@/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("about.metaTitle"), description: t("about.metaDescription") };
}

export default async function About() {
  const t = await getT();
  return (
    <div className="container-p max-w-3xl py-12">
      <h1 className="text-4xl font-semibold">{t("about.title")}</h1>
      <p className="mt-4 text-charcoal-700">{t("about.intro", { address: CLINIC.address })}</p>

      <h2 id="our-approach" className="mt-10 flex scroll-mt-40 items-center gap-2 text-2xl font-semibold"><ShieldCheck className="text-forest-600" aria-hidden="true" />{t("about.approachTitle")}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-6 text-charcoal-700">
        {[1, 2, 3, 4, 5].map((n) => <li key={n}>{t(`about.approach${n}`)}</li>)}
      </ul>

      <h2 id="evidence" className="mt-10 flex scroll-mt-40 items-center gap-2 text-2xl font-semibold"><Scale className="text-forest-600" aria-hidden="true" />{t("about.evidenceTitle")}</h2>
      <p className="mt-3 text-charcoal-700">{t("about.evidenceIntro")}</p>
      <dl className="mt-4 space-y-3" data-testid="evidence-labels">
        {Object.entries(EVIDENCE_LABELS).map(([k, e]) => (
          <div key={k} className="rounded-lg border border-ivory-200 bg-white p-4">
            <dt className="font-semibold text-forest-800">{t.label("labels.evidence", k, e.title)}</dt>
            <dd className="mt-1 text-sm text-charcoal-700">{t.label("labels.evidenceText", k, e.text)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-charcoal-600">{t("about.evidenceNote")}</p>

      <h2 id="practitioners" className="mt-10 flex scroll-mt-40 items-center gap-2 text-2xl font-semibold"><BadgeCheck className="text-forest-600" aria-hidden="true" />{t("about.standardsTitle")}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-6 text-charcoal-700">
        {[1, 2, 3, 4].map((n) => <li key={n}>{t(`about.standards${n}`)}</li>)}
      </ul>
      <Link href="/practitioner-signup" className="mt-3 inline-block text-sm text-forest-700 underline">{t("about.join")}</Link>

      <p className="mt-10 rounded-lg bg-ivory-100 p-4 text-sm text-charcoal-700">{t("about.disclaimer")}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/book" className="btn-primary">{t("about.book")}</Link>
        <Link href="/privacy-centre" className="btn-outline"><ShieldCheck size={18} aria-hidden="true" />{t("about.privacyCentre")}</Link>
      </div>
    </div>
  );
}

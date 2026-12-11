import Link from "next/link";
import { EVIDENCE_LABELS } from "@/lib/library";
import { getT } from "@/i18n/server";

/**
 * The three parts that used to be sections of /about, each now its own page (URL SRS rows 46, 80, 81):
 * /about/our-approach, /knowledge/evidence-guide and /about/practitioner-standards.
 */
export async function ApproachList() {
  const t = await getT();
  return <ul className="mt-3 list-disc space-y-2 pl-6 text-charcoal-700">{[1, 2, 3, 4, 5].map((n) => <li key={n}>{t(`about.approach${n}`)}</li>)}</ul>;
}

export async function EvidenceLabels() {
  const t = await getT();
  return (
    <>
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
    </>
  );
}

export async function StandardsList() {
  const t = await getT();
  return (
    <>
      <ul className="mt-3 list-disc space-y-2 pl-6 text-charcoal-700">{[1, 2, 3, 4].map((n) => <li key={n}>{t(`about.standards${n}`)}</li>)}</ul>
      <Link href="/practitioners/join" className="mt-3 inline-block text-sm text-forest-700 underline">{t("about.join")}</Link>
    </>
  );
}

/** Page frame shared by the three pages. */
export async function AboutSubPage({ titleKey, children }: { titleKey: string; children: React.ReactNode }) {
  const t = await getT();
  return (
    <div className="container-p max-w-3xl py-12">
      <nav className="mb-4 text-sm text-charcoal-500"><Link href="/about" className="hover:underline">{t("about.title")}</Link></nav>
      <h1 className="text-4xl font-semibold">{t(titleKey)}</h1>
      {children}
      <p className="mt-10 rounded-lg bg-ivory-100 p-4 text-sm text-charcoal-700">{t("about.disclaimer")}</p>
    </div>
  );
}

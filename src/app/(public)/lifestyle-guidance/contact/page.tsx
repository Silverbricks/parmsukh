import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { helpCountries } from "@/lib/knowledge-data";
import { LIFESTYLE_TOPICS } from "@/lib/enquiries";
import { Breadcrumbs } from "@/components/knowledge/chrome";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { systemChrome, emergencyFor } from "@/components/knowledge/system-chrome";
import { PrivacyNote } from "@/components/privacy-note";
import { KnowledgeAskForm } from "@/app/(public)/knowledge-centre/ask-parmsukh/form";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("lifestyle.contact.metaTitle"), description: t("lifestyle.contact.metaDescription"), alternates: { canonical: "/lifestyle-guidance/contact" } };
}

/**
 * "Need Help? We're Here to Support You." (Lifestyle SRS §16). Uses the shared enquiry system: reference number,
 * acknowledgement email, staff handling in Admin → Enquiries. Support only — never a clinical consultation.
 */
export default async function LifestyleContact({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const [t, s, locale, sp] = await Promise.all([getT(), getSession(), getLocale(), searchParams]);
  const topic = sp.topic && sp.topic in LIFESTYLE_TOPICS ? sp.topic : undefined;
  const countries = await helpCountries(LOCALES[locale].intl);
  const p = s?.role === "PATIENT" ? await db.patient.findUnique({ where: { userId: s.uid }, select: { firstName: true, lastName: true, email: true } }) : null;
  return (
    <div className="container-p max-w-3xl py-8">
      <Breadcrumbs t={t} base={siteUrl()} root={systemChrome("LIFESTYLE", t).root} items={[{ name: t("lifestyle.contact.title") }]} />
      <h1 className="text-4xl font-semibold">{t("lifestyle.contact.title")}</h1>
      <p className="mt-3 text-charcoal-700">{t("lifestyle.contact.intro")}</p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-charcoal-700">{[1, 2, 3, 4].map((i) => <li key={i}>{t(`lifestyle.contact.can${i}`)}</li>)}</ul>
      <div role="note" className="mt-4 rounded-lg border-2 border-red-700 bg-red-50 p-3 text-sm text-red-900" data-testid="not-clinical">
        <p className="font-semibold">{t("knowledge.help.emergency", { number: emergencyFor("LIFESTYLE", countries) })}</p>
        <p className="mt-1">{t("lifestyle.contact.notClinical")}</p>
      </div>
      <div className="card mt-6"><KnowledgeAskForm source="lifestyle" homeHref="/lifestyle-guidance" homeLabel={t("lifestyle.title")} topic={topic} countries={countries} name={p ? `${p.firstName} ${p.lastName}`.trim() : undefined} email={p?.email ?? undefined} /></div>
      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <Link href="/contact" className="btn-outline">{t("lifestyle.contact.otherWays")}</Link>
        <Link href="/book" className="btn-outline">{t("lifestyle.contact.book")}</Link>
      </div>
      <div className="mt-4"><PrivacyNote /></div>
      <div className="mt-6"><KnowledgeDisclaimer t={t} system="LIFESTYLE" compact /></div>
    </div>
  );
}

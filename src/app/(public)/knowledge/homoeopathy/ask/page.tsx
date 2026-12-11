import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { helpCountries } from "@/lib/knowledge-data";
import { emergencyFor } from "@/components/knowledge/system-chrome";
import { Breadcrumbs } from "@/components/knowledge/chrome";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { PrivacyNote } from "@/components/privacy-note";
import { KnowledgeAskForm } from "./form";
import { KNOWLEDGE_TOPICS } from "@/lib/enquiries";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("knowledge.ask.metaTitle"), description: t("knowledge.ask.metaDescription") };
}

export default async function AskParmsukh({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const [t, s, locale, sp] = await Promise.all([getT(), getSession(), getLocale(), searchParams]);
  const topic = sp.topic && sp.topic in KNOWLEDGE_TOPICS ? sp.topic : undefined;
  const countries = await helpCountries(LOCALES[locale].intl);
  const p = s?.role === "PATIENT" ? await db.patient.findUnique({ where: { userId: s.uid }, select: { firstName: true, lastName: true, email: true } }) : null;
  const emergency = emergencyFor("HOMOEOPATHY", countries, t);
  return (
    <div className="container-p max-w-3xl py-8">
      <Breadcrumbs t={t} base={siteUrl()} items={[{ name: t("knowledge.hub.askTitle") }]} />
      <h1 className="text-4xl font-semibold">{t("knowledge.ask.title")}</h1>
      <p className="mt-3 text-charcoal-700">{t("knowledge.ask.intro1")}</p>
      <p className="mt-2 text-charcoal-700">{t("knowledge.ask.intro2")}</p>
      <div role="note" className="mt-4 rounded-lg border-2 border-red-700 bg-red-50 p-3 text-sm text-red-900" data-testid="not-emergency">
        <p className="font-semibold">{t("knowledge.help.emergency", { number: emergency })}</p>
        <p className="mt-1">{t("knowledge.ask.limits")}</p>
      </div>
      <div className="card mt-6"><KnowledgeAskForm topic={topic} countries={countries} name={p ? `${p.firstName} ${p.lastName}`.trim() : undefined} email={p?.email ?? undefined} /></div>
      <div className="mt-4"><PrivacyNote /></div>
      <div className="mt-6"><KnowledgeDisclaimer t={t} compact /></div>
    </div>
  );
}

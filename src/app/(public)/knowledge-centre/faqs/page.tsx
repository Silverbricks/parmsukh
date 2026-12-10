import Link from "next/link";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { helpCountries, listKnowledgeFaqs } from "@/lib/knowledge-data";
import { plainText } from "@/lib/knowledge-markup";
import { referenceList } from "@/lib/knowledge";
import { ArticleBody, KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { Breadcrumbs, SafetyBanner, jsonLdScript } from "@/components/knowledge/chrome";
import { FaqList } from "@/components/knowledge/faq-list";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("knowledge.faqs.metaTitle"), description: t("knowledge.faqs.metaDescription") };
}

export default async function KnowledgeFaqs() {
  const [t, faqs, locale] = await Promise.all([getT(), listKnowledgeFaqs(), getLocale()]);
  const countries = await helpCountries(LOCALES[locale].intl);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: plainText(f.answer) } })),
  };
  const items = faqs.map((f) => ({
    id: f.id, sort: f.sort, question: f.question, plain: plainText(f.answer),
    answer: (
      <div className="text-sm">
        <ArticleBody body={f.answer} t={t} countries={countries} />
        {f.articleSlug && <Link href={`/knowledge-centre/${f.articleSlug}`} className="mt-2 inline-block font-medium text-forest-700 underline">{t("knowledge.faqs.learnMore")}</Link>}
        {f.references && <details className="mt-2 text-xs text-charcoal-600"><summary className="cursor-pointer">{t("knowledge.faqs.sources")}</summary>
          <ul className="mt-1 list-disc pl-5">{referenceList(f.references).map((r, i) => <li key={i} className="break-words">{r.text}{r.url && <> <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline">{r.url}</a></>}</li>)}</ul></details>}
      </div>
    ),
  }));
  return (
    <div className="container-p max-w-4xl py-8">
      {faqs.length > 0 && jsonLdScript(jsonLd)}
      <Breadcrumbs t={t} base={siteUrl()} items={[{ name: t("knowledge.faqs.title") }]} />
      <h1 className="text-4xl font-semibold">{t("knowledge.faqs.title")}</h1>
      <p className="mt-2 text-charcoal-700">{t("knowledge.faqs.intro")}</p>
      <div className="mt-4"><SafetyBanner t={t} number={countries.find((c) => c.code === "IN")?.emergency ?? "112"} /></div>
      <div className="mt-6"><FaqList items={items} /></div>
      <div className="mt-8 rounded-xl bg-forest-50 p-4">
        <div className="font-semibold">{t("knowledge.hub.askTitle")}</div>
        <p className="mt-1 text-sm text-charcoal-700">{t("knowledge.hub.askText")}</p>
        <Link href="/knowledge-centre/ask-parmsukh" className="btn-primary mt-3">{t("knowledge.hub.askButton")}</Link>
      </div>
      <div className="mt-8"><KnowledgeDisclaimer t={t} /></div>
    </div>
  );
}

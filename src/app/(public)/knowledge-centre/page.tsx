import Link from "next/link";
import { BookOpen, FlaskConical, HeartPulse, LifeBuoy, MessageCircleQuestion, Pill, ScanText, ShieldCheck, Users } from "lucide-react";
import { getT } from "@/i18n/server";
import { siteUrl } from "@/lib/site";
import { listKnowledgeCategories, listKnowledgeArticles, listKnowledgeFaqs, searchKnowledge } from "@/lib/knowledge-data";
import { Inl, KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { Breadcrumbs, SafetyBanner } from "@/components/knowledge/chrome";
import { parseInline } from "@/lib/knowledge-markup";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("knowledge.hub.metaTitle"), description: t("knowledge.hub.metaDescription") };
}

const CAT_ICON: Record<string, typeof BookOpen> = { understanding: BookOpen, medicines: Pill, evidence: FlaskConical, safety: ShieldCheck, "life-stages": Users, "getting-help": LifeBuoy };
const TRUSTED = ["NHMRC (Australia)", "NHS (United Kingdom)", "NCCIH (United States)", "healthdirect Australia", "TGA (Australia)", "CDSCO and Ministry of AYUSH (India)", "WHO"];

export default async function KnowledgeHub({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").slice(0, 100).trim();
  const [t, cats, articles, faqs, results] = await Promise.all([getT(), listKnowledgeCategories(), listKnowledgeArticles(), listKnowledgeFaqs(), q ? searchKnowledge(q) : null]);
  const byCat = (id: string) => articles.filter((a) => a.category.id === id);
  return (
    <div className="container-p max-w-6xl py-8">
      <Breadcrumbs t={t} items={[]} base={siteUrl()} />
      <section className="rounded-2xl bg-forest-800 px-5 py-10 text-ivory-50 sm:px-10" data-testid="knowledge-hero">
        <div className="text-sm font-medium uppercase tracking-wide text-gold-300">{t("knowledge.hub.eyebrow")}</div>
        <h1 className="mt-2 text-4xl font-semibold text-ivory-50 sm:text-5xl">{t("knowledge.hub.title")}</h1>
        <p className="mt-4 max-w-3xl text-ivory-100">{t("knowledge.hub.intro")}</p>
        <p className="mt-4 font-serif text-lg italic text-gold-300">{t("knowledge.guiding")}</p>
        <form action="/knowledge-centre" method="get" role="search" className="mt-6 flex max-w-2xl flex-col gap-2 sm:flex-row">
          <label htmlFor="kc-q" className="sr-only">{t("knowledge.hub.searchLabel")}</label>
          <input id="kc-q" name="q" defaultValue={q} maxLength={100} className="input flex-1" placeholder={t("knowledge.hub.searchPlaceholder")} />
          <button className="btn bg-gold-500 font-semibold text-charcoal-900 hover:bg-gold-300" type="submit">{t("knowledge.hub.searchButton")}</button>
        </form>
      </section>

      <div className="mt-6"><SafetyBanner t={t} /></div>

      {results && (
        <section className="mt-8" data-testid="knowledge-results" aria-live="polite">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl font-semibold">{t("knowledge.hub.resultsFor", { q })}</h2>
            <Link href="/knowledge-centre" className="text-sm text-forest-700 underline">{t("knowledge.hub.clearSearch")}</Link>
          </div>
          {results.articles.length + results.faqs.length === 0 ? <p className="mt-3 text-charcoal-700">{t("knowledge.hub.noResults", { q })}</p> : (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {results.articles.map((a) => (
                <Link key={a.id} href={`/knowledge-centre/${a.slug}`} className="card hover:border-forest-300">
                  <div className="text-xs uppercase tracking-wide text-gold-600">{a.category.name}</div>
                  <div className="mt-1 font-semibold text-forest-900">{a.title}</div>
                  <p className="mt-1 text-sm text-charcoal-700">{a.summary}</p>
                </Link>
              ))}
              {results.faqs.map((f) => (
                <Link key={f.id} href={`/knowledge-centre/faqs#faq-${f.sort}`} className="card hover:border-forest-300">
                  <div className="text-xs uppercase tracking-wide text-gold-600">{t("knowledge.faqs.title")}</div>
                  <div className="mt-1 font-semibold text-forest-900">{f.question}</div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="mt-10" aria-labelledby="topics">
        <h2 id="topics" className="text-3xl font-semibold">{t("knowledge.hub.topicsTitle")}</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-testid="topic-cards">
          {cats.filter((c) => byCat(c.id).length > 0).map((c) => {
            const Icon = CAT_ICON[c.slug] ?? BookOpen;
            const list = byCat(c.id);
            return (
              <article key={c.id} className="card flex flex-col" id={`topic-${c.slug}`}>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest-50 text-forest-700" aria-hidden="true"><Icon size={20} /></span>
                  <h3 className="text-lg font-semibold text-forest-900">{c.name}</h3>
                </div>
                <p className="mt-2 text-sm text-charcoal-700">{c.description}</p>
                <ul className="mt-3 space-y-1 text-sm">
                  {list.map((a) => <li key={a.id}><Link href={`/knowledge-centre/${a.slug}`} className="text-forest-700 underline-offset-2 hover:underline">{a.title}</Link></li>)}
                </ul>
                <div className="mt-auto pt-3 text-xs text-charcoal-500">{t("knowledge.hub.articles", { n: list.length })}</div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        <div className="card border-gold-300 bg-ivory-50">
          <h2 className="flex items-center gap-2 text-xl font-semibold"><BookOpen size={20} aria-hidden="true" />{t("knowledge.hub.traditionalTitle")}</h2>
          <p className="mt-2 text-sm text-charcoal-700">{t("knowledge.hub.traditionalText")}</p>
          <Link href="/knowledge-centre/how-homoeopathy-works" className="mt-3 inline-block text-sm font-medium text-forest-700 underline">{t("knowledge.hub.readMore")}</Link>
        </div>
        <div className="card">
          <h2 className="flex items-center gap-2 text-xl font-semibold"><Pill size={20} aria-hidden="true" />{t("knowledge.hub.medicinesTitle")}</h2>
          <p className="mt-2 text-sm text-charcoal-700">{t("knowledge.hub.medicinesText")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/knowledge-centre/homoeopathic-medicines" className="btn-outline">{t("knowledge.hub.readMore")}</Link>
            <Link href="/knowledge-centre/understand-your-medicine-label" className="btn-outline"><ScanText size={16} aria-hidden="true" />{t("knowledge.label.title")}</Link>
          </div>
        </div>
        <div className="card border-red-200 bg-red-50">
          <h2 className="flex items-center gap-2 text-xl font-semibold text-red-900"><HeartPulse size={20} aria-hidden="true" />{t("knowledge.hub.safetyTitle")}</h2>
          <p className="mt-2 text-sm text-red-900">{t("knowledge.hub.safetyText")}</p>
          <Link href="/knowledge-centre/when-to-contact-a-doctor" className="btn mt-3 bg-red-700 text-white hover:bg-red-800">{t("knowledge.help.button")}</Link>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="mt-10" aria-labelledby="faq-teaser">
          <h2 id="faq-teaser" className="text-3xl font-semibold">{t("knowledge.hub.faqTitle")}</h2>
          <p className="mt-1 text-charcoal-700">{t("knowledge.hub.faqText")}</p>
          <div className="mt-4 divide-y divide-ivory-200 rounded-xl border border-ivory-200 bg-white">
            {faqs.slice(0, 5).map((f) => (
              <details key={f.id} className="group p-4">
                <summary className="cursor-pointer list-none font-medium text-forest-900 marker:hidden">{f.question}</summary>
                <div className="mt-2 text-sm text-charcoal-700"><Inl items={parseInline(f.answer.split("\n\n")[0])} /></div>
              </details>
            ))}
          </div>
          <Link href="/knowledge-centre/faqs" className="btn-outline mt-4">{t("knowledge.hub.faqLink")}</Link>
        </section>
      )}

      <section className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="card bg-forest-50">
          <h2 className="flex items-center gap-2 text-2xl font-semibold"><MessageCircleQuestion size={22} aria-hidden="true" />{t("knowledge.hub.askTitle")}</h2>
          <p className="mt-2 text-charcoal-700">{t("knowledge.hub.askText")}</p>
          <Link href="/knowledge-centre/ask-parmsukh" className="btn-primary mt-4">{t("knowledge.hub.askButton")}</Link>
        </div>
        <div className="card">
          <h2 className="text-2xl font-semibold">{t("knowledge.hub.referencesTitle")}</h2>
          <p className="mt-2 text-sm text-charcoal-700">{t("knowledge.hub.referencesText")}</p>
          <ul className="mt-2 list-disc pl-5 text-sm text-charcoal-700">{TRUSTED.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </section>

      <div className="mt-10"><KnowledgeDisclaimer t={t} /></div>
    </div>
  );
}

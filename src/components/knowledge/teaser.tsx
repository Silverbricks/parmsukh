import Link from "next/link";
import { BookOpen, HeartPulse, MessageCircleQuestion, ScanText } from "lucide-react";
import { getT } from "@/i18n/server";
import { listKnowledgeArticles, listKnowledgeFaqs } from "@/lib/knowledge-data";

/** Knowledge Centre section on the Homoeopathy page: featured articles, safety, FAQs, label tool and Ask PARMSUKH. */
export async function KnowledgeTeaser() {
  const [t, articles, faqs] = await Promise.all([getT(), listKnowledgeArticles(), listKnowledgeFaqs()]);
  const featured = ["about-homoeopathy", "how-homoeopathy-works", "scientific-evidence", "side-effects-and-safety", "potencies-explained", "when-to-contact-a-doctor"]
    .map((s) => articles.find((a) => a.slug === s)).filter((a): a is (typeof articles)[number] => !!a);
  const cards = featured.length ? featured : articles.slice(0, 6);
  return (
    <section className="mt-12 rounded-2xl bg-ivory-50 p-5 sm:p-8" aria-labelledby="kc-teaser" data-testid="knowledge-teaser">
      <div className="text-sm font-medium uppercase tracking-wide text-gold-600">{t("knowledge.hub.eyebrow")}</div>
      <h2 id="kc-teaser" className="mt-1 text-3xl font-semibold">{t("knowledge.hub.title")}</h2>
      <p className="mt-2 max-w-3xl text-charcoal-700">{t("knowledge.hub.intro")}</p>
      <p className="mt-2 font-serif italic text-forest-800">{t("knowledge.guiding")}</p>
      {cards.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((a) => (
            <Link key={a.id} href={`/knowledge-centre/${a.slug}`} className="card flex flex-col hover:border-forest-300">
              <span className="text-xs uppercase tracking-wide text-gold-600">{a.category.name}</span>
              <span className="mt-1 font-semibold text-forest-900">{a.title}</span>
              <span className="mt-1 text-sm text-charcoal-700">{a.summary.length > 140 ? `${a.summary.slice(0, 140)}…` : a.summary}</span>
              <span className="mt-auto pt-2 text-sm font-medium text-forest-700">{t("knowledge.hub.readMore")} →</span>
            </Link>
          ))}
        </div>
      )}
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="card border-red-200 bg-red-50">
          <h3 className="flex items-center gap-2 font-semibold text-red-900"><HeartPulse size={18} aria-hidden="true" />{t("knowledge.hub.safetyTitle")}</h3>
          <p className="mt-1 text-sm text-red-900">{t("knowledge.hub.safetyText")}</p>
          <Link href="/knowledge-centre/when-to-contact-a-doctor" className="btn mt-3 bg-red-700 text-white hover:bg-red-800">{t("knowledge.help.button")}</Link>
        </div>
        <div className="card">
          <h3 className="flex items-center gap-2 font-semibold"><ScanText size={18} aria-hidden="true" />{t("knowledge.label.title")}</h3>
          <p className="mt-1 text-sm text-charcoal-700">{t("knowledge.hub.medicinesText")}</p>
          <Link href="/knowledge-centre/understand-your-medicine-label" className="btn-outline mt-3">{t("knowledge.label.title")}</Link>
        </div>
        <div className="card bg-forest-50">
          <h3 className="flex items-center gap-2 font-semibold"><MessageCircleQuestion size={18} aria-hidden="true" />{t("knowledge.hub.askTitle")}</h3>
          <p className="mt-1 text-sm text-charcoal-700">{t("knowledge.hub.askText")}</p>
          <Link href="/knowledge-centre/ask-parmsukh" className="btn-primary mt-3">{t("knowledge.hub.askButton")}</Link>
        </div>
      </div>
      {faqs.length > 0 && (
        <div className="mt-6">
          <h3 className="text-xl font-semibold">{t("knowledge.hub.faqTitle")}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {faqs.slice(0, 4).map((f) => <li key={f.id}><Link href={`/knowledge-centre/faqs#faq-${f.sort}`} className="text-forest-700 hover:underline">{f.question}</Link></li>)}
          </ul>
        </div>
      )}
      <Link href="/knowledge-centre" className="btn-primary mt-6"><BookOpen size={16} aria-hidden="true" />{t("knowledge.hub.allTopics")}</Link>
    </section>
  );
}

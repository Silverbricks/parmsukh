import Link from "next/link";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { db } from "@/lib/db";
import { DEFAULT_COUNTRY, featureLive } from "@/lib/countries";
import { bookableWhere } from "@/lib/practitioners";
import { SYSTEM_LABELS } from "@/lib/constants";
import { splitCsv } from "@/lib/conditions";
import { siteUrl } from "@/lib/site";
import { fmtDate } from "@/lib/format";
import { ConditionView } from "@/components/condition-view";
import { FeatureOff } from "@/components/feature-off";
import { EnglishOnlyNote } from "@/components/english-only";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { contentSelect, localizeRow, localizeRows } from "@/lib/content-i18n";
import { locateKnowledgeArticle } from "@/lib/knowledge-data";
import { KnowledgeArticleView, knowledgeArticleMetadata } from "@/components/knowledge/article-page";
import { conditionCategoryHref } from "@/lib/url-map";
import { anatomyForCondition } from "@/lib/anatomy";

export const dynamic = "force-dynamic";

const published = async (slug: string) => {
  const c = await db.healthCondition.findFirst({ where: { slug, status: "PUBLISHED" } });
  return c ? localizeRow("condition", c) : null;
};

// No page-level `alternates`: the root layout sets the canonical and hreflang links for the current language.
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = await published(slug);
  if (!c) {
    const k = await locateKnowledgeArticle(slug);
    if (k?.system === "MENS_HEALTH") return knowledgeArticleMetadata("MENS_HEALTH", slug);
    return { title: (await getT())("conditions.page.notFound") };
  }
  const description = c.seoDescription || c.summary.slice(0, 155);
  return { title: c.seoTitle || c.name, description, openGraph: { title: c.seoTitle || c.name, description, type: "article" } };
}

export default async function ConditionPage({ params }: { params: Promise<{ slug: string }> }) {
  const t = await getT();
  if (!(await featureLive(DEFAULT_COUNTRY, "libraryEnabled"))) return <FeatureOff title={t("conditions.list.featureTitle")} what={t("conditions.list.featureWhat")} />;
  const { slug } = await params;
  const c = await published(slug);
  if (!c) {
    // Men's Health condition pages share this address (URL SRS). Slugs never collide: the CMS refuses a duplicate.
    const k = await locateKnowledgeArticle(slug);
    if (!k) notFound();
    if (k.href !== `/conditions/${slug}`) permanentRedirect(k.href);
    return <KnowledgeArticleView system={k.system} slug={slug} />;
  }
  const systems = splitCsv(c.practitionerSystems);
  const slugs = splitCsv(c.relatedEntries);
  const [practitioners, entries, locale, reviewer, anatomy] = await Promise.all([
    systems.length ? db.doctor.findMany({ where: bookableWhere(), include: { user: { select: { name: true } } }, take: 20 }) : Promise.resolve([]),
    slugs.length ? db.libraryEntry.findMany({ where: { slug: { in: slugs }, status: "PUBLISHED" }, select: contentSelect("library", { slug: true }) }).then((r) => localizeRows("library", r)) : Promise.resolve([]),
    getLocale(),
    c.reviewerId ? db.user.findUnique({ where: { id: c.reviewerId }, select: { name: true } }) : Promise.resolve(null),
    anatomyForCondition(c.slug),
  ]);
  const intl = LOCALES[locale].intl;
  const matching = practitioners.filter((d) => d.systems.split(",").some((s) => systems.includes(s))).slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "MedicalWebPage", name: c.name, url: `${siteUrl()}/conditions/${c.slug}`,
    description: c.seoDescription || c.summary.slice(0, 155), lastReviewed: (c.publishedAt ?? c.updatedAt).toISOString().slice(0, 10),
    about: { "@type": "MedicalCondition", name: c.name }, audience: { "@type": "Patient" },
    inLanguage: c.translated ? LOCALES[locale].hreflang : "en",
  };
  return (
    <div className="container-p grid gap-8 py-10 lg:grid-cols-[1fr_300px]">
      <div className="max-w-3xl">
        <Link href={conditionCategoryHref(c.category)} className="text-sm text-forest-700 underline">{t("conditions.page.back")}</Link>
        <div className="mt-4"><EnglishOnlyNote translated={c.translated} /></div>
        <div className="mt-4"><ConditionView c={c} /></div>
        <p className="mt-6 text-xs text-charcoal-500">{t("conditions.page.reviewed", {
          date: fmtDate((c.publishedAt ?? c.updatedAt).toISOString().slice(0, 10), intl),
          next: c.reviewDue ? t("conditions.page.nextReview", { date: fmtDate(c.reviewDue, intl) }) : "",
          version: c.version,
        })}</p>
        {reviewer?.name && <p className="mt-1 text-xs text-charcoal-500" data-testid="condition-reviewer">{t("conditions.page.reviewedBy", { name: reviewer.name })}</p>}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </div>
      <aside className="space-y-4">
        {matching.length > 0 && (
          <div className="card space-y-3" data-testid="condition-practitioners">
            <h2 className="font-semibold">{t("conditions.page.findPractitioner")}</h2>
            {matching.map((d) => (
              <Link key={d.id} href={`/practitioners/${d.slug}`} className="block rounded-lg border border-ivory-200 p-3 hover:border-forest-400">
                <div className="font-medium">{d.user.name}</div>
                <div className="text-xs text-charcoal-500">{d.systems.split(",").map((s) => t.label("labels.system", s, SYSTEM_LABELS[s] ?? s)).join(" · ")}</div>
              </Link>
            ))}
            <Link href={`/appointments/book?system=${systems[0]}`} className="btn-primary w-full">{t("conditions.page.book")}</Link>
          </div>
        )}
        {anatomy.length > 0 && (
          <div className="card space-y-2" data-testid="condition-anatomy">
            <h2 className="font-semibold">{t("conditions.page.anatomy")}</h2>
            <ul className="space-y-1 text-sm">{anatomy.map((a) => <li key={a.href}><Link className="text-forest-700 underline" href={a.href}>{a.title}</Link></li>)}</ul>
          </div>
        )}
        {entries.length > 0 && (
          <div className="card space-y-2">
            <h2 className="font-semibold">{t("conditions.page.inLibrary")}</h2>
            <ul className="space-y-1 text-sm">{entries.map((e) => <li key={e.slug}><Link className="text-forest-700 underline" href={`/knowledge/${e.slug}`}>{e.title}</Link></li>)}</ul>
          </div>
        )}
        <div className="card space-y-2 text-sm">
          <h2 className="font-semibold">{t("conditions.page.questions")}</h2>
          <p className="text-charcoal-600">{t("conditions.page.questionsText")}</p>
          <Link href="/ask-parmsukh" className="btn-outline w-full">{t("conditions.page.ask")}</Link>
        </div>
      </aside>
    </div>
  );
}

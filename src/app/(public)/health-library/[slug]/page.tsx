import Link from "next/link";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { DEFAULT_COUNTRY, featureLive } from "@/lib/countries";
import { bookableWhere } from "@/lib/practitioners";
import { SYSTEM_LABELS } from "@/lib/constants";
import { CONDITION_CATEGORIES, splitCsv, type ConditionCategory } from "@/lib/conditions";
import { siteUrl } from "@/lib/site";
import { fmtDate } from "@/lib/format";
import { ConditionView } from "@/components/condition-view";
import { ConditionsList } from "@/components/conditions-list";
import { LockedPreview } from "@/components/health-library/locked";
import { FeatureOff } from "@/components/feature-off";
import { EnglishOnlyNote } from "@/components/english-only";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { contentSelect, localizeRow, localizeRows } from "@/lib/content-i18n";
import { locateKnowledgeArticle } from "@/lib/knowledge-data";
import { KnowledgeArticleView, knowledgeArticleMetadata } from "@/components/knowledge/article-page";
import { conditionCategoryFromSlug, conditionCategoryHref, conditionHref } from "@/lib/url-map";
import { anatomyForCondition } from "@/lib/anatomy";
import { liveLinkTargets, publicFormulas, unlockFor } from "@/lib/health-library-data";
import { showsPremium } from "@/lib/health-library";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ slug: string }>; searchParams: Promise<{ q?: string; group?: string; system?: string }> };

const categoryOf = (slug: string) => conditionCategoryFromSlug(slug) as ConditionCategory | null;
const published = async (slug: string) => {
  const c = await db.healthCondition.findFirst({ where: { slug, status: "PUBLISHED" } });
  return c ? localizeRow("condition", c) : null;
};

// No page-level `alternates`: the root layout sets the canonical and hreflang links for the current language.
export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const [t, { slug }, sp] = await Promise.all([getT(), params, searchParams]);
  const cat = categoryOf(slug);
  if (cat) {
    const name = t.label("labels.conditionCategory", cat, CONDITION_CATEGORIES[cat]);
    return { title: name, description: t("healthLibrary.metaDescription"), ...(sp.q || sp.group || sp.system ? { robots: { index: false, follow: true } } : {}) };
  }
  const c = await published(slug);
  if (!c) {
    const k = await locateKnowledgeArticle(slug);
    if (k?.system === "MENS_HEALTH") return knowledgeArticleMetadata("MENS_HEALTH", slug);
    return { title: t("conditions.page.notFound") };
  }
  // Only the free overview is used for search engines and link previews.
  const description = c.seoDescription || c.summary.slice(0, 155);
  return { title: c.seoTitle || c.name, description, openGraph: { title: c.seoTitle || c.name, description, type: "article" } };
}

/** /health-library/{category} lists a category; /health-library/{entry} is one condition (the CMS keeps the two apart). */
export default async function LibrarySlug({ params, searchParams }: P) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const cat = categoryOf(slug);
  if (cat) return <ConditionsList category={cat} q={sp.q} group={sp.group} system={sp.system} />;

  const t = await getT();
  if (!(await featureLive(DEFAULT_COUNTRY, "libraryEnabled"))) return <FeatureOff title={t("conditions.list.featureTitle")} what={t("conditions.list.featureWhat")} />;
  const c = await published(slug);
  if (!c) {
    // Men's Health condition pages kept this address space (URL SRS). Slugs never collide: the CMS refuses a duplicate.
    const k = await locateKnowledgeArticle(slug);
    if (!k) notFound();
    if (k.href !== conditionHref(slug)) permanentRedirect(k.href);
    return <KnowledgeArticleView system={k.system} slug={slug} />;
  }
  // A linked entry stands for its Sexual Health page (owner decision 23 Dec 2026), once that page is public.
  if (c.linkTo) {
    if ((await liveLinkTargets([c.linkTo])).has(c.linkTo)) permanentRedirect(c.linkTo);
    notFound();
  }
  const session = await getSession();
  const systems = splitCsv(c.practitionerSystems);
  const slugs = splitCsv(c.relatedEntries);
  const [unlock, formulas, practitioners, entries, locale, reviewer, anatomy] = await Promise.all([
    unlockFor(c, session),
    publicFormulas(c.id),
    systems.length ? db.doctor.findMany({ where: bookableWhere(), include: { user: { select: { name: true } } }, take: 20 }) : Promise.resolve([]),
    slugs.length ? db.libraryEntry.findMany({ where: { slug: { in: slugs }, status: "PUBLISHED" }, select: contentSelect("library", { slug: true }) }).then((r) => localizeRows("library", r)) : Promise.resolve([]),
    getLocale(),
    c.reviewerId ? db.user.findUnique({ where: { id: c.reviewerId }, select: { name: true } }) : Promise.resolve(null),
    anatomyForCondition(c.slug),
  ]);
  const intl = LOCALES[locale].intl;
  const v = (k: string) => t(`conditions.view.${k}`);
  // Names of the locked sections (never their text), for the preview.
  const lockedSections = [
    c.selfCare && v("selfCare"), c.prevention && v("prevention"), c.premiumGuide && t("healthLibrary.completeGuide"),
    c.homoeopathyInfo && v("homoeopathy"), c.ayurvedaInfo && v("ayurveda"), c.herbalInfo && v("herbal"), (c.naturalApproaches && !c.homoeopathyInfo && !c.ayurvedaInfo && !c.herbalInfo) && v("natural"),
    formulas.length > 0 && t("healthLibrary.formulas.title"),
  ].filter((x): x is string => !!x);
  const path = conditionHref(c.slug);
  const matching = practitioners.filter((d) => d.systems.split(",").some((s) => systems.includes(s))).slice(0, 4);
  const premium = showsPremium(unlock);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "MedicalWebPage", name: c.name, url: `${siteUrl()}${path}`,
    description: c.seoDescription || c.summary.slice(0, 155), lastReviewed: (c.publishedAt ?? c.updatedAt).toISOString().slice(0, 10),
    about: { "@type": "MedicalCondition", name: c.name }, audience: { "@type": "Patient" },
    inLanguage: c.translated ? LOCALES[locale].hreflang : "en",
  };
  const jump = (href: string, label: string, testid: string, primary = false) => <a href={href} className={primary ? "btn-primary" : "btn-outline"} data-testid={testid}>{label}</a>;
  return (
    <div className="container-p grid gap-8 py-10 lg:grid-cols-[1fr_300px]">
      <div className="max-w-3xl">
        <Link href={conditionCategoryHref(c.category)} className="text-sm text-forest-700 underline">{t("conditions.page.back")}</Link>
        <div className="mt-4"><EnglishOnlyNote translated={c.translated} /></div>
        <nav className="mt-4 flex flex-wrap gap-2 text-sm" aria-label={t("healthLibrary.jump.label")} data-testid="library-actions">
          {jump("#overview", t("healthLibrary.jump.free"), "jump-free")}
          {c.access === "PREMIUM" && unlock !== "HIDDEN" && jump("#premium", premium ? t("healthLibrary.jump.guide") : t("healthLibrary.jump.unlock"), "jump-unlock", !premium)}
          {premium && c.homoeopathyInfo && jump("#homoeopathy", t("healthLibrary.jump.homoeopathy"), "jump-homoeopathy")}
          {premium && c.ayurvedaInfo && jump("#ayurveda", t("healthLibrary.jump.ayurveda"), "jump-ayurveda")}
          {jump("#precautions", t("healthLibrary.jump.precautions"), "jump-precautions")}
          <Link href={systems[0] ? `/appointments/book?system=${systems[0]}` : "/find-care/practitioners"} className="btn-gold" data-testid="jump-consult">{t("healthLibrary.jump.consult")}</Link>
        </nav>
        <div className="mt-6">
          <ConditionView c={c} unlock={unlock} formulas={formulas}
            locked={unlock === "LOCKED" ? <LockedPreview c={c} sections={lockedSections} session={session} path={path} /> : undefined} />
        </div>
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

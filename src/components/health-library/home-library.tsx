import Link from "next/link";
import { db } from "@/lib/db";
import { CONDITION_CATEGORIES, type ConditionCategory } from "@/lib/conditions";
import { liveLinkTargets } from "@/lib/health-library-data";
import { LIBRARY_PATH, conditionCategoryHref, entryHref } from "@/lib/url-map";
import { contentSelect, localizeRows } from "@/lib/content-i18n";
import { getT } from "@/i18n/server";

/** Popular topics while no entry is featured (owner's homepage design: kidney, men's, thyroid/metabolic, digestive). */
const DEFAULT_TOPICS: ConditionCategory[] = ["KIDNEY_URINARY", "MENS", "HEART_METABOLIC", "DIGESTIVE"];

/**
 * "Discover Natural Health" (owner request §7), inside the homepage health hub: popular topics (entries a site manager
 * featured, once published; otherwise the main categories) and the premium library invitation.
 */
export async function HomeLibrary() {
  const t = await getT();
  const featured = await db.healthCondition.findMany({ where: { featured: true, status: "PUBLISHED" }, select: contentSelect("condition", { slug: true, linkTo: true, category: true }), orderBy: { name: "asc" }, take: 8 });
  const live = await liveLinkTargets(featured.map((c) => c.linkTo).filter(Boolean));
  const topics = (await localizeRows("condition", featured.filter((c) => !c.linkTo || live.has(c.linkTo)))).slice(0, 4);
  const cards = topics.length
    ? topics.map((c) => ({ href: entryHref(c), title: c.name }))
    : DEFAULT_TOPICS.map((k) => ({ href: conditionCategoryHref(k), title: t.label("labels.conditionCategory", k, CONDITION_CATEGORIES[k]) }));
  return (
    <div className="space-y-4" data-testid="home-library">
      <div>
        <h2 className="font-serif text-2xl text-ivory-50">{t("healthLibrary.home.title")}</h2>
        <p className="mt-1 text-sm text-ivory-100/90">{t("healthLibrary.home.text")}</p>
      </div>
      <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">{t("healthLibrary.home.popular")}</div>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <li key={c.href}><Link href={c.href} className="flex h-full flex-col justify-between rounded-xl border border-forest-600 bg-forest-700/40 p-3 text-ivory-50 hover:bg-forest-700">
            <span className="font-medium">{c.title}</span><span className="mt-2 text-xs text-gold-300">{t("healthLibrary.home.explore")} →</span>
          </Link></li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold-300/60 bg-forest-900/50 p-4">
        <div><div className="font-semibold text-gold-300">{t("healthLibrary.home.premiumTitle")}</div><p className="text-sm text-ivory-100/90">{t("healthLibrary.home.premiumText")}</p></div>
        <Link href={LIBRARY_PATH} className="btn-gold" data-testid="home-library-cta">{t("healthLibrary.home.premiumCta")}</Link>
      </div>
    </div>
  );
}

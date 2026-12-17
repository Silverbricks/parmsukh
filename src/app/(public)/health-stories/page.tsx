import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, CLASSIFICATIONS, publicStories, storiesPublic } from "@/lib/stories";
import { fmtDate } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { FilterChip, PAGE_CLASS, PageHero } from "@/components/page-hero";
import { PrivacyPromise } from "@/components/privacy-note";
import { ClassBadge, Statement, StoryButtons } from "./parts";

export const dynamic = "force-dynamic";
const PER_PAGE = 12;
type P = { searchParams: Promise<{ cat?: string; type?: string; q?: string; page?: string }> };

export async function generateMetadata({ searchParams }: P) {
  const [t, sp] = await Promise.all([getT(), searchParams]);
  const filtered = !!(sp.cat || sp.type || sp.q || (sp.page && sp.page !== "1"));
  return { title: t("stories.meta.title"), description: t("stories.meta.description"), ...(filtered ? { robots: { index: false, follow: true } } : {}) };
}

/**
 * Health Stories (Master Development Command §2). Hidden (404) until the Super Admin switches the section on after the
 * owner's legal approval. Lists only live stories that pass every consent and review rule at the moment of reading.
 * The empty state is real: nothing is seeded or invented.
 */
export default async function HealthStories({ searchParams }: P) {
  if (!(await storiesPublic())) notFound();
  const [t, sp, locale] = await Promise.all([getT(), searchParams, getLocale()]);
  const cat = (CATEGORIES as readonly string[]).includes(sp.cat ?? "") ? sp.cat : undefined;
  const type = (CLASSIFICATIONS as readonly string[]).includes(sp.type ?? "") ? sp.type : undefined;
  const q = (sp.q ?? "").slice(0, 80);
  const [all, any] = await Promise.all([publicStories({ category: cat, classification: type, q }), publicStories().then((r) => r.length > 0)]);
  const pages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(sp.page) || 1));
  const rows = all.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const intl = LOCALES[locale].intl;
  const href = (o: Record<string, string | undefined>) => {
    const u = new URLSearchParams(Object.entries({ cat, type, q: q || undefined, ...o }).filter(([, v]) => v) as [string, string][]);
    const s = u.toString();
    return `/health-stories${s ? `?${s}` : ""}`;
  };
  return (
    <div className={PAGE_CLASS}>
      <PageHero section="knowledge" title={t("stories.hero.title")} eyebrow={t("stories.hero.eyebrow")} intro={t("stories.hero.intro")} testid="stories-hero">
        <StoryButtons t={t} />
      </PageHero>

      {!any ? (
        <section className="card mt-6 text-center" data-testid="stories-empty">
          <h2 className="text-xl font-semibold">{t("stories.list.emptyTitle")}</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-charcoal-600">{t("stories.list.empty")}</p>
        </section>
      ) : (
        <>
          <form className="mt-6 flex flex-wrap items-end gap-3" action="/health-stories" data-testid="stories-filter">
            <label className="block"><span className="label">{t("stories.list.search")}</span><input className="input" name="q" defaultValue={q} maxLength={80} /></label>
            <label className="block"><span className="label">{t("stories.list.allTypes")}</span>
              <select className="input" name="type" defaultValue={type ?? ""}>
                <option value="">{t("stories.list.allTypes")}</option>
                {CLASSIFICATIONS.map((c) => <option key={c} value={c}>{t(`stories.class.${c}`)}</option>)}
              </select>
            </label>
            {cat && <input type="hidden" name="cat" value={cat} />}
            <button className="btn-primary btn-sm" type="submit">{t("stories.list.filter")}</button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2" data-testid="stories-categories">
            <FilterChip href={href({ cat: undefined, page: undefined })} on={!cat}>{t("stories.list.allCategories")}</FilterChip>
            {CATEGORIES.map((c) => <FilterChip key={c} href={href({ cat: c, page: undefined })} on={cat === c}>{t(`stories.cat.${c}`)}</FilterChip>)}
          </div>
          {!rows.length ? <p className="mt-6 text-charcoal-600" data-testid="stories-nomatch">{t("stories.list.noMatch")}</p> : (
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="stories-list">
              {rows.map((s) => (
                <li key={s.slug} className="card flex flex-col" data-testid="story-card">
                  <div className="flex flex-wrap items-center gap-2"><ClassBadge t={t} c={s.classification} /><span className="text-xs text-charcoal-500">{t(`stories.cat.${s.category}`)}</span></div>
                  <h2 className="mt-2 text-lg font-semibold"><Link href={`/health-stories/${s.slug}`}>{s.title}</Link></h2>
                  <p className="mt-1 flex-1 text-sm text-charcoal-700">{s.summary}</p>
                  <div className="mt-3 flex items-center justify-between text-xs text-charcoal-500">
                    <span>{s.publishedAt ? t("stories.detail.published", { date: fmtDate(s.publishedAt, intl) }) : ""}</span>
                    <Link href={`/health-stories/${s.slug}`} className="font-medium text-forest-700 underline">{t("stories.list.read")}</Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {pages > 1 && (
            <nav className="mt-6 flex items-center justify-center gap-3 text-sm" aria-label={t("stories.list.title")} data-testid="stories-pages">
              {page > 1 && <Link href={href({ page: String(page - 1) })} className="btn-outline btn-sm">{t("stories.list.prev")}</Link>}
              <span>{t("stories.list.page", { page, pages })}</span>
              {page < pages && <Link href={href({ page: String(page + 1) })} className="btn-outline btn-sm">{t("stories.list.next")}</Link>}
            </nav>
          )}
        </>
      )}

      <Statement t={t} />
      <div className="mt-6"><PrivacyPromise /></div>
    </div>
  );
}

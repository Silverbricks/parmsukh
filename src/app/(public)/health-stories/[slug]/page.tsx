import Link from "next/link";
import { notFound } from "next/navigation";
import { publicStory, storiesPublic } from "@/lib/stories";
import { fmtDate } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { PageHero } from "@/components/page-hero";
import { ClassBadge, paragraphs } from "../parts";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P) {
  const { slug } = await params;
  const s = (await storiesPublic()) ? await publicStory(slug) : null;
  if (!s) return { robots: { index: false, follow: false } };
  return { title: s.seoTitle || s.title, description: s.seoDescription || s.summary, alternates: { canonical: `${siteUrl()}/health-stories/${slug}` } };
}

/** One published story: only the approved public copy and approved media; its classification is always visible. */
export default async function HealthStory({ params }: P) {
  if (!(await storiesPublic())) notFound();
  const { slug } = await params;
  const s = await publicStory(slug);
  if (!s) notFound();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const who = s.classification === "GENUINE_REAL_NAME" ? t("stories.detail.real", { name: s.displayName })
    : s.classification === "GENUINE_ANONYMOUS" ? t("stories.detail.anonymous")
    : s.displayName ? t("stories.detail.fictional", { name: s.displayName, place: s.displayPlace }) : "";
  return (
    <div className="container-p max-w-3xl py-8">
      <PageHero section="knowledge" trail={[{ name: t("stories.list.title"), href: "/health-stories" }]} title={s.title} testid="story-hero" />
      <article className="mt-6" data-testid="story-article">
        <div className="flex flex-wrap items-center gap-2"><ClassBadge t={t} c={s.classification} /><span className="text-sm text-charcoal-600">{t(`stories.cat.${s.category}`)}</span></div>
        <p className="mt-2 rounded-lg bg-ivory-100 p-3 text-sm text-charcoal-700" data-testid="story-class-hint">{t(`stories.classHint.${s.classification}`)}</p>
        {who && <p className="mt-3 text-sm font-medium text-charcoal-800" data-testid="story-attribution">{who}</p>}
        {s.publishedAt && <p className="text-xs text-charcoal-500">{t("stories.detail.published", { date: fmtDate(s.publishedAt, LOCALES[locale].intl) })}</p>}
        {s.summary && <p className="mt-4 text-lg text-charcoal-800">{s.summary}</p>}
        <div className="prose mt-4 max-w-none">{paragraphs(s.body).map((p, i) => <p key={i} className="mt-3 whitespace-pre-line">{p}</p>)}</div>
        {s.media.length > 0 && (
          <section className="mt-6" data-testid="story-media">
            <h2 className="text-lg font-semibold">{t("stories.detail.media")}</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {s.media.map((m) => m.kind === "PHOTO" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <figure key={m.id}><img src={`/api/stories/media/${m.id}`} alt={m.caption} className="rounded-lg" loading="lazy" />{m.caption && <figcaption className="mt-1 text-xs text-charcoal-600">{m.caption}</figcaption>}</figure>
              ) : m.kind === "VIDEO" ? (
                <figure key={m.id}><video src={`/api/stories/media/${m.id}`} controls preload="none" className="w-full rounded-lg" />{m.caption && <figcaption className="mt-1 text-xs text-charcoal-600">{m.caption}</figcaption>}</figure>
              ) : (
                <a key={m.id} href={`/api/stories/media/${m.id}`} className="card text-sm underline">{m.caption || t("stories.detail.media")}</a>
              ))}
            </div>
          </section>
        )}
        <p className="mt-8 rounded-lg border border-gold-300 bg-gold-100 p-4 text-sm text-charcoal-800" data-testid="story-disclaimer">{t("stories.detail.disclaimer")}</p>
        <div className="mt-6 flex flex-wrap gap-3 text-sm">
          <Link href="/health-stories" className="btn-outline btn-sm">{t("stories.detail.back")}</Link>
          <Link href={`/health-stories/privacy?story=${s.slug}`} className="btn-outline btn-sm" data-testid="story-correct">{t("stories.detail.correct")}</Link>
        </div>
      </article>
    </div>
  );
}

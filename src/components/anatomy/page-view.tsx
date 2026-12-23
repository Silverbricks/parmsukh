import Link from "next/link";
import { getT, getLocale } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { fmtDate } from "@/lib/format";
import { PAGE_CLASS, PageHero } from "@/components/page-hero";
import { anatomyHref, ANATOMY_SYSTEMS, parseBody, parseParts } from "@/lib/anatomy-rules";
import { conditionCategoryHref } from "@/lib/url-map";
import type { anatomyPage } from "@/lib/anatomy";
import { AnatomyDiagram } from "./diagram";

type Data = NonNullable<Awaited<ReturnType<typeof anatomyPage>>>;

/** Education-only note shown on every anatomy page (no diagnosis, no treatment). */
export async function AnatomyNote() {
  const t = await getT();
  return <p role="note" className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950" data-testid="anatomy-note">{t("anatomy.note")}</p>;
}

/** A published body system or organ page (Anatomy SRS §4). */
export async function AnatomyPageView({ data }: { data: Data }) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const { page, diagrams, organs, conditions, articles, system } = data;
  const sys = ANATOMY_SYSTEMS.find((s) => s.slug === page.system);
  const trail = [{ name: t("anatomy.title"), href: "/anatomy" }, ...(system ? [{ name: system.title, href: anatomyHref(system) }] : [])];
  const parts = parseParts(page.parts);
  return (
    <div className={PAGE_CLASS}>
      <PageHero section="knowledge" trail={trail} title={page.title} intro={page.summary} eyebrow={t(page.kind === "SYSTEM" ? "anatomy.eyebrowSystem" : "anatomy.eyebrowPart")} testid="anatomy-hero" />
      {!page.translated && locale !== "en" && <p className="mt-3 text-sm text-charcoal-600">{t("anatomy.englishOnly")}</p>}
      <div className="mt-4"><AnatomyNote /></div>
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-6">
          {diagrams.length ? diagrams.map((d) => <AnatomyDiagram key={d.id} d={d} src={`/api/anatomy/diagrams/${d.id}`} />) : (
            <p className="card text-sm text-charcoal-700" data-testid="no-diagram">{t("anatomy.noDiagram")}</p>
          )}
          <article className="prose-p:my-2 space-y-3 text-charcoal-800" data-testid="anatomy-body">
            {parseBody(page.body).map((b, i) => ("h" in b ? <h2 key={i} className="pt-2 text-xl font-semibold">{b.h}</h2> : <p key={i}>{b.p}</p>))}
          </article>
          {parts.length > 0 && (
            <section className="card" aria-labelledby="parts-title" data-testid="anatomy-parts">
              <h2 id="parts-title" className="section-title">{t("anatomy.parts")}</h2>
              <dl className="mt-2 grid gap-2 sm:grid-cols-2">
                {parts.map((p) => <div key={p.label}><dt className="font-semibold">{p.label}</dt>{p.text && <dd className="text-sm text-charcoal-700">{p.text}</dd>}</div>)}
              </dl>
            </section>
          )}
          {organs.length > 0 && (
            <section aria-labelledby="organs-title" data-testid="anatomy-organs">
              <h2 id="organs-title" className="section-title">{t("anatomy.organs")}</h2>
              <ul className="mt-2 grid gap-3 sm:grid-cols-2">
                {organs.map((o) => <li key={o.id}><Link href={anatomyHref(o)} className="card block hover:border-forest-400"><b>{o.title}</b><span className="mt-1 block text-sm text-charcoal-700">{o.summary}</span></Link></li>)}
              </ul>
            </section>
          )}
        </div>
        <aside className="min-w-0 space-y-4 break-words text-sm">
          {(conditions.length > 0 || sys) && (
            <section className="card" data-testid="anatomy-conditions">
              <h2 className="font-semibold">{t("anatomy.related")}</h2>
              <ul className="mt-2 space-y-1">
                {conditions.map((c) => <li key={c.slug}><Link className="text-forest-800 underline" href={`/health-library/${c.slug}`}>{c.name}</Link></li>)}
              </ul>
              {sys && <Link className="mt-2 inline-block text-forest-800 underline" href={conditionCategoryHref(sys.category)}>{t("anatomy.moreConditions")}</Link>}
            </section>
          )}
          {articles.length > 0 && (
            <section className="card">
              <h2 className="font-semibold">{t("anatomy.articles")}</h2>
              <ul className="mt-2 space-y-1">{articles.map((a) => <li key={a.href}><Link className="text-forest-800 underline" href={a.href}>{a.title}</Link></li>)}</ul>
            </section>
          )}
          <section className="card" data-testid="anatomy-sources">
            <h2 className="font-semibold">{t("anatomy.sources")}</h2>
            <ul className="mt-2 space-y-1 break-words text-charcoal-700">{page.sources.split("\n").filter(Boolean).map((s) => <li key={s}>{s}</li>)}</ul>
            {page.reviewerName && page.reviewedAt && (
              <p className="mt-3 text-xs text-charcoal-600" data-testid="anatomy-reviewed">{t("anatomy.reviewed", { name: page.reviewerName, date: fmtDate(page.reviewedAt, LOCALES[locale].intl) })}</p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

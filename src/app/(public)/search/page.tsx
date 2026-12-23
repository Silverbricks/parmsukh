import Link from "next/link";
import { BookOpen, HeartPulse, Search as SearchIcon, ShoppingBag, Stethoscope } from "lucide-react";
import { db } from "@/lib/db";
import { DEFAULT_COUNTRY } from "@/lib/countries";
import { CONDITION_CATEGORIES, type ConditionCategory } from "@/lib/conditions";
import { LIBRARY_SYSTEMS, type LibrarySystem } from "@/lib/library";
import { bookableWhere } from "@/lib/practitioners";
import { listProducts } from "@/lib/store";
import { ProductCard } from "@/components/product-card";
import { getT } from "@/i18n/server";
import { contentSelect, localizeRows, translatedMatches } from "@/lib/content-i18n";
import { Rich } from "@/i18n/rich";
import { entryHref } from "@/lib/url-map";

export const dynamic = "force-dynamic";
// Search results are personal: keep them out of search engines.
export async function generateMetadata() {
  const t = await getT();
  return { title: t("search.title"), robots: { index: false, follow: true } };
}

const TAKE = 8;

export default async function SiteSearch({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const t = await getT();
  const link = (href: string) => function RichLink(s: string) { return <Link href={href} className="underline">{s}</Link>; };
  const q = (await searchParams).q?.trim().slice(0, 80) ?? "";
  const country = await db.country.findUnique({ where: { code: DEFAULT_COUNTRY } });
  const live = (f: "libraryEnabled" | "storeEnabled" | "equipmentEnabled") => !!country?.enabled && !!country[f];
  const has = q.length >= 2;

  // Searches the English and, for Hindi/Punjabi visitors, the approved translations too.
  const [trConditions, trEntries] = has ? await Promise.all([translatedMatches("condition", q), translatedMatches("library", q)]) : [[], []];
  const [conditions, entries, practitioners, natural, equipment] = has ? await Promise.all([
    live("libraryEnabled") ? db.healthCondition.findMany({
      where: { status: "PUBLISHED", linkTo: "", OR: [{ name: { contains: q } }, { altNames: { contains: q } }, { summary: { contains: q } }, { symptoms: { contains: q } }, { id: { in: trConditions } }] },
      select: contentSelect("condition", { slug: true, category: true }), orderBy: { name: "asc" }, take: TAKE,
    }).then((r) => localizeRows("condition", r)) : [],
    live("libraryEnabled") ? db.libraryEntry.findMany({
      where: { status: "PUBLISHED", OR: [{ title: { contains: q } }, { altNames: { contains: q } }, { summary: { contains: q } }, { id: { in: trEntries } }] },
      select: contentSelect("library", { slug: true, system: true }), orderBy: { title: "asc" }, take: TAKE,
    }).then((r) => localizeRows("library", r)) : [],
    db.doctor.findMany({
      where: { ...bookableWhere(), OR: [{ user: { name: { contains: q } } }, { qualifications: { contains: q } }, { systems: { contains: q.toUpperCase() } }] },
      select: { slug: true, qualifications: true, user: { select: { name: true } } }, take: TAKE,
    }),
    listProducts({ kind: "NATURAL", q }),
    listProducts({ kind: "EQUIPMENT", q }),
  ]) : [[], [], [], [], []];
  const products = [...natural, ...equipment].slice(0, TAKE);
  const total = conditions.length + entries.length + practitioners.length + products.length;

  const Section = ({ icon: I, title, children, testid }: { icon: typeof SearchIcon; title: string; children: React.ReactNode; testid: string }) => (
    <section className="mt-8" data-testid={testid}>
      <h2 className="flex items-center gap-2 text-xl font-semibold"><I size={22} aria-hidden="true" className="text-forest-600" />{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );

  return (
    <div className="container-p max-w-5xl py-10">
      <h1 className="text-4xl font-semibold">{t("search.title")}</h1>
      <form action="/search" role="search" className="mt-4 flex gap-2">
        <input className="input flex-1" name="q" defaultValue={q} maxLength={80} placeholder={t("search.placeholder")} aria-label={t("search.label")} />
        <button className="btn-primary"><SearchIcon size={18} aria-hidden="true" />{t("search.button")}</button>
      </form>
      <p className="mt-2 text-xs text-charcoal-500">{t("search.note")}</p>

      {has && total === 0 && (
        <div className="card mt-8 space-y-2 text-sm" data-testid="search-empty">
          <p>{t("search.noMatch", { q })}</p>
          <p><Rich text={t("search.next")} tags={{ conditions: link("/health-library"), book: link("/appointments/book"), ask: link("/ask-parmsukh") }} /></p>
        </div>
      )}

      {conditions.length > 0 && (
        <Section icon={HeartPulse} title={t("search.sections.hub")} testid="search-conditions">
          <div className="grid gap-3 md:grid-cols-2">{conditions.map((c) => (
            <Link key={c.slug} href={entryHref(c)} className="card block hover:border-forest-400">
              <div className="text-xs uppercase tracking-wide text-charcoal-500">{t.label("labels.conditionCategory", c.category, CONDITION_CATEGORIES[c.category as ConditionCategory])}</div>
              <div className="font-semibold text-forest-800">{c.name}</div>
              <p className="mt-1 line-clamp-2 text-sm text-charcoal-600">{c.summary}</p>
            </Link>))}
          </div>
        </Section>
      )}
      {entries.length > 0 && (
        <Section icon={BookOpen} title={t("search.sections.library")} testid="search-library">
          <div className="grid gap-3 md:grid-cols-2">{entries.map((e) => (
            <Link key={e.slug} href={`/knowledge/${e.slug}`} className="card block hover:border-forest-400">
              <div className="text-xs uppercase tracking-wide text-charcoal-500">{t.label("labels.librarySystem", e.system, LIBRARY_SYSTEMS[e.system as LibrarySystem] ?? e.system)}</div>
              <div className="font-semibold text-forest-800">{e.title}</div>
              <p className="mt-1 line-clamp-2 text-sm text-charcoal-600">{e.summary}</p>
            </Link>))}
          </div>
        </Section>
      )}
      {practitioners.length > 0 && (
        <Section icon={Stethoscope} title={t("search.sections.practitioners")} testid="search-practitioners">
          <ul className="grid gap-3 md:grid-cols-2">{practitioners.map((d) => (
            <li key={d.slug}><Link href={`/practitioners/${d.slug}`} className="card block hover:border-forest-400">
              <div className="font-semibold text-forest-800">{d.user.name}</div>
              <div className="text-xs text-charcoal-500">{d.qualifications}</div>
            </Link></li>))}
          </ul>
        </Section>
      )}
      {products.length > 0 && (
        <Section icon={ShoppingBag} title={t("search.sections.shop")} testid="search-products">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.id} p={p} inStock={p.stock > 0} />)}</div>
        </Section>
      )}
    </div>
  );
}

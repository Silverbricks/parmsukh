import Link from "next/link";
import { listProducts } from "@/lib/store";
import { getT } from "@/i18n/server";
import { ProductCard } from "./product-card";
import { db } from "@/lib/db";
import { localizeRows } from "@/lib/content-i18n";
import { SHOP_SYSTEM_PATHS } from "@/lib/url-map";
import { PAGE_CLASS, PageHero } from "./page-hero";

/**
 * Shared page for a treatment system (/treatments/homoeopathy, /treatments/ayurveda). All text comes from
 * systems.<SYSTEM>.* and systems.disclaimer. It also lists the system's Health Library entries: the old address
 * /library?system=AYURVEDA now lands here (URL SRS row 49).
 */
export async function SystemPage({ system, children }: { system: "AYURVEDA" | "HOMOEOPATHY"; children?: React.ReactNode }) {
  const [t, products, entries] = await Promise.all([
    getT(), listProducts({ system }).then((p) => p.slice(0, 4)),
    db.libraryEntry.findMany({ where: { status: "PUBLISHED", system }, orderBy: { title: "asc" } }).then((r) => localizeRows("library", r)),
  ]);
  const k = (key: string) => t(`systems.${system}.${key}`);
  // One card per action: the sentence and its button together (no info boxes repeating the buttons below them).
  const actions = [
    { text: k("p1"), href: `/appointments/book?system=${system}`, label: k("book"), primary: true },
    { text: k("p2"), href: system === "HOMOEOPATHY" ? "/knowledge/homoeopathy" : entries.length > 0 ? "#sys-library" : "/knowledge/health-library", label: k("library") },
    { text: k("p3"), href: SHOP_SYSTEM_PATHS[system] ?? "/shop", label: k("browse") },
  ];
  return (
    <div className={PAGE_CLASS}>
      <PageHero section="treatments" title={k("title")} intro={<p>{k("intro")}</p>} />
      <div className="mt-8 grid gap-4 md:grid-cols-3" data-testid="system-actions">
        {actions.map((x) => (
          <div key={x.href} className="card flex flex-col">
            <p className="flex-1 text-sm text-charcoal-700">{x.text}</p>
            <Link href={x.href} className={`${x.primary ? "btn-primary" : "btn-outline"} mt-4 self-start`}>{x.label}</Link>
          </div>
        ))}
      </div>
      <p className="mt-6 max-w-3xl text-xs text-charcoal-500">{t("systems.disclaimer")}</p>
      {children}
      {entries.length > 0 && (
        <section className="mt-10" aria-labelledby="sys-library" data-testid="system-library">
          <h2 id="sys-library" className="text-2xl font-semibold">{k("library")}</h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {entries.map((e) => <li key={e.id}><Link href={`/knowledge/${e.slug}`} className="card block h-full hover:border-forest-300"><span className="font-semibold">{e.title}</span><p className="mt-1 line-clamp-2 text-sm text-charcoal-700">{e.summary}</p></Link></li>)}
          </ul>
        </section>
      )}
      {products.length > 0 && (
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} p={p} inStock={p.stock > 0} />)}
        </div>
      )}
    </div>
  );
}

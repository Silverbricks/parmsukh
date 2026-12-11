import Link from "next/link";
import { listProducts } from "@/lib/store";
import { getT } from "@/i18n/server";
import { ProductCard } from "./product-card";
import { db } from "@/lib/db";
import { localizeRows } from "@/lib/content-i18n";
import { SHOP_SYSTEM_PATHS } from "@/lib/url-map";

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
  const points = [k("p1"), k("p2"), k("p3")];
  return (
    <div className="container-p py-12">
      <h1 className="text-4xl font-semibold">{k("title")}</h1>
      <p className="mt-4 max-w-3xl text-charcoal-700">{k("intro")}</p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {points.map((p) => <div key={p} className="card text-sm text-charcoal-700">{p}</div>)}
      </div>
      <div className="mt-8 flex gap-3">
        <Link href={`/appointments/book?system=${system}`} className="btn-primary">{k("book")}</Link>
        {system === "HOMOEOPATHY" && <Link href="/knowledge/homoeopathy" className="btn-outline">{k("library")}</Link>}
        <Link href={SHOP_SYSTEM_PATHS[system] ?? "/shop"} className="btn-outline">{k("browse")}</Link>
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

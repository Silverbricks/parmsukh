import Link from "next/link";
import { db } from "@/lib/db";
import { listProducts } from "@/lib/store";
import { ProductCard } from "@/components/product-card";

import { DEFAULT_COUNTRY, featureLive } from "@/lib/countries";
import { FeatureOff } from "@/components/feature-off";
import { getT } from "@/i18n/server";
import { localizeRows } from "@/lib/content-i18n";
import { Rich } from "@/i18n/rich";

/**
 * Natural products listing (URL SRS): /shop/natural-products, and the system shops /shop/homoeopathic-products,
 * /shop/ayurvedic-products and /shop/herbal-products (base = the page's own address).
 */
export async function storeMetadata() {
  return { title: (await getT())("store.title") };
}

export async function StoreList({ searchParams, base = "/shop/natural-products" }: { searchParams: Promise<{ category?: string; q?: string; system?: string }>; base?: string }) {
  const t = await getT();
  if (!(await featureLive(DEFAULT_COUNTRY, "storeEnabled"))) return <FeatureOff title={t("store.title")} what={t("store.offWhat")} />;
  const sp = await searchParams;
  const [categories, products] = await Promise.all([
    db.category.findMany({ where: { kind: "NATURAL" }, orderBy: { sort: "asc" } }).then((c) => localizeRows("category", c)),
    listProducts({ kind: "NATURAL", category: sp.category, q: sp.q?.slice(0, 80), system: sp.system }),
  ]);
  const active = categories.find((c) => c.slug === sp.category);
  return (
    <div className="container-p py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-semibold">{active?.name ?? t("store.title")}</h1>
          <p className="mt-1 text-sm text-charcoal-500"><Rich text={t("store.intro")} tags={{ link: (c) => <Link href="/shop/health-equipment" className="underline">{c}</Link> }} /></p>
        </div>
        <form className="flex gap-2" action={base}>
          {sp.category && <input type="hidden" name="category" value={sp.category} />}
          <input className="input w-64" name="q" defaultValue={sp.q} placeholder={t("store.searchPlaceholder")} aria-label={t("store.searchPlaceholder")} />
          <button className="btn-primary">{t("common.search")}</button>
        </form>
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-[220px_1fr]">
        <aside className="space-y-1 text-sm">
          <Link href={base} className={`block rounded-md px-3 py-2 ${!sp.category ? "bg-forest-700 text-white" : "hover:bg-forest-50"}`}>{t("store.allProducts")}</Link>
          {categories.map((c) => (
            <Link key={c.id} href={`${base}?category=${c.slug}`} className={`block rounded-md px-3 py-2 ${sp.category === c.slug ? "bg-forest-700 text-white" : "hover:bg-forest-50"}`}>{c.name}</Link>
          ))}
        </aside>
        <div>
          {products.length === 0 ? <p className="text-sm text-charcoal-500">{t("store.noProducts")}</p> : (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {products.map((p) => <ProductCard key={p.id} p={p} inStock={p.stock > 0} />)}
            </div>
          )}
          <p className="mt-8 text-xs text-charcoal-500">{t("store.disclaimer")}</p>
        </div>
      </div>
    </div>
  );
}

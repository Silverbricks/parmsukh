import Link from "next/link";
import { db } from "@/lib/db";
import { listProducts } from "@/lib/store";
import { EQUIPMENT_CATEGORIES, HANDLE_TYPES, SUPPORT_LEVELS } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";

import { DEFAULT_COUNTRY, featureLive } from "@/lib/countries";
import { FeatureOff } from "@/components/feature-off";
import { getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";
import { EQUIPMENT_CATEGORY_PATHS, equipmentCategoryHref } from "@/lib/url-map";
import { ComingSoon, PAGE_CLASS, PageHero } from "@/components/page-hero";

/** Equipment listing (URL SRS): /shop/health-equipment, and /shop/walking-aids and /shop/daily-living-aids for two categories. */
export async function equipmentMetadata() {
  return { title: (await getT())("store.equipment.title") };
}

const int = (v?: string) => { const n = Number(v); return Number.isFinite(n) && n > 0 && n < 1000 ? Math.round(n) : undefined; };

export async function EquipmentStore({ searchParams }: { searchParams: Promise<{ category?: string; height?: string; weight?: string; foldable?: string; support?: string; handle?: string }> }) {
  const t = await getT();
  if (!(await featureLive(DEFAULT_COUNTRY, "equipmentEnabled"))) return <FeatureOff title={t("store.equipment.title")} what={t("store.equipment.offWhat")} />;
  const sp = await searchParams;
  const filters = {
    heightCm: int(sp.height), weightKg: int(sp.weight), foldable: sp.foldable === "1",
    support: sp.support && sp.support in SUPPORT_LEVELS ? sp.support : undefined,
    handle: sp.handle && sp.handle in HANDLE_TYPES ? sp.handle : undefined,
  };
  const [categories, products] = await Promise.all([
    db.category.findMany({ where: { kind: "EQUIPMENT" }, orderBy: { sort: "asc" } }),
    listProducts({ kind: "EQUIPMENT", category: sp.category, equipment: filters }),
  ]);
  // Nothing on sale at all yet: one clear message instead of filters beside an empty grid.
  const empty = products.length === 0 && (await listProducts({ kind: "EQUIPMENT" })).length === 0;
  const active = categories.find((c) => c.slug === sp.category);
  const info = EQUIPMENT_CATEGORIES.find((c) => c.slug === sp.category);
  const mobility = !sp.category || !!info?.mobility;
  const own = sp.category ? EQUIPMENT_CATEGORY_PATHS[sp.category] : undefined;
  return (
    <div className={PAGE_CLASS}>
      <PageHero section="shop" title={active ? t.label("labels.equipmentCategory", active.slug, active.name) : t("store.equipment.title")}
        intro={<p>{info ? t.label("labels.equipmentCategoryText", info.slug, info.description) : t("store.equipment.intro")} {t("store.equipment.checked")}</p>} />
      {empty ? <ComingSoon title={t("store.coming.title")} text={t("store.coming.equipment")} links={[{ href: "/health-guidance", label: t("store.coming.guidance") }, { href: "/shop", label: t("store.coming.shop") }]} /> : (
      <div className="mt-6 grid gap-6 md:grid-cols-[240px_1fr]">
        <aside className="space-y-4 text-sm">
          <div className="space-y-1">
            <Link href="/shop/health-equipment" className={`block rounded-md px-3 py-2 ${!sp.category ? "bg-forest-700 text-white" : "hover:bg-forest-50"}`}>{t("store.equipment.all")}</Link>
            {categories.map((c) => (
              <Link key={c.id} href={equipmentCategoryHref(c.slug)} className={`block rounded-md px-3 py-2 ${sp.category === c.slug ? "bg-forest-700 text-white" : "hover:bg-forest-50"}`}>{t.label("labels.equipmentCategory", c.slug, c.name)}</Link>
            ))}
          </div>
          {mobility && (
            <form className="card space-y-3 p-4" action={own ?? "/shop/health-equipment"} aria-label={t("store.equipment.filterLabel")}>
              {sp.category && !own && <input type="hidden" name="category" value={sp.category} />}
              <div className="font-semibold">{t("store.equipment.fit")}</div>
              <label className="block"><span className="label">{t("store.equipment.height")}</span><input className="input" name="height" type="number" min={100} max={220} defaultValue={sp.height} /></label>
              <label className="block"><span className="label">{t("store.equipment.weight")}</span><input className="input" name="weight" type="number" min={20} max={300} defaultValue={sp.weight} /></label>
              <label className="block"><span className="label">{t("store.equipment.support")}</span>
                <select className="input" name="support" defaultValue={sp.support ?? ""}><option value="">{t("store.equipment.any")}</option>{Object.entries(SUPPORT_LEVELS).map(([k, v]) => <option key={k} value={k}>{t.label("labels.supportLevel", k, v)}</option>)}</select></label>
              <label className="block"><span className="label">{t("store.equipment.handle")}</span>
                <select className="input" name="handle" defaultValue={sp.handle ?? ""}><option value="">{t("store.equipment.any")}</option>{Object.entries(HANDLE_TYPES).filter(([k]) => k !== "NONE").map(([k, v]) => <option key={k} value={k}>{t.label("labels.handleType", k, v)}</option>)}</select></label>
              <label className="flex items-center gap-2"><input type="checkbox" name="foldable" value="1" defaultChecked={filters.foldable} /> {t("store.equipment.foldable")}</label>
              <div className="flex gap-2"><button className="btn-primary btn-sm">{t("store.equipment.apply")}</button><Link href={sp.category ? equipmentCategoryHref(sp.category) : "/shop/health-equipment"} className="btn-ghost btn-sm">{t("store.equipment.clear")}</Link></div>
              <p className="text-xs text-charcoal-500">{t("store.equipment.heightTip")}</p>
            </form>
          )}
        </aside>
        <div>
          {products.length === 0 ? <p className="text-sm text-charcoal-500">{t("store.equipment.none")}</p> : (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {products.map((p) => <ProductCard key={p.id} p={p} inStock={p.stock > 0} />)}
            </div>
          )}
          <p className="mt-8 text-xs text-charcoal-500">
            <Rich text={t("store.equipment.notSure")} tags={{ guidance: (c) => <Link href="/health-guidance" className="underline">{c}</Link>, book: (c) => <Link href="/find-care/practitioners" className="underline">{c}</Link> }} />
            {" "}{t("store.equipment.notSold")}
          </p>
        </div>
      </div>
      )}
    </div>
  );
}

import Link from "next/link";
import { db } from "@/lib/db";
import { listProducts } from "@/lib/store";
import { EQUIPMENT_CATEGORIES, HANDLE_TYPES, SUPPORT_LEVELS } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";

import { DEFAULT_COUNTRY, featureLive } from "@/lib/countries";
import { FeatureOff } from "@/components/feature-off";

export const dynamic = "force-dynamic";
export const metadata = { title: "Equipment Store" };

const int = (v?: string) => { const n = Number(v); return Number.isFinite(n) && n > 0 && n < 1000 ? Math.round(n) : undefined; };

export default async function EquipmentStore({ searchParams }: { searchParams: Promise<{ category?: string; height?: string; weight?: string; foldable?: string; support?: string; handle?: string }> }) {
  if (!(await featureLive(DEFAULT_COUNTRY, "equipmentEnabled"))) return <FeatureOff title="Equipment Store" what="The equipment store" />;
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
  const active = categories.find((c) => c.slug === sp.category);
  const info = EQUIPMENT_CATEGORIES.find((c) => c.slug === sp.category);
  const mobility = !sp.category || !!info?.mobility;
  return (
    <div className="container-p py-10">
      <h1 className="text-4xl font-semibold">{active?.name ?? "Equipment Store"}</h1>
      <p className="mt-1 max-w-3xl text-sm text-charcoal-500">
        {info?.description ?? "Everyday mobility, bathroom, exercise and daily-living products that need no prescription."} Every item is checked for sale eligibility before it is listed.
      </p>
      <div className="mt-6 grid gap-6 md:grid-cols-[240px_1fr]">
        <aside className="space-y-4 text-sm">
          <div className="space-y-1">
            <Link href="/equipment" className={`block rounded-md px-3 py-2 ${!sp.category ? "bg-forest-700 text-white" : "hover:bg-forest-50"}`}>All equipment</Link>
            {categories.map((c) => (
              <Link key={c.id} href={`/equipment?category=${c.slug}`} className={`block rounded-md px-3 py-2 ${sp.category === c.slug ? "bg-forest-700 text-white" : "hover:bg-forest-50"}`}>{c.name}</Link>
            ))}
          </div>
          {mobility && (
            <form className="card space-y-3 p-4" action="/equipment" aria-label="Filter mobility aids">
              {sp.category && <input type="hidden" name="category" value={sp.category} />}
              <div className="font-semibold">Find the right fit</div>
              <label className="block"><span className="label">User height (cm)</span><input className="input" name="height" type="number" min={100} max={220} defaultValue={sp.height} /></label>
              <label className="block"><span className="label">User weight (kg)</span><input className="input" name="weight" type="number" min={20} max={300} defaultValue={sp.weight} /></label>
              <label className="block"><span className="label">Support needed</span>
                <select className="input" name="support" defaultValue={sp.support ?? ""}><option value="">Any</option>{Object.entries(SUPPORT_LEVELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              <label className="block"><span className="label">Handle type</span>
                <select className="input" name="handle" defaultValue={sp.handle ?? ""}><option value="">Any</option>{Object.entries(HANDLE_TYPES).filter(([k]) => k !== "NONE").map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              <label className="flex items-center gap-2"><input type="checkbox" name="foldable" value="1" defaultChecked={filters.foldable} /> Folding only</label>
              <div className="flex gap-2"><button className="btn-primary btn-sm">Apply</button><Link href={sp.category ? `/equipment?category=${sp.category}` : "/equipment"} className="btn-ghost btn-sm">Clear</Link></div>
              <p className="text-xs text-charcoal-500">Height: measure from the floor to the wrist crease while standing in everyday shoes.</p>
            </form>
          )}
        </aside>
        <div>
          {products.length === 0 ? <p className="text-sm text-charcoal-500">No equipment matches. Try clearing a filter.</p> : (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {products.map((p) => <ProductCard key={p.id} p={p} inStock={p.stock > 0} />)}
            </div>
          )}
          <p className="mt-8 text-xs text-charcoal-500">
            Not sure what you need? <Link href="/guidance" className="underline">Health guidance</Link> can point you to the right kind of support, or <Link href="/practitioners" className="underline">book a practitioner</Link>.
            Wheelchairs, hospital equipment and anything that needs a prescription are not sold here.
          </p>
        </div>
      </div>
    </div>
  );
}

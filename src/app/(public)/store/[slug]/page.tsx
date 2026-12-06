import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { sellableBatchWhere } from "@/lib/store";
import { DEFAULT_COUNTRY, liveProductKinds } from "@/lib/countries";
import { fmtDate, inr } from "@/lib/format";
import { AGE_SUITABILITY, HANDLE_TYPES, SUPPORT_LEVELS, isSellable } from "@/lib/catalog";
import { ProductArt } from "@/components/brand";
import { AddToCart } from "./add";

export const dynamic = "force-dynamic";

const lookup = (m: Record<string, string>, k: string) => (k ? m[k] ?? k : "");

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await db.product.findUnique({ where: { slug: (await params).slug } });
  if (!p || !isSellable(p)) return { title: "Not found" };
  return { title: p.name, description: `${p.brand} ${p.name}. ${p.description}`.slice(0, 155), alternates: { canonical: `/store/${p.slug}` } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await db.product.findUnique({ where: { slug }, include: { category: true, batches: { where: sellableBatchWhere(), orderBy: { expiryDate: "asc" } } } });
  // Unpublished, paused, recalled and prescription-only products are not available at all (SRS v1.2).
  if (!p || !isSellable(p)) notFound();
  if (!(await liveProductKinds(DEFAULT_COUNTRY)).includes(p.kind)) notFound();
  const equipment = p.kind === "EQUIPMENT";
  const store = equipment ? { href: "/equipment", name: "Equipment" } : { href: "/store", name: "Natural products" };
  const stock = p.batches.reduce((s, b) => s + b.quantity, 0);
  const next = p.batches[0];
  const off = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
  const rows: [string, string][] = [
    ["Brand", p.brand], ["Manufacturer", p.manufacturer], ["Category", p.category.name], ["Pack size", p.packSize],
    ...(p.countryOfOrigin ? [["Country of origin", p.countryOfOrigin] as [string, string]] : []),
    ["Suitable for", AGE_SUITABILITY[p.ageSuitability as keyof typeof AGE_SUITABILITY] ?? p.ageSuitability],
    ...(!equipment ? [["Batch (next to ship)", next ? next.batchNo : "—"], ["Manufactured", next ? fmtDate(next.mfgDate) : "—"], ["Expiry", next ? fmtDate(next.expiryDate) : "—"]] as [string, string][] : []),
    ["Regulatory / licence", p.regulatoryInfo || "—"], ["Returns", p.returnEligible ? "Eligible within 7 days if unopened" : "Not returnable"],
  ];
  const specs: [string, string][] = equipment ? ([
    ["Maximum user weight", p.weightCapacityKg ? `${p.weightCapacityKg} kg` : ""],
    ["Height range", p.heightMinCm && p.heightMaxCm ? `${p.heightMinCm}–${p.heightMaxCm} cm` : ""],
    ["Support", lookup(SUPPORT_LEVELS, p.supportLevel)], ["Handle", lookup(HANDLE_TYPES, p.handleType)],
    ["Folding", p.foldable ? "Yes" : "No"], ["Product weight", p.productWeightKg ? `${p.productWeightKg} kg` : ""],
    ["Dimensions", p.dimensions], ["Material", p.material], ["Warranty", p.warranty], ["Delivery and assembly", p.assembly],
  ] as [string, string][]).filter(([, v]) => v) : [];
  return (
    <div className="container-p py-10">
      <nav className="mb-4 text-sm text-charcoal-500"><Link href={store.href} className="hover:underline">{store.name}</Link> / <Link href={`${store.href}?category=${p.category.slug}`} className="hover:underline">{p.category.name}</Link></nav>
      <div className="grid gap-8 md:grid-cols-2">
        <ProductArt name={p.name} system={p.system} className="max-w-md" />
        <div>
          <div className="text-sm text-charcoal-500">{p.brand}</div>
          <h1 className="text-4xl font-semibold">{p.name}</h1>
          <div className="mt-1 text-sm text-charcoal-500">{p.packSize}</div>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="font-serif text-3xl font-semibold text-forest-800">{inr(p.price)}</span>
            {off > 0 && <><span className="text-charcoal-500 line-through">MRP {inr(p.mrp)}</span><span className="badge bg-gold-100 text-gold-700">{off}% off</span></>}
          </div>
          <div className="text-xs text-charcoal-500">Inclusive of all taxes</div>
          {equipment && (
            <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900" data-testid="equipment-safety">
              {p.weightCapacityKg && <p><b>Maximum user weight: {p.weightCapacityKg} kg.</b></p>}
              {p.intendedUse && <p className="mt-1"><b>Intended use:</b> {p.intendedUse}</p>}
              {p.warnings && <p className="mt-1"><b>Safety:</b> {p.warnings}</p>}
            </div>
          )}
          <div className="mt-5">
            {stock > 0 ? <AddToCart item={{ productId: p.id, name: p.name, price: p.price, mrp: p.mrp, slug: p.slug }} max={Math.min(stock, 20)} />
              : <span className="badge bg-stone-200 px-3 py-1 text-sm text-stone-700">Currently out of stock</span>}
            {stock > 0 && stock <= 5 && <p className="mt-2 text-xs text-gold-700">Only {stock} left</p>}
          </div>
          {equipment && <p className="mt-3 text-sm text-charcoal-700">Not sure what you need? <Link href="/guidance" className="underline">Try health guidance</Link> or <Link href="/doctors" className="underline">ask a practitioner</Link>.</p>}
          <p className="mt-6 text-charcoal-700">{p.description}</p>
          {p.permittedClaims && <><h2 className="mt-6 text-lg font-semibold">What it is for</h2><p className="text-sm text-charcoal-700">{p.permittedClaims}</p></>}
          {p.ingredients && <><h2 className="mt-6 text-lg font-semibold">Ingredients</h2><p className="text-sm text-charcoal-700">{p.ingredients}</p></>}
          {p.usage && <><h2 className="mt-4 text-lg font-semibold">{equipment ? "Instructions" : "Usage"}</h2><p className="text-sm text-charcoal-700">{p.usage}</p></>}
          {!equipment && p.warnings && <><h2 className="mt-4 text-lg font-semibold">Warnings & precautions</h2><p className="text-sm text-charcoal-700">{p.warnings}</p></>}
          {specs.length > 0 && <><h2 className="mt-6 text-lg font-semibold">Specifications</h2>
            <table className="table mt-2"><tbody>{specs.map(([k, v]) => <tr key={k}><td className="w-48 text-charcoal-500">{k}</td><td>{v}</td></tr>)}</tbody></table></>}
          <table className="table mt-6"><tbody>{rows.map(([k, v]) => <tr key={k}><td className="w-48 text-charcoal-500">{k}</td><td>{v}</td></tr>)}</tbody></table>
          <p className="mt-4 text-xs text-charcoal-500">Shipping: free over ₹999, otherwise ₹60. Usually dispatched within 2 working days.</p>
          {!equipment && <p className="mt-2 text-xs text-charcoal-500">Natural does not always mean safe. Check the ingredients against your allergies and medicines, and ask a practitioner if you are pregnant, breastfeeding or buying for a child.</p>}
        </div>
      </div>
    </div>
  );
}

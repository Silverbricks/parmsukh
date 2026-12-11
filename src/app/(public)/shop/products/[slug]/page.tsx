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
import { getLocale, getT } from "@/i18n/server";
import { localizeProducts, localizeRow } from "@/lib/content-i18n";
import { LOCALES } from "@/i18n/config";
import { Rich } from "@/i18n/rich";
import { EnglishOnlyNote } from "@/components/english-only";

export const dynamic = "force-dynamic";

const lookup = (m: Record<string, string>, k: string) => (k ? m[k] ?? k : "");

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const found = await db.product.findUnique({ where: { slug: (await params).slug } });
  if (!found || !isSellable(found)) return { title: (await getT())("store.product.notFound") };
  const p = await localizeRow("product", found);
  return { title: p.name, description: `${p.brand} ${p.name}. ${p.description}`.slice(0, 155), alternates: { canonical: `/shop/products/${p.slug}` } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = await db.product.findUnique({ where: { slug }, include: { category: true, batches: { where: sellableBatchWhere(), orderBy: { expiryDate: "asc" } } } });
  // Unpublished, paused, recalled and prescription-only products are not available at all (SRS v1.2).
  if (!found || !isSellable(found)) notFound();
  const [p] = await localizeProducts([found]);
  if (!(await liveProductKinds(DEFAULT_COUNTRY)).includes(p.kind)) notFound();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const equipment = p.kind === "EQUIPMENT";
  const store = equipment ? { href: "/shop/health-equipment", name: t("store.product.equipment") } : { href: "/shop/natural-products", name: t("store.product.natural") };
  const stock = p.batches.reduce((s, b) => s + b.quantity, 0);
  const next = p.batches[0];
  const off = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
  const rows: [string, string][] = [
    [t("store.product.brand"), p.brand], [t("store.product.manufacturer"), p.manufacturer], [t("store.product.category"), equipment ? t.label("labels.equipmentCategory", p.category.slug, p.category.name) : p.category.name], [t("store.product.packSize"), p.packSize],
    ...(p.countryOfOrigin ? [[t("store.product.origin"), p.countryOfOrigin] as [string, string]] : []),
    [t("store.product.suitableFor"), t.label("labels.ageSuitability", p.ageSuitability, AGE_SUITABILITY[p.ageSuitability as keyof typeof AGE_SUITABILITY] ?? p.ageSuitability)],
    ...(!equipment ? [[t("store.product.batch"), next ? next.batchNo : "—"], [t("store.product.manufactured"), next ? fmtDate(next.mfgDate, intl) : "—"], [t("store.product.expiry"), next ? fmtDate(next.expiryDate, intl) : "—"]] as [string, string][] : []),
    [t("store.product.regulatory"), p.regulatoryInfo || "—"], [t("store.product.returns"), p.returnEligible ? t("store.product.returnable") : t("store.product.notReturnable")],
  ];
  const specs: [string, string][] = equipment ? ([
    [t("store.product.maxWeight"), p.weightCapacityKg ? `${p.weightCapacityKg} kg` : ""],
    [t("store.product.heightRange"), p.heightMinCm && p.heightMaxCm ? `${p.heightMinCm}–${p.heightMaxCm} cm` : ""],
    [t("store.product.support"), p.supportLevel ? t.label("labels.supportLevel", p.supportLevel, lookup(SUPPORT_LEVELS, p.supportLevel)) : ""], [t("store.product.handle"), p.handleType ? t.label("labels.handleType", p.handleType, lookup(HANDLE_TYPES, p.handleType)) : ""],
    [t("store.product.folding"), p.foldable ? t("common.yes") : t("common.no")], [t("store.product.productWeight"), p.productWeightKg ? `${p.productWeightKg} kg` : ""],
    [t("store.product.dimensions"), p.dimensions], [t("store.product.material"), p.material], [t("store.product.warranty"), p.warranty], [t("store.product.assembly"), p.assembly],
  ] as [string, string][]).filter(([, v]) => v) : [];
  return (
    <div className="container-p py-10">
      <EnglishOnlyNote translated={p.translated} />
      <nav className="mb-4 text-sm text-charcoal-500"><Link href={store.href} className="hover:underline">{store.name}</Link> / <Link href={`${store.href}?category=${p.category.slug}`} className="hover:underline">{equipment ? t.label("labels.equipmentCategory", p.category.slug, p.category.name) : p.category.name}</Link></nav>
      <div className="grid gap-8 md:grid-cols-2">
        <ProductArt name={p.name} system={p.system} className="max-w-md" />
        <div>
          <div className="text-sm text-charcoal-500">{p.brand}</div>
          <h1 className="text-4xl font-semibold">{p.name}</h1>
          <div className="mt-1 text-sm text-charcoal-500">{p.packSize}</div>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="font-serif text-3xl font-semibold text-forest-800">{inr(p.price)}</span>
            {off > 0 && <><span className="text-charcoal-500 line-through">{t("store.mrp", { price: inr(p.mrp) })}</span><span className="badge bg-gold-100 text-gold-700">{t("store.off", { percent: off })}</span></>}
          </div>
          <div className="text-xs text-charcoal-500">{t("store.product.inclTax")}</div>
          {equipment && (
            <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900" data-testid="equipment-safety">
              {p.weightCapacityKg && <p><b>{t("store.product.maxWeightLine", { kg: p.weightCapacityKg })}</b></p>}
              {p.intendedUse && <p className="mt-1"><b>{t("store.product.intendedUse")}</b> {p.intendedUse}</p>}
              {p.warnings && <p className="mt-1"><b>{t("store.product.safety")}</b> {p.warnings}</p>}
            </div>
          )}
          <div className="mt-5">
            {stock > 0 ? <AddToCart item={{ productId: p.id, name: p.name, price: p.price, mrp: p.mrp, slug: p.slug }} max={Math.min(stock, 20)} />
              : <span className="badge bg-stone-200 px-3 py-1 text-sm text-stone-700">{t("store.product.outOfStock")}</span>}
            {stock > 0 && stock <= 5 && <p className="mt-2 text-xs text-gold-700">{t("store.product.onlyLeft", { count: stock })}</p>}
          </div>
          {equipment && <p className="mt-3 text-sm text-charcoal-700"><Rich text={t("store.product.notSure")} tags={{ guidance: (c) => <Link href="/health-guidance" className="underline">{c}</Link>, ask: (c) => <Link href="/find-care/practitioners" className="underline">{c}</Link> }} /></p>}
          <p className="mt-6 text-charcoal-700">{p.description}</p>
          {p.permittedClaims && <><h2 className="mt-6 text-lg font-semibold">{t("store.product.whatFor")}</h2><p className="text-sm text-charcoal-700">{p.permittedClaims}</p></>}
          {p.ingredients && <><h2 className="mt-6 text-lg font-semibold">{t("store.product.ingredients")}</h2><p className="text-sm text-charcoal-700">{p.ingredients}</p></>}
          {p.usage && <><h2 className="mt-4 text-lg font-semibold">{equipment ? t("store.product.instructions") : t("store.product.usage")}</h2><p className="text-sm text-charcoal-700">{p.usage}</p></>}
          {!equipment && p.warnings && <><h2 className="mt-4 text-lg font-semibold">{t("store.product.warnings")}</h2><p className="text-sm text-charcoal-700">{p.warnings}</p></>}
          {specs.length > 0 && <><h2 className="mt-6 text-lg font-semibold">{t("store.product.specs")}</h2>
            <table className="table mt-2"><tbody>{specs.map(([k, v]) => <tr key={k}><td className="w-48 text-charcoal-500">{k}</td><td>{v}</td></tr>)}</tbody></table></>}
          <table className="table mt-6"><tbody>{rows.map(([k, v]) => <tr key={k}><td className="w-48 text-charcoal-500">{k}</td><td>{v}</td></tr>)}</tbody></table>
          <p className="mt-4 text-xs text-charcoal-500">{t("store.product.shipping")}</p>
          {!equipment && <p className="mt-2 text-xs text-charcoal-500">{t("store.product.naturalSafety")}</p>}
        </div>
      </div>
    </div>
  );
}

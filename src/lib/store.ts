import { db } from "./db";
import { istNow } from "./format";
import { SELLABLE_PRODUCT } from "./catalog";
import { DEFAULT_COUNTRY, liveProductKinds } from "./countries";
import { localizeProducts, translatedMatches } from "./content-i18n";

/** Sellable stock = non-expired batches only, so expired products automatically become unavailable. */
export const sellableBatchWhere = () => ({ quantity: { gt: 0 }, expiryDate: { gt: istNow().date } });

export type EquipmentFilters = { heightCm?: number; weightKg?: number; foldable?: boolean; support?: string; handle?: string };

/**
 * Products the public can see: published, active and never prescription-only (SRS v1.2).
 * `kind` separates the natural products store from the equipment store.
 */
export async function listProducts(opts: { category?: string; q?: string; system?: string; kind?: "NATURAL" | "EQUIPMENT"; equipment?: EquipmentFilters } = {}) {
  const e = opts.equipment ?? {};
  const kind = opts.kind ?? "NATURAL";
  // A store switched off for the country lists nothing (home page, system pages and the stores themselves).
  if (!(await liveProductKinds(DEFAULT_COUNTRY)).includes(kind)) return [];
  const inTranslation = opts.q ? await translatedMatches("product", opts.q) : [];
  const products = await db.product.findMany({
    where: {
      ...SELLABLE_PRODUCT,
      kind,
      ...(opts.category ? { category: { slug: opts.category } } : {}),
      ...(opts.system ? { system: opts.system } : {}),
      ...(opts.q ? { OR: [{ name: { contains: opts.q } }, { brand: { contains: opts.q } }, { ingredients: { contains: opts.q } }, { description: { contains: opts.q } }, { id: { in: inTranslation } }] } : {}),
      ...(e.heightCm ? { heightMinCm: { lte: e.heightCm }, heightMaxCm: { gte: e.heightCm } } : {}),
      ...(e.weightKg ? { weightCapacityKg: { gte: e.weightKg } } : {}),
      ...(e.foldable ? { foldable: true } : {}),
      ...(e.support ? { supportLevel: e.support } : {}),
      ...(e.handle ? { handleType: e.handle } : {}),
    },
    include: { batches: { where: sellableBatchWhere() }, category: true },
    orderBy: [{ ownBrand: "desc" }, { name: "asc" }],
  });
  // Names, descriptions and categories in the visitor's language where an approved translation exists.
  return (await localizeProducts(products)).map((p) => ({ ...p, stock: p.batches.reduce((s, b) => s + b.quantity, 0) }));
}

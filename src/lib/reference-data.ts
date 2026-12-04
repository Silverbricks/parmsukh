import { db } from "./db";
import { ensureCountries } from "./countries";
import { EQUIPMENT_CATEGORIES } from "./catalog";

/**
 * Reference data every installation needs (launch countries, the allowed equipment categories).
 * Create-only and idempotent: it never changes or deletes a row an admin has edited. Runs at server start.
 */
export async function ensureReferenceData() {
  await ensureCountries();
  for (const [i, c] of EQUIPMENT_CATEGORIES.entries())
    await db.category.upsert({ where: { slug: c.slug }, update: {}, create: { slug: c.slug, name: c.name, kind: "EQUIPMENT", sort: 100 + i } });
}

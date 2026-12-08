import { db } from "./db";
import { ensureCountries } from "./countries";
import { EQUIPMENT_CATEGORIES } from "./catalog";
import { DEFAULT_LOCALE, LOCALE_CODES } from "@/i18n/config";

/**
 * Reference data every installation needs (launch countries, the allowed equipment categories).
 * Create-only and idempotent: it never changes or deletes a row an admin has edited. Runs at server start.
 */
export async function ensureReferenceData() {
  await ensureCountries();
  for (const [i, c] of EQUIPMENT_CATEGORIES.entries())
    await db.category.upsert({ where: { slug: c.slug }, update: {}, create: { slug: c.slug, name: c.name, kind: "EQUIPMENT", sort: 100 + i } });
  // Languages: English on; Hindi and Punjabi start OFF until a person has reviewed the translations (Admin › Languages).
  for (const code of LOCALE_CODES)
    await db.language.upsert({ where: { code }, update: {}, create: { code, active: code === DEFAULT_LOCALE } });
}

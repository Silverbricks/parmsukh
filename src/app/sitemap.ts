import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/site";
import { BOOKABLE_PRACTITIONER } from "@/lib/practitioners";
import { SELLABLE_PRODUCT } from "@/lib/catalog";

export const dynamic = "force-dynamic";

/** Public pages only: never account, admin, practitioner-portal, checkout or token pages. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const fixed = ["", "/conditions", "/guidance", "/library", "/practitioners", "/physiotherapy", "/homoeopathy", "/ayurveda", "/book", "/store", "/equipment", "/ask", "/contact", "/about", "/privacy", "/privacy-centre", "/faqs", "/practitioner-signup"];
  const [conditions, entries, practitioners, products] = await Promise.all([
    db.healthCondition.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    db.libraryEntry.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    db.doctor.findMany({ where: BOOKABLE_PRACTITIONER, select: { slug: true } }),
    db.product.findMany({ where: SELLABLE_PRODUCT, select: { slug: true, updatedAt: true } }),
  ]);
  return [
    ...fixed.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...conditions.map((c) => ({ url: `${base}/conditions/${c.slug}`, lastModified: c.updatedAt, priority: 0.8 })),
    ...entries.map((e) => ({ url: `${base}/library/${e.slug}`, lastModified: e.updatedAt, priority: 0.6 })),
    ...practitioners.map((d) => ({ url: `${base}/practitioners/${d.slug}`, priority: 0.6 })),
    ...products.map((p) => ({ url: `${base}/store/${p.slug}`, lastModified: p.updatedAt, priority: 0.5 })),
  ];
}

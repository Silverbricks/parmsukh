import { db } from "./db";
import { CONDITION_CATEGORY_SLUGS, LIBRARY_PATH, PHYSIO_TREATMENT_SECTIONS } from "./url-map";
import { AYURVEDA_SECTIONS, LIFESTYLE_SECTIONS, articleHref, isKnowledgeSystem } from "./knowledge-systems";

/**
 * The fixed public pages at their canonical addresses (URL SRS). Used by the sitemap and to stop a redirect being
 * created from an address that serves a page. Account, admin, practitioner-portal, cart, checkout, search, order
 * tracking and token pages are never listed.
 */
export const PUBLIC_FIXED_PATHS: readonly string[] = [
  "/", LIBRARY_PATH, ...Object.values(CONDITION_CATEGORY_SLUGS).map((s) => `${LIBRARY_PATH}/${s}`),
  "/sexual-health", "/sexual-health/faq", "/sexual-health/private-help",
  "/treatments", "/treatments/homoeopathy", "/treatments/ayurveda", ...AYURVEDA_SECTIONS.map((s) => `/treatments/ayurveda/${s}`), "/treatments/herbal-care",
  "/treatments/natural-wellness", "/treatments/natural-wellness/faq", "/treatments/natural-wellness/tools",
  "/treatments/physiotherapy", ...PHYSIO_TREATMENT_SECTIONS.map((s) => `/treatments/physiotherapy/${s}`), "/treatments/physiotherapy/body-parts", "/treatments/physiotherapy/faq",
  "/knowledge", "/knowledge/homoeopathy", "/knowledge/homoeopathy/faq", "/knowledge/homoeopathy/ask", "/knowledge/medicine-label-guide",
  "/knowledge/evidence-guide", "/knowledge/health-library", "/knowledge/articles", "/knowledge/physiotherapy-conditions", "/knowledge/exercise-library",
  "/wellness", ...LIFESTYLE_SECTIONS.map((s) => `/wellness/${s}`), "/wellness/faq", "/wellness/tools", "/wellness/contact",
  "/find-care", "/find-care/practitioners", "/find-care/physiotherapists", "/practitioners/join",
  "/appointments/book", "/appointments/physiotherapy", "/ask-parmsukh", "/health-guidance", "/anatomy",
  "/shop", "/shop/natural-products", "/shop/homoeopathic-products", "/shop/ayurvedic-products", "/shop/herbal-products",
  "/shop/health-equipment", "/shop/walking-aids", "/shop/daily-living-aids",
  "/about", "/about/our-approach", "/about/practitioner-standards", "/contact", "/help/faqs", "/privacy", "/privacy/policy", "/terms", "/medical-disclaimer", "/newsletter", "/blogs",
];

/** Does this address serve a fixed page or published content right now? */
export async function liveContentAt(path: string): Promise<boolean> {
  if (PUBLIC_FIXED_PATHS.includes(path)) return true;
  const an = path.match(/^\/anatomy\/(?:(organs)\/)?([a-z0-9-]+)$/);
  if (an) return (await db.anatomyPage.count({ where: { kind: an[1] ? "PART" : "SYSTEM", slug: an[2], status: "PUBLISHED" } })) > 0;
  const m = path.match(/^\/(knowledge|knowledge\/exercises|health-library|shop\/products|practitioners|blogs)\/([a-z0-9-]+)$/);
  if (!m) return false;
  const [, base, slug] = m;
  if (base === "shop/products") return (await db.product.count({ where: { slug, status: "PUBLISHED" } })) > 0;
  if (base === "practitioners") return (await db.doctor.count({ where: { slug } })) > 0;
  const a = await db.knowledgeArticle.findFirst({ where: { slug, status: "PUBLISHED" }, select: { system: true, slug: true, category: { select: { slug: true, section: true } } } });
  if (a && isKnowledgeSystem(a.system) && articleHref(a.system, a) === path) return true;
  if (base === "knowledge") return (await db.libraryEntry.count({ where: { slug, status: "PUBLISHED" } })) > 0;
  if (base === "health-library") return (await db.healthCondition.count({ where: { slug, status: "PUBLISHED", linkTo: "" } })) > 0;
  return false;
}

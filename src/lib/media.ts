import "server-only";
import sharp from "sharp";
import { db } from "./db";
import { sniff, storeCheckedBuffer, storePublicPdf } from "./files";
import { MEDIA_MAX_BYTES, MEDIA_MAX_EDGE, MEDIA_TYPES, mediaPath, pdfProblem } from "./media-rules";

/**
 * Media library processing and usage (master command phase 4, 18 Dec 2026).
 * Upload: real type checked from the bytes; turned upright; longest side at most MEDIA_MAX_EDGE; recompressed in its
 * own format; all metadata (EXIF incl. GPS, XMP, ICC comments) dropped, since sharp keeps none unless asked.
 */
export type Processed = { buf: Buffer; mime: string; width: number; height: number };

export async function processImage(raw: Buffer): Promise<Processed | { error: "type" | "size" | "broken" }> {
  if (!raw.length) return { error: "broken" };
  if (raw.length > MEDIA_MAX_BYTES) return { error: "size" };
  const mime = sniff(raw);
  if (!mime || !(MEDIA_TYPES as readonly string[]).includes(mime)) return { error: "type" };
  try {
    // Refuse decompression bombs: 40 megapixels is far more than any website picture needs.
    let p = sharp(raw, { limitInputPixels: 40_000_000, failOn: "error" }).rotate()
      .resize({ width: MEDIA_MAX_EDGE, height: MEDIA_MAX_EDGE, fit: "inside", withoutEnlargement: true });
    p = mime === "image/png" ? p.png({ compressionLevel: 9, effort: 8 }) : mime === "image/webp" ? p.webp({ quality: 82 }) : p.jpeg({ quality: 82, mozjpeg: true });
    const { data, info } = await p.toBuffer({ resolveWithObject: true });
    return { buf: data, mime, width: info.width, height: info.height };
  } catch {
    return { error: "broken" };
  }
}

export type StoredMedia = { storedName: string; mime: string; kind: "IMAGE" | "DOCUMENT"; size: number; originalSize: number; width: number; height: number; originalName: string };
export type MediaFileError = "broken" | "size" | "type" | "pdfActive" | "pdfPacked";

export async function storeMediaFile(file: File): Promise<StoredMedia | { error: MediaFileError }> {
  if (!file || !file.size) return { error: "broken" as const };
  if (file.size > MEDIA_MAX_BYTES) return { error: "size" as const };
  const raw = Buffer.from(await file.arrayBuffer());
  const originalName = file.name.replace(/[^\p{L}\p{N}.\- ]/gu, "_").slice(0, 120);
  // Addendum AD phase 6: public PDF documents, screened for active content and stored as uploaded.
  if (sniff(raw) === "application/pdf") {
    const problem = pdfProblem(raw);
    if (problem) return { error: problem === "active" ? "pdfActive" as const : problem === "packed" ? "pdfPacked" as const : "broken" as const };
    const storedName = await storePublicPdf(raw);
    return { storedName, mime: "application/pdf", kind: "DOCUMENT" as const, size: raw.length, originalSize: raw.length, width: 0, height: 0, originalName };
  }
  const r = await processImage(raw);
  if ("error" in r) return r;
  const storedName = await storeCheckedBuffer(r.buf, r.mime);
  return { storedName, mime: r.mime, kind: "IMAGE" as const, size: r.buf.length, originalSize: raw.length, width: r.width, height: r.height, originalName };
}

export type MediaUse = { kind: string; label: string; href: string | null };

/**
 * Everywhere an asset is used: an article's main picture, and any saved text that contains its address (articles,
 * FAQs, anatomy pages, products, banners, translations, message templates and their versions, messages already sent,
 * and earlier saved versions of content, so restoring one can never point at a deleted picture).
 */
export async function mediaUsage(id: string): Promise<MediaUse[]> {
  const ref = mediaPath(id);
  const has = { contains: ref };
  const [articles, faqs, anatomy, products, banners, translations, templates, versions, messages, revisions, settings] = await Promise.all([
    db.knowledgeArticle.findMany({ where: { OR: [{ imageName: id }, { body: has }] }, select: { id: true, title: true } }),
    db.knowledgeFaq.findMany({ where: { answer: has }, select: { id: true, question: true } }),
    db.anatomyPage.findMany({ where: { body: has }, select: { id: true, title: true } }),
    db.product.findMany({ where: { OR: [{ description: has }, { images: has }] }, select: { id: true, name: true } }),
    db.banner.findMany({ where: { description: has }, select: { id: true, heading: true } }),
    db.contentTranslation.findMany({ where: { OR: [{ published: has }, { draft: has }] }, select: { entity: true, entityId: true, locale: true } }),
    db.messageTemplate.findMany({ where: { body: has }, select: { id: true, name: true } }),
    db.messageTemplateVersion.findMany({ where: { body: has }, select: { templateId: true, version: true } }),
    db.commMessage.count({ where: { body: has } }),
    db.contentRevision.findMany({ where: { data: { contains: id } }, select: { entity: true, entityId: true, version: true } }),
    // The live homepage and its draft use a picture; the roll-back history does not (a missing picture is simply not shown).
    db.clinicSetting.findMany({ where: { value: { contains: id }, key: { not: "homepage.layout.history" } }, select: { key: true } }),
  ]);
  return [
    ...articles.map((a) => ({ kind: "article", label: a.title, href: `/admin/knowledge/${a.id}` })),
    ...faqs.map((f) => ({ kind: "faq", label: f.question, href: `/admin/knowledge/faqs/${f.id}` })),
    ...anatomy.map((a) => ({ kind: "anatomy", label: a.title, href: "/admin/anatomy" })),
    ...products.map((p) => ({ kind: "product", label: p.name, href: `/admin/products/${p.id}` })),
    ...banners.map((b) => ({ kind: "banner", label: b.heading, href: "/admin/banners" })),
    ...translations.map((c) => ({ kind: "translation", label: `${c.entity} ${c.entityId} (${c.locale})`, href: null })),
    ...templates.map((m) => ({ kind: "template", label: m.name, href: `/admin/marketing/templates/${m.id}` })),
    ...versions.map((v) => ({ kind: "templateVersion", label: `v${v.version}`, href: `/admin/marketing/templates/${v.templateId}` })),
    ...(messages ? [{ kind: "message", label: String(messages), href: null }] : []),
    ...revisions.map((r) => ({ kind: "revision", label: `${r.entity} v${r.version}`, href: null })),
    ...settings.map((x) => ({ kind: x.key.startsWith("homepage.") ? "homepage" : "setting", label: x.key, href: x.key.startsWith("homepage.") ? "/admin/homepage" : null })),
  ];
}

/** Library pictures for a picker: [id, "title (width×height)"], newest first. */
export async function mediaOptions(): Promise<[string, string][]> {
  const rows = await db.mediaAsset.findMany({ where: { kind: "IMAGE" }, orderBy: { createdAt: "desc" }, take: 500, select: { id: true, title: true, width: true, height: true } });
  return rows.map((r) => [r.id, `${r.title} (${r.width}×${r.height})`]);
}

/** A picture to show publicly, only if it still exists (an older reference never renders a broken image). */
export async function mediaPicture(id: string | null | undefined) {
  return id ? db.mediaAsset.findFirst({ where: { id, kind: "IMAGE" }, select: { id: true, version: true, alt: true } }) : null;
}

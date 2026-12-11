/**
 * Anatomy SRS (pure rules, no database): the body systems, how a page and a diagram must look before a reviewer can
 * publish them, and the clickable hotspots on a diagram. Anatomy is education only: no diagnosis, no treatment.
 */

/** The 13 body systems of release 1, in menu order. `category` links to the matching conditions category. */
export const ANATOMY_SYSTEMS = [
  { slug: "digestive-system", category: "DIGESTIVE" },
  { slug: "male-reproductive-system", category: "SEXUAL" },
  { slug: "female-reproductive-system", category: "WOMENS" },
  { slug: "skeletal-system", category: "JOINTS" },
  { slug: "muscular-system", category: "JOINTS" },
  { slug: "spine", category: "JOINTS" },
  { slug: "respiratory-system", category: "GENERAL" },
  { slug: "cardiovascular-system", category: "GENERAL" },
  { slug: "urinary-system", category: "GENERAL" },
  { slug: "endocrine-system", category: "GENERAL" },
  { slug: "nervous-system", category: "STRESS_SLEEP" },
  { slug: "skin-and-hair", category: "SKIN_HAIR" },
  { slug: "eye-and-ear", category: "GENERAL" },
] as const;
export type AnatomySystemSlug = (typeof ANATOMY_SYSTEMS)[number]["slug"];
export const isAnatomySystem = (s: string): s is AnatomySystemSlug => ANATOMY_SYSTEMS.some((x) => x.slug === s);

export const ANATOMY_KINDS = ["SYSTEM", "PART"] as const;
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Public address of a page (URL SRS rows 88–89). */
export const anatomyHref = (p: { kind: string; slug: string }) => (p.kind === "SYSTEM" ? `/anatomy/${p.slug}` : `/anatomy/organs/${p.slug}`);

/** "Label: short description" lines of a page's structures list. */
export function parseParts(s: string): { label: string; text: string }[] {
  return s.replace(/\r\n/g, "\n").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const i = l.indexOf(":");
    return i > 0 ? { label: l.slice(0, i).trim(), text: l.slice(i + 1).trim() } : { label: l, text: "" };
  });
}

/** Body text: blank-line paragraphs; a line starting with "## " is a heading. */
export function parseBody(s: string): ({ h: string } | { p: string })[] {
  return s.replace(/\r\n/g, "\n").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean)
    .map((b) => (b.startsWith("## ") ? { h: b.slice(3).trim() } : { p: b.replace(/\n/g, " ") }));
}

export const splitSlugs = (s: string) => s.split(",").map((x) => x.trim()).filter((x) => SLUG_RE.test(x));

/** Words that turn education into diagnosis or treatment advice; a page containing them cannot be published. */
const CLINICAL = /\b(diagnos(e|is|ing)|cure[sd]?|dose|dosage|prescri(be|ption)|you have|treat(ment)? for your)\b/i;

/** Why a page cannot be saved or published yet (null = fine). Publishing also needs a summary, body and sources. */
export function pageProblem(p: { kind: string; slug: string; system: string; title: string; summary: string; body: string; sources: string }, forPublish = false): string | null {
  if (!(ANATOMY_KINDS as readonly string[]).includes(p.kind)) return "kind";
  if (!SLUG_RE.test(p.slug) || p.slug.length > 80) return "slug";
  if (!isAnatomySystem(p.system)) return "system";
  if (p.kind === "SYSTEM" && p.slug !== p.system) return "systemSlug";
  if (p.title.trim().length < 3) return "title";
  if (p.summary.length > 400) return "summaryLong";
  if (!forPublish) return null;
  if (p.summary.trim().length < 20) return "summary";
  if (p.body.trim().length < 80) return "body";
  if (!p.sources.trim()) return "sources";
  if (CLINICAL.test(`${p.summary} ${p.body}`)) return "clinical";
  return null;
}

export type Hotspot = { id: string; label: string; x: number; y: number; w: number; h: number; part?: string };

/** Hotspots stored as JSON; anything malformed is dropped. Positions are percentages of the image (0–100). */
export function parseHotspots(json: string): Hotspot[] {
  let raw: unknown;
  try { raw = JSON.parse(json || "[]"); } catch { return []; }
  if (!Array.isArray(raw)) return [];
  const out: Hotspot[] = [];
  for (const h of raw.slice(0, 60)) {
    if (!h || typeof h !== "object") continue;
    const o = h as Record<string, unknown>;
    const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v * 10) / 10 : NaN);
    const [x, y, w, hh] = [n(o.x), n(o.y), n(o.w), n(o.h)];
    const label = typeof o.label === "string" ? o.label.trim().slice(0, 80) : "";
    if (!label || [x, y, w, hh].some(Number.isNaN) || x < 0 || y < 0 || w <= 0 || hh <= 0 || x + w > 100.5 || y + hh > 100.5) continue;
    const part = typeof o.part === "string" && SLUG_RE.test(o.part) ? o.part : undefined;
    out.push({ id: typeof o.id === "string" && /^[a-z0-9-]{1,40}$/.test(o.id) ? o.id : `h${out.length + 1}`, label, x, y, w, h: hh, ...(part ? { part } : {}) });
  }
  return out;
}

/**
 * Diagrams must be licensed and credited (open-licensed library, e.g. Servier Medical Art CC BY 4.0), described in
 * text for people who cannot see them, and reviewed before the public sees them.
 */
export function diagramProblem(d: { title: string; imageFile: string; altText: string; description: string; sourceName: string; sourceUrl: string; licence: string; licenceUrl: string; attribution: string }, forPublish = false): string | null {
  if (d.title.trim().length < 3) return "title";
  if (!forPublish) return null;
  if (!d.imageFile) return "image";
  if (d.altText.trim().length < 5) return "alt";
  if (d.description.trim().length < 40) return "description";
  if (!d.sourceName.trim()) return "sourceName";
  if (!/^https:\/\/\S+\.\S+/.test(d.sourceUrl)) return "sourceUrl";
  if (!d.licence.trim()) return "licence";
  if (!/^https:\/\/\S+\.\S+/.test(d.licenceUrl)) return "licenceUrl";
  if (d.attribution.trim().length < 10) return "attribution";
  return null;
}

/** Default credit for Servier Medical Art (CC BY 4.0), as their licence asks; editable per diagram. */
export const SERVIER = {
  sourceName: "Servier Medical Art",
  sourceUrl: "https://smart.servier.com/",
  licence: "CC BY 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
  attribution: "Image adapted from Servier Medical Art (https://smart.servier.com/), licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).",
} as const;

/** Pixel size of a PNG, JPEG or WEBP image from its header (0 × 0 when unknown), so the page can reserve space. */
export function imageSize(buf: Uint8Array): { width: number; height: number } {
  const b = Buffer.from(buf);
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  if (b.length > 30 && b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") {
    const kind = b.toString("latin1", 12, 16);
    if (kind === "VP8X") return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
    if (kind === "VP8 ") return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    if (kind === "VP8L") { const v = b.readUInt32LE(21); return { width: (v & 0x3fff) + 1, height: ((v >> 14) & 0x3fff) + 1 }; }
  }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return { width: 0, height: 0 };
}

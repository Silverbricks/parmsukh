/**
 * Media library rules (master command phase 4, 18 Dec 2026), pure so they can be unit-tested. The library holds public
 * website pictures only: never patient photos or documents (those stay in their own encrypted stores).
 */
export const MEDIA_MAX_BYTES = 8 * 1024 * 1024;
/** Longest side after processing: large enough for a full-width hero, small enough to load quickly. */
export const MEDIA_MAX_EDGE = 2400;
export const MEDIA_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
/**
 * Addendum AD phase 6 (media types): public PDF documents (leaflets, printable guides) as well as pictures. Never patient
 * documents. A PDF is stored as uploaded (it cannot be re-encoded), so one that can run code or carry other files is
 * refused: JavaScript, launch and other automatic actions, embedded files, forms (XFA) and rich media.
 */
export const MEDIA_DOC_TYPES = ["application/pdf"] as const;
export const MEDIA_KINDS = ["IMAGE", "DOCUMENT"] as const;
export type MediaKind = (typeof MEDIA_KINDS)[number];
export const mediaKindOf = (mime: string): MediaKind => ((MEDIA_DOC_TYPES as readonly string[]).includes(mime) ? "DOCUMENT" : "IMAGE");
const PDF_ACTIVE = [/\/JavaScript\b/, /\/JS\b/, /\/Launch\b/, /\/OpenAction\b/, /\/AA\b/, /\/EmbeddedFiles?\b/, /\/XFA\b/, /\/RichMedia\b/, /\/SubmitForm\b/, /\/ImportData\b/];
export function pdfProblem(buf: Buffer): "active" | "packed" | "broken" | null {
  const text = buf.toString("latin1");
  if (!text.startsWith("%PDF-") || !text.includes("%%EOF")) return "broken";
  // PDF names may spell any letter as #xx ("/J#61vaScript"), so names are decoded before they are checked.
  const names = text.replace(/#([0-9a-fA-F]{2})/g, (_, h: string) => String.fromCharCode(parseInt(h, 16)));
  if (PDF_ACTIVE.some((re) => re.test(names))) return "active";
  // Compressed object streams can hide those names from this check, so such a PDF is refused with its own reason
  // (saving it again without "object compression" lets it be checked). Strict on purpose: the file is served as uploaded.
  if (/\/ObjStm\b/.test(text)) return "packed";
  return null;
}
export const MAX_TAGS = 12;

/** The public address of an asset. Text that contains it counts as using the asset. */
export const mediaPath = (id: string) => `/api/media/${id}`;
export const isMediaId = (id: string) => /^c[a-z0-9]{20,32}$/.test(id);

/** "Hero, Yoga , yoga,  sleep tips" → ",hero,yoga,sleep tips," (lower case, no duplicates, letters/digits/space/-). */
export function normaliseTags(input: string): string {
  const out: string[] = [];
  for (const raw of input.split(",")) {
    const t = raw.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}\p{M} -]/gu, "").replace(/\s+/g, " ").trim().slice(0, 30);
    if (t && !out.includes(t)) out.push(t);
    if (out.length >= MAX_TAGS) break;
  }
  return out.length ? `,${out.join(",")},` : "";
}
export const tagList = (stored: string) => stored.split(",").filter(Boolean);

/** Title and alternative text: single spaces, limited length. Alt text is required: every library image is shown publicly. */
export function readMediaText(title: string, alt: string): { title: string; alt: string } | { error: "title" | "alt" } {
  const tt = title.replace(/\s+/g, " ").trim().slice(0, 120);
  const at = alt.replace(/\s+/g, " ").trim().slice(0, 250);
  if (tt.length < 2) return { error: "title" };
  if (at.length < 3) return { error: "alt" };
  return { title: tt, alt: at };
}

export function humanSize(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

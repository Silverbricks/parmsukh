import "server-only";
import { randomBytes } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

const DIR = path.resolve(process.env.STORAGE_DIR ?? "./storage");
const ALLOWED: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const MAX_UPLOAD = 10 * 1024 * 1024;

// Magic-byte check so a renamed executable can't be uploaded as a "PDF".
function sniff(buf: Buffer) {
  if (buf.subarray(0, 4).toString() === "%PDF") return "application/pdf";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return "image/webp";
  return null;
}

/** Stores an upload outside the public web root. Encryption at rest should be provided by the storage volume / bucket in production. */
export async function storeUpload(file: File) {
  if (!file || file.size === 0) return { error: "Please choose a file." } as const;
  if (file.size > MAX_UPLOAD) return { error: "File is larger than 10 MB." } as const;
  const buf = Buffer.from(await file.arrayBuffer());
  const mime = sniff(buf);
  if (!mime || !ALLOWED[mime]) return { error: "Only PDF, JPG, PNG or WEBP files are allowed." } as const;
  await mkdir(DIR, { recursive: true });
  const storedName = `${randomBytes(16).toString("hex")}.${ALLOWED[mime]}`;
  await writeFile(path.join(DIR, storedName), buf);
  return { storedName, mime, size: buf.length, fileName: file.name.replace(/[^\w.\- ]/g, "_").slice(0, 120) } as const;
}

export async function readUpload(storedName: string) {
  if (!/^[a-f0-9]{32}\.(pdf|jpg|png|webp)$/.test(storedName)) throw new Error("bad name");
  return readFile(path.join(DIR, storedName));
}

/**
 * Removes metadata that can identify a person or place (EXIF incl. GPS, XMP, comments) from a JPEG or PNG,
 * without re-encoding the picture. Other formats are returned unchanged.
 */
export function stripImageMetadata(buf: Buffer, mime: string): Buffer {
  if (mime === "image/jpeg") {
    const parts: Buffer[] = [buf.subarray(0, 2)];
    let i = 2;
    while (i + 4 <= buf.length && buf[i] === 0xff) {
      const marker = buf[i + 1];
      if (marker === 0xda) { parts.push(buf.subarray(i)); return Buffer.concat(parts); } // start of scan: image data follows
      const len = buf.readUInt16BE(i + 2);
      const drop = (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe; // APP1–APP15 (EXIF, XMP…) and comments; keep APP0 (JFIF)
      if (!drop) parts.push(buf.subarray(i, i + 2 + len));
      i += 2 + len;
    }
    return buf; // unexpected structure: leave as is
  }
  if (mime === "image/png") {
    const parts: Buffer[] = [buf.subarray(0, 8)];
    let i = 8;
    while (i + 12 <= buf.length) {
      const len = buf.readUInt32BE(i);
      const type = buf.subarray(i + 4, i + 8).toString("latin1");
      if (!["eXIf", "tEXt", "zTXt", "iTXt", "tIME"].includes(type)) parts.push(buf.subarray(i, i + 12 + len));
      i += 12 + len;
      if (type === "IEND") break;
    }
    return Buffer.concat(parts);
  }
  return buf;
}

/** A photo (JPG, PNG or WEBP, max 5 MB) with identifying metadata removed. PDFs are refused. */
export async function storeImageUpload(file: File) {
  if (!file || file.size === 0) return { error: "Please choose a file." } as const;
  if (file.size > 5 * 1024 * 1024) return { error: "Photo is larger than 5 MB." } as const;
  const raw = Buffer.from(await file.arrayBuffer());
  const mime = sniff(raw);
  if (!mime || mime === "application/pdf" || !ALLOWED[mime]) return { error: "Only JPG, PNG or WEBP photos are allowed." } as const;
  const buf = stripImageMetadata(raw, mime);
  await mkdir(DIR, { recursive: true });
  const storedName = `${randomBytes(16).toString("hex")}.${ALLOWED[mime]}`;
  await writeFile(path.join(DIR, storedName), buf);
  return { storedName, mime, size: buf.length } as const;
}

/** Deletes a stored upload (for example when its enquiry is deleted). Unknown names are ignored. */
export async function removeUpload(storedName: string | null | undefined) {
  if (!storedName || !/^[a-f0-9]{32}\.(pdf|jpg|png|webp)$/.test(storedName)) return;
  const { unlink } = await import("fs/promises");
  await unlink(path.join(DIR, storedName)).catch(() => {});
}

import "server-only";
import { randomBytes } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

const DIR = path.resolve(process.env.STORAGE_DIR ?? "./storage");
const ALLOWED: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const MAX_UPLOAD = 10 * 1024 * 1024;

// Magic-byte check so a renamed executable can't be uploaded as a "PDF".
export function sniff(buf: Buffer) {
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
  if (mime === "image/webp") {
    // RIFF container: drop the EXIF and XMP chunks, clear their flags in the VP8X header, and fix the RIFF size.
    if (buf.length < 20 || buf.toString("latin1", 0, 4) !== "RIFF" || buf.toString("latin1", 8, 12) !== "WEBP") return buf;
    const parts: Buffer[] = [];
    let i = 12;
    while (i + 8 <= buf.length) {
      const type = buf.toString("latin1", i, i + 4);
      const len = buf.readUInt32LE(i + 4);
      const end = i + 8 + len + (len % 2); // chunks are padded to an even length
      if (end > buf.length) return buf; // unexpected structure: leave as is
      if (type !== "EXIF" && type !== "XMP ") {
        const chunk = Buffer.from(buf.subarray(i, end));
        if (type === "VP8X" && chunk.length > 8) chunk[8] &= ~(0x08 | 0x04); // EXIF and XMP flags
        parts.push(chunk);
      }
      i = end;
    }
    const body = Buffer.concat(parts);
    const head = Buffer.alloc(12);
    head.write("RIFF", 0, "latin1"); head.writeUInt32LE(body.length + 4, 4); head.write("WEBP", 8, "latin1");
    return Buffer.concat([head, body]);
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
  if (!storedName || !/^[a-f0-9]{32}\.(pdf|jpg|png|webp|enc)$/.test(storedName)) return;
  const { unlink } = await import("fs/promises");
  await unlink(path.join(DIR, storedName)).catch(() => {});
}

/**
 * Patient clinical documents: checked like other uploads (size, real file type; photo metadata removed), then
 * encrypted with HEALTH_DATA_KEY before they touch the disk. Errors are codes for the caller to translate.
 */
export async function storeSealedUpload(file: File | null) {
  if (!file || file.size === 0) return { error: "chooseFile" } as const;
  if (file.size > MAX_UPLOAD) return { error: "tooLarge" } as const;
  const raw = Buffer.from(await file.arrayBuffer());
  const mime = sniff(raw);
  if (!mime || !ALLOWED[mime]) return { error: "badType" } as const;
  const { sealBytes } = await import("./secure-data");
  const buf = sealBytes(stripImageMetadata(raw, mime));
  await mkdir(DIR, { recursive: true });
  const storedName = `${randomBytes(16).toString("hex")}.enc`;
  await writeFile(path.join(DIR, storedName), buf);
  return { storedName, mime, size: raw.length, fileName: file.name.replace(/[^\w.\- ]/g, "_").slice(0, 120) || "document" } as const;
}

export async function readSealedUpload(storedName: string) {
  if (!/^[a-f0-9]{32}\.enc$/.test(storedName)) throw new Error("bad name");
  const { openBytes } = await import("./secure-data");
  return openBytes(await readFile(path.join(DIR, storedName)));
}

/** Story videos (P1, 17 Dec 2026): MP4 only (checked by its "ftyp" header), at most 9 MB (server-action limit), encrypted. */
export const MAX_VIDEO = 9 * 1024 * 1024;
export async function storeSealedVideo(file: File | null) {
  if (!file || file.size === 0) return { error: "chooseFile" } as const;
  if (file.size > MAX_VIDEO) return { error: "tooLarge" } as const;
  const raw = Buffer.from(await file.arrayBuffer());
  if (raw.subarray(4, 8).toString("latin1") !== "ftyp") return { error: "badType" } as const;
  const { sealBytes } = await import("./secure-data");
  await mkdir(DIR, { recursive: true });
  const storedName = `${randomBytes(16).toString("hex")}.enc`;
  await writeFile(path.join(DIR, storedName), sealBytes(raw));
  return { storedName, mime: "video/mp4", size: raw.length, fileName: "video.mp4" } as const;
}

/** Writes bytes already checked and processed by the caller (for example the media library) under a new random name. */
/** A public PDF for the media library (Addendum AD phase 6), already screened by the caller (media-rules pdfProblem). */
export async function storePublicPdf(buf: Buffer) {
  if (sniff(buf) !== "application/pdf") throw new Error("bad type");
  await mkdir(DIR, { recursive: true });
  const storedName = `${randomBytes(16).toString("hex")}.pdf`;
  await writeFile(path.join(DIR, storedName), buf);
  return storedName;
}

export async function storeCheckedBuffer(buf: Buffer, mime: string) {
  const ext = ALLOWED[mime];
  if (!ext || ext === "pdf") throw new Error("bad type");
  await mkdir(DIR, { recursive: true });
  const storedName = `${randomBytes(16).toString("hex")}.${ext}`;
  await writeFile(path.join(DIR, storedName), buf);
  return storedName;
}

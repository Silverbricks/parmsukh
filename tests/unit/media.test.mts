// Media library (master command phase 4, 18 Dec 2026): processing on upload and the pure rules. Pictures are generated
// here (plain colours); nothing real is used.
import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
const { processImage } = await import("../../src/lib/media.ts");
const { MEDIA_MAX_EDGE, isMediaId, mediaPath, normaliseTags, readMediaText, tagList, humanSize } = await import("../../src/lib/media-rules.ts");

const solid = (w: number, h: number) => sharp({ create: { width: w, height: h, channels: 3, background: { r: 120, g: 160, b: 90 } } });

test("a large photo is reduced to the maximum edge, keeps its format and loses its location and camera details", async () => {
  const raw = await solid(3600, 2400).jpeg({ quality: 95 })
    .withExif({ IFD0: { Make: "TestCam", Model: "Fictional 1" }, IFD3: { GPSLatitudeRef: "N", GPSLatitude: "30/1 54/1 0/1" } }).toBuffer();
  assert.ok((await sharp(raw).metadata()).exif, "the test picture has EXIF");
  const r = await processImage(raw);
  assert.ok(!("error" in r));
  if ("error" in r) return;
  assert.equal(r.mime, "image/jpeg");
  assert.equal(r.width, MEDIA_MAX_EDGE);
  assert.equal(r.height, 1600);
  const meta = await sharp(r.buf).metadata();
  assert.equal(meta.exif, undefined);
  assert.equal(meta.xmp, undefined);
  assert.equal(meta.format, "jpeg");
});

test("a phone photo stored sideways is turned upright", async () => {
  const raw = await solid(400, 200).jpeg().withMetadata({ orientation: 6 }).toBuffer();
  const r = await processImage(raw);
  assert.ok(!("error" in r) && r.width === 200 && r.height === 400);
});

test("small pictures are never enlarged; PNG and WEBP stay in their format", async () => {
  for (const [fmt, mime] of [["png", "image/png"], ["webp", "image/webp"]] as const) {
    const raw = await solid(300, 120).toFormat(fmt).toBuffer();
    const r = await processImage(raw);
    assert.ok(!("error" in r), fmt);
    if ("error" in r) continue;
    assert.deepEqual([r.mime, r.width, r.height], [mime, 300, 120], fmt);
  }
});

test("files that are not real pictures, broken pictures, oversize files and decompression bombs are refused", async () => {
  assert.deepEqual(await processImage(Buffer.from("MZ this is not a picture at all, just renamed")), { error: "type" });
  assert.deepEqual(await processImage(Buffer.from("%PDF-1.7 fictional")), { error: "type" });
  assert.deepEqual(await processImage(Buffer.from("GIF89a")), { error: "type" });
  const jpg = await solid(200, 200).jpeg().toBuffer();
  assert.deepEqual(await processImage(jpg.subarray(0, 40)), { error: "broken" });
  assert.deepEqual(await processImage(Buffer.alloc(0)), { error: "broken" });
  const big = Buffer.concat([jpg, Buffer.alloc(8 * 1024 * 1024)]);
  assert.deepEqual(await processImage(big), { error: "size" });
  // 8000 × 6000 = 48 megapixels: a tiny file that would need a lot of memory to open.
  const bomb = await solid(8000, 6000).png({ compressionLevel: 9 }).toBuffer();
  assert.ok(bomb.length < 8 * 1024 * 1024);
  assert.deepEqual(await processImage(bomb), { error: "broken" });
});

test("tags are tidied: lower case, no duplicates, no symbols, at most 12; stored wrapped in commas for exact search", () => {
  assert.equal(normaliseTags(" Yoga, yoga ,Sleep  Tips, <b>x</b>, , योग "), ",yoga,sleep tips,bxb,योग,");
  assert.equal(normaliseTags(""), "");
  assert.equal(tagList(normaliseTags(Array.from({ length: 20 }, (_, i) => `t${i}`).join(","))).length, 12);
  assert.deepEqual(tagList(",a,b c,"), ["a", "b c"]);
});

test("title and description are required; description is what people who cannot see the picture hear", () => {
  assert.deepEqual(readMediaText("  Yoga   class ", " Two people  stretching "), { title: "Yoga class", alt: "Two people stretching" });
  assert.deepEqual(readMediaText("x", "A long enough description"), { error: "title" });
  assert.deepEqual(readMediaText("Yoga", "  "), { error: "alt" });
});

test("asset addresses and ids", () => {
  assert.equal(mediaPath("cabc"), "/api/media/cabc");
  assert.ok(isMediaId("cm4x1y2z3a4b5c6d7e8f9g0h1"));
  for (const bad of ["../etc/passwd", "abc", "C" + "a".repeat(24), "c" + "a".repeat(40)]) assert.equal(isMediaId(bad), false, bad);
  assert.equal(humanSize(2048), "2 KB");
  assert.equal(humanSize(3 * 1024 * 1024), "3.0 MB");
});

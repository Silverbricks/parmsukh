// Anatomy SRS: page and diagram publishing rules (education only, licensed and credited diagrams), hotspot parsing,
// image sizes, and the database paths: the seed creates drafts only, and public reads never show drafts.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createTestDb } from "../helpers/db.mjs";

const { url } = createTestDb("anatomy");
Object.assign(process.env, { DATABASE_URL: url, AUTH_SECRET: "test-secret-0123456789abcdef0123456789abcdef" });

const { db } = await import("../../src/lib/db.ts");
const rules = await import("../../src/lib/anatomy-rules.ts");
const anatomy = await import("../../src/lib/anatomy.ts");
const { seedAnatomy, ANATOMY_DRAFTS } = await import("../../prisma/anatomy-seed.ts");

after(async () => { await db.$disconnect(); });

const page = (o: Record<string, string> = {}) => ({
  kind: "PART", slug: "stomach", system: "digestive-system", title: "Stomach",
  summary: "The stomach stores and mixes food with digestive juices.",
  body: "The stomach is a muscular bag in the upper abdomen. It stores food, mixes it with acid and enzymes, and passes it on slowly to the small intestine.",
  sources: "https://training.seer.cancer.gov/anatomy/digestive/", ...o,
});
const diagram = (o: Record<string, string> = {}) => ({
  title: "Digestive system", imageFile: "abc.png", altText: "Diagram of the digestive system",
  description: "The digestive tract from the mouth through the oesophagus, stomach and intestines to the anus.",
  ...rules.SERVIER, ...o,
});

describe("systems and addresses", () => {
  test("13 systems, each with a valid address name", () => {
    assert.equal(rules.ANATOMY_SYSTEMS.length, 13);
    for (const s of rules.ANATOMY_SYSTEMS) assert.match(s.slug, rules.SLUG_RE);
    assert.equal(rules.isAnatomySystem("spine"), true);
    assert.equal(rules.isAnatomySystem("stomach"), false);
  });
  test("system pages live at /anatomy/{slug}, organ pages at /anatomy/organs/{slug}", () => {
    assert.equal(rules.anatomyHref({ kind: "SYSTEM", slug: "spine" }), "/anatomy/spine");
    assert.equal(rules.anatomyHref({ kind: "PART", slug: "stomach" }), "/anatomy/organs/stomach");
  });
  test("related slug lists drop anything that is not an address name", () => {
    assert.deepEqual(rules.splitSlugs(" ibs, Bad Slug ,acid-reflux,,"), ["ibs", "acid-reflux"]);
  });
});

describe("text parsing", () => {
  test("parts are 'Label: text' lines", () => {
    assert.deepEqual(rules.parseParts("Liver: makes bile\r\n\r\nGallbladder"), [{ label: "Liver", text: "makes bile" }, { label: "Gallbladder", text: "" }]);
  });
  test("body splits on blank lines and '## ' starts a heading", () => {
    assert.deepEqual(rules.parseBody("## How it works\n\nFirst line\nsame paragraph\n\nSecond"), [{ h: "How it works" }, { p: "First line same paragraph" }, { p: "Second" }]);
  });
});

describe("page rules", () => {
  test("a complete educational page can be published", () => {
    assert.equal(rules.pageProblem(page(), true), null);
  });
  test("saving a draft needs only the basics", () => {
    assert.equal(rules.pageProblem(page({ summary: "", body: "", sources: "" })), null);
    assert.equal(rules.pageProblem(page({ summary: "", body: "", sources: "" }), true), "summary");
  });
  test("bad type, address, system or title is refused", () => {
    assert.equal(rules.pageProblem(page({ kind: "OTHER" })), "kind");
    assert.equal(rules.pageProblem(page({ slug: "Stomach Page" })), "slug");
    assert.equal(rules.pageProblem(page({ system: "kidneys" })), "system");
    assert.equal(rules.pageProblem(page({ kind: "SYSTEM" })), "systemSlug", "a system page uses the system's own address");
    assert.equal(rules.pageProblem(page({ kind: "SYSTEM", slug: "digestive-system" })), null);
    assert.equal(rules.pageProblem(page({ title: "x" })), "title");
    assert.equal(rules.pageProblem(page({ summary: "x".repeat(401) })), "summaryLong");
  });
  test("publishing needs body text and sources", () => {
    assert.equal(rules.pageProblem(page({ body: "Too short." }), true), "body");
    assert.equal(rules.pageProblem(page({ sources: "  " }), true), "sources");
  });
  test("diagnosis, cure, dosing and prescribing wording blocks publishing", () => {
    for (const w of ["This page will diagnose stomach pain.", "Herbs that cure ulcers.", "Take a dose of 5 ml.", "Ask for a prescription.", "If it hurts, you have an ulcer."]) {
      assert.equal(rules.pageProblem(page({ body: `${page().body} ${w}` }), true), "clinical", w);
    }
  });
});

describe("diagram rules", () => {
  test("a licensed, credited, described diagram can be published", () => {
    assert.equal(rules.diagramProblem(diagram(), true), null);
  });
  test("each missing piece is named", () => {
    assert.equal(rules.diagramProblem(diagram({ title: "" })), "title");
    assert.equal(rules.diagramProblem(diagram({ imageFile: "" })), null, "a draft can wait for its image");
    assert.equal(rules.diagramProblem(diagram({ imageFile: "" }), true), "image");
    assert.equal(rules.diagramProblem(diagram({ altText: "" }), true), "alt");
    assert.equal(rules.diagramProblem(diagram({ description: "Short." }), true), "description");
    assert.equal(rules.diagramProblem(diagram({ sourceName: "" }), true), "sourceName");
    assert.equal(rules.diagramProblem(diagram({ sourceUrl: "http://smart.servier.com" }), true), "sourceUrl");
    assert.equal(rules.diagramProblem(diagram({ licence: "" }), true), "licence");
    assert.equal(rules.diagramProblem(diagram({ licenceUrl: "" }), true), "licenceUrl");
    assert.equal(rules.diagramProblem(diagram({ attribution: "Servier" }), true), "attribution");
  });
  test("the Servier credit names the source and licence", () => {
    assert.match(rules.SERVIER.attribution, /Servier Medical Art/);
    assert.match(rules.SERVIER.attribution, /CC BY 4\.0/);
  });
});

describe("hotspots", () => {
  test("valid hotspots are kept and rounded; malformed ones are dropped", () => {
    const hs = rules.parseHotspots(JSON.stringify([
      { id: "liver", label: " Liver ", x: 10.04, y: 20, w: 15, h: 10, part: "liver" },
      { label: "No size", x: 1, y: 1 },
      { label: "", x: 1, y: 1, w: 1, h: 1 },
      { label: "Off the edge", x: 90, y: 0, w: 20, h: 5 },
      { label: "Bad part", x: 0, y: 0, w: 5, h: 5, part: "Not A Slug", id: "<script>" },
      "junk",
    ]));
    assert.deepEqual(hs, [
      { id: "liver", label: "Liver", x: 10, y: 20, w: 15, h: 10, part: "liver" },
      { id: "h2", label: "Bad part", x: 0, y: 0, w: 5, h: 5 },
    ]);
  });
  test("bad JSON gives no hotspots, and at most 60 are read", () => {
    assert.deepEqual(rules.parseHotspots("{oops"), []);
    assert.deepEqual(rules.parseHotspots('{"a":1}'), []);
    const many = Array.from({ length: 80 }, (_, i) => ({ label: `L${i}`, x: 0, y: 0, w: 1, h: 1 }));
    assert.equal(rules.parseHotspots(JSON.stringify(many)).length, 60);
  });
});

describe("image size", () => {
  test("PNG, JPEG and WEBP headers give the pixel size", () => {
    const png = Buffer.alloc(32); png.writeUInt32BE(0x89504e47, 0); png.writeUInt32BE(640, 16); png.writeUInt32BE(480, 20);
    assert.deepEqual(rules.imageSize(png), { width: 640, height: 480 });
    const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 11, 8, 0x01, 0x2c, 0x01, 0x90, 3, 0, 0, 0, 0]);
    assert.deepEqual(rules.imageSize(jpg), { width: 400, height: 300 });
    const webp = Buffer.alloc(32); webp.write("RIFF", 0, "latin1"); webp.write("WEBPVP8X", 8, "latin1"); webp.writeUIntLE(799, 24, 3); webp.writeUIntLE(599, 27, 3);
    assert.deepEqual(rules.imageSize(webp), { width: 800, height: 600 });
    assert.deepEqual(rules.imageSize(Buffer.from("not an image at all, just text")), { width: 0, height: 0 });
  });
});

describe("database", () => {
  test("the seed creates the 13 system pages once, all as drafts, each with sources", async () => {
    await seedAnatomy(db);
    await seedAnatomy(db);
    const rows = await db.anatomyPage.findMany();
    assert.equal(rows.length, 13);
    assert.equal(ANATOMY_DRAFTS.length, 13);
    for (const r of rows) {
      assert.equal(r.status, "DRAFT");
      assert.equal(r.kind, "SYSTEM");
      assert.equal(r.slug, r.system);
      assert.ok(r.sources.trim(), `${r.slug} has sources`);
      assert.equal(rules.pageProblem(r, true), null, `${r.slug} is ready for review`);
    }
  });
  test("drafts are never public; a published page and published diagram are", async () => {
    assert.deepEqual(await anatomy.publishedSystems(), []);
    assert.equal(await anatomy.anatomyPage("SYSTEM", "digestive-system"), null);
    assert.deepEqual(await anatomy.publishedAnatomyHrefs(), []);

    const sys = await db.anatomyPage.update({ where: { slug: "digestive-system" }, data: { status: "PUBLISHED", publishedAt: new Date() } });
    const part = await db.anatomyPage.create({ data: { kind: "PART", slug: "stomach", system: "digestive-system", title: "Stomach", status: "DRAFT" } });
    await db.anatomyDiagram.create({ data: { pageId: sys.id, title: "Draft diagram", imageFile: "d.png", status: "DRAFT" } });
    await db.anatomyDiagram.create({ data: { pageId: sys.id, title: "Live diagram", imageFile: "l.png", status: "PUBLISHED", hotspots: '[{"label":"Liver","x":1,"y":1,"w":5,"h":5}]' } });
    await db.anatomyDiagram.create({ data: { pageId: sys.id, title: "No image", imageFile: "", status: "PUBLISHED" } });

    const got = await anatomy.anatomyPage("SYSTEM", "digestive-system");
    assert.ok(got);
    assert.deepEqual(got.diagrams.map((d) => d.title), ["Live diagram"]);
    assert.equal(got.diagrams[0].hotspots[0].label, "Liver");
    assert.deepEqual(got.organs, [], "draft organ pages are hidden");
    assert.equal(await anatomy.anatomyPage("PART", "stomach"), null);

    await db.anatomyPage.update({ where: { id: part.id }, data: { status: "PUBLISHED" } });
    const organ = await anatomy.anatomyPage("PART", "stomach");
    assert.equal(organ?.system?.slug, "digestive-system");
    assert.deepEqual((await anatomy.publishedAnatomyHrefs()).map((h) => h.href).sort(), ["/anatomy/digestive-system", "/anatomy/organs/stomach"]);
    assert.deepEqual((await anatomy.publishedSystems()).map((s) => s.slug), ["digestive-system"]);
  });
});

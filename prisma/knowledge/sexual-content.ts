/**
 * Loads every drafted Sexual Health page (prisma/knowledge/sexual-en-*.ts) and checks it against the catalogue and the
 * SRS template. Used by the seed, the unit test and `npx tsx prisma/knowledge/sexual-content.ts [file…]` (drafting check).
 */
import { readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { ShSeedArticle } from "./types";
import { SH_PAGES, type ShPage } from "./sexual-catalogue";
import { shTemplateProblems, shTopic } from "../../src/lib/sexual-health";

export const SH_CONTENT_DIR = __dirname;
export const shContentFiles = () => readdirSync(SH_CONTENT_DIR).filter((f) => /^sexual-en-[a-z0-9-]+\.ts$/.test(f)).sort();

/** The address of a catalogue page. */
export const shPageHref = (pg: ShPage) => `/sexual-health/${shTopic(pg.primary)}/${pg.slug}`;

export async function loadShContent(files = shContentFiles()): Promise<{ file: string; article: ShSeedArticle }[]> {
  const out: { file: string; article: ShSeedArticle }[] = [];
  for (const f of files) {
    const mod = await import(pathToFileURL(path.resolve(SH_CONTENT_DIR, path.basename(f))).href);
    for (const v of Object.values(mod)) if (Array.isArray(v)) for (const a of v as ShSeedArticle[]) out.push({ file: path.basename(f), article: a });
  }
  return out;
}

/** Problems per slug: unknown or duplicate slugs, template problems, broken internal links and related pages. */
export function shContentProblems(items: { file: string; article: ShSeedArticle }[]): Record<string, string[]> {
  const bySlug = new Map(SH_PAGES.map((pg) => [pg.slug, pg]));
  const hrefs = new Set(SH_PAGES.map(shPageHref));
  const seen = new Map<string, string>();
  const out: Record<string, string[]> = {};
  for (const { file, article: a } of items) {
    const p: string[] = [];
    const pg = bySlug.get(a.slug);
    if (!pg) p.push(`${file}: slug is not in the catalogue`);
    if (seen.has(a.slug)) p.push(`${file}: also drafted in ${seen.get(a.slug)}`);
    seen.set(a.slug, file);
    if (pg) p.push(...shTemplateProblems({ ...a, title: pg.title }, { sti: pg.sti, emergency: pg.emergency }));
    for (const r of a.related) if (!bySlug.has(r) || r === a.slug) p.push(`related: "${r}" is not another catalogue page`);
    for (const m of a.body.matchAll(/\]\((\/sexual-health\/[^)#\s]*)/g)) if (!hrefs.has(m[1]) && !/^\/sexual-health(\/[a-z-]+)?$/.test(m[1])) p.push(`link to unknown page ${m[1]}`);
    for (const m of a.body.matchAll(/\]\((\/(?!sexual-health)[^)\s]*)/g)) if (!/^\/(knowledge|anatomy|contact|find-care|ask-parmsukh|health-guidance)\b/.test(m[1])) p.push(`internal link outside the module: ${m[1]}`);
    if (p.length) out[a.slug] = p;
  }
  return out;
}

// Drafting check: npx tsx prisma/knowledge/sexual-content.ts [sexual-en-x.ts …]
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const files = process.argv.slice(2);
  loadShContent(files.length ? files : undefined).then((items) => {
    const probs = shContentProblems(items);
    for (const [slug, p] of Object.entries(probs)) console.log(`✘ ${slug}\n   - ${p.join("\n   - ")}`);
    const ok = items.length - Object.keys(probs).length;
    console.log(`${items.length} pages checked: ${ok} pass, ${Object.keys(probs).length} with problems. Catalogue: ${SH_PAGES.length} pages.`);
    process.exit(Object.keys(probs).length ? 1 : 0);
  });
}

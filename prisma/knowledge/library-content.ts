/**
 * Loads the drafted Natural Health & Treatment Library pages (prisma/knowledge/library-en-*.ts) and checks them against
 * the catalogue and the condition rules (src/lib/conditions.ts). Used by the seed, the unit test and
 * `npx tsx prisma/knowledge/library-content.ts [file…]` (drafting check).
 *
 * Drafts are sourced education. They never give doses, promise cures, recommend products or combinations, or speak as
 * if diagnosing the reader. Every page enters the review queue (In review) and is published only after a qualified
 * reviewer approves it.
 */
import { readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { LIBRARY_LISTINGS } from "./library-catalogue";
import { conditionProblems } from "../../src/lib/conditions";
import { SYSTEMS } from "../../src/lib/constants";

export type LibraryDraft = {
  /** A catalogue slug (prisma/knowledge/library-catalogue.ts) that has no linkTo. */
  slug: string;
  /** Free: plain-language overview (at least 60 characters). */
  summary: string;
  /** Free: common causes. */
  causes: string;
  /** Free: common signs, described generally. */
  symptoms: string;
  /** Free: who is more likely to be affected. */
  riskFactors: string;
  /** Free: how professionals usually assess it, in general terms. */
  diagnosis: string;
  /** Free: how mainstream medicine usually manages it, without doses or brand names. */
  conventionalCare: string;
  /** Premium: everyday self-care measures. */
  selfCare: string;
  /** Premium: prevention. */
  prevention: string;
  /** Premium: the detailed guide (types, course, living with it, general dietary guidance). */
  premiumGuide: string;
  /** Premium: natural approaches in general, with honest evidence. */
  naturalApproaches: string;
  /** Premium: homoeopathy references (traditional use; reliable evidence does not show effects beyond placebo). */
  homoeopathyInfo: string;
  /** Premium: Ayurveda references (traditional use, evidence and safety). */
  ayurvedaInfo: string;
  /** Premium: herbal references (traditional use, evidence and safety). */
  herbalInfo: string;
  /** ESTABLISHED | LIMITED | TRADITIONAL | INSUFFICIENT, for the natural approaches. Never ESTABLISHED with homoeopathy text. */
  evidenceLabel: "ESTABLISHED" | "LIMITED" | "TRADITIONAL" | "INSUFFICIENT";
  /** One sentence on the evidence and its limits. */
  evidenceNote: string;
  /** Free: precautions and contraindications specific to this condition. */
  precautions: string;
  /** Free: when to see a doctor. */
  seekHelp: string;
  /** Free: emergency warning signs (completes "Call … now if there is:"). */
  emergencySigns: string;
  /** Free: "Q: …" / "A: …" lines. */
  faqs: string;
  /** "Organisation – Page title – https://…" one per entry. */
  sources: string[];
  /** Practitioner categories to suggest (SYSTEMS keys). */
  practitionerSystems: string[];
  /** At most 160 characters. */
  seoDescription: string;
};

export const LIBRARY_CONTENT_DIR = __dirname;
export const libraryContentFiles = () => readdirSync(LIBRARY_CONTENT_DIR).filter((f) => /^library-en-[a-z0-9-]+\.ts$/.test(f)).sort();

export async function loadLibraryContent(files = libraryContentFiles()): Promise<{ file: string; draft: LibraryDraft }[]> {
  const out: { file: string; draft: LibraryDraft }[] = [];
  for (const f of files) {
    const mod = await import(pathToFileURL(path.resolve(LIBRARY_CONTENT_DIR, path.basename(f))).href);
    for (const v of Object.values(mod)) if (Array.isArray(v)) for (const d of v as LibraryDraft[]) out.push({ file: path.basename(f), draft: d });
  }
  return out;
}

const SOURCE = /^[^–\n]{2,} – [^\n]{3,} – https:\/\/[^\s]+$/;

/** The condition fields a draft becomes (the same rules the CMS applies). */
export function draftFields(d: LibraryDraft) {
  const l = LIBRARY_LISTINGS.find((x) => x.slug === d.slug);
  return {
    name: l?.name ?? d.slug, altNames: l?.altNames ?? "", category: l?.category ?? "", extraCategories: (l?.also ?? []).join(","),
    summary: d.summary, causes: d.causes, symptoms: d.symptoms, riskFactors: d.riskFactors, diagnosis: d.diagnosis, conventionalCare: d.conventionalCare,
    selfCare: d.selfCare, prevention: d.prevention, premiumGuide: d.premiumGuide, naturalApproaches: d.naturalApproaches,
    homoeopathyInfo: d.homoeopathyInfo, ayurvedaInfo: d.ayurvedaInfo, herbalInfo: d.herbalInfo, evidenceLabel: d.evidenceLabel, evidenceNote: d.evidenceNote,
    precautions: d.precautions, seekHelp: d.seekHelp, emergencySigns: d.emergencySigns, faqs: d.faqs, sources: d.sources.join("\n"),
    practitionerSystems: d.practitionerSystems.join(","), seoDescription: d.seoDescription,
  };
}

/** Problems per slug: unknown, linked or duplicate slugs, the condition rules, and the drafting template. */
export function libraryContentProblems(items: { file: string; draft: LibraryDraft }[]): Record<string, string[]> {
  const seen = new Map<string, string>();
  const out: Record<string, string[]> = {};
  for (const { file, draft: d } of items) {
    const p: string[] = [];
    const l = LIBRARY_LISTINGS.find((x) => x.slug === d.slug);
    if (!l) p.push(`${file}: slug is not in the catalogue`);
    else if (l.linkTo) p.push(`${file}: this condition links to ${l.linkTo} and must not be drafted again`);
    if (seen.has(d.slug)) p.push(`${file}: also drafted in ${seen.get(d.slug)}`);
    seen.set(d.slug, file);
    p.push(...conditionProblems(draftFields(d)));
    for (const [k, min] of [["causes", 80], ["symptoms", 80], ["riskFactors", 60], ["diagnosis", 60], ["conventionalCare", 80], ["selfCare", 80], ["prevention", 60], ["premiumGuide", 400], ["precautions", 60], ["seekHelp", 40], ["emergencySigns", 20], ["evidenceNote", 20]] as const) {
      if (d[k].trim().length < min) p.push(`${k}: write at least ${min} characters`);
    }
    if (!d.naturalApproaches.trim()) p.push("naturalApproaches: required");
    if (d.sources.length < 3) p.push("sources: at least three");
    for (const s of d.sources) if (!SOURCE.test(s)) p.push(`source not in "Organisation – Title – https://…" form: ${s.slice(0, 80)}`);
    for (const s of d.practitionerSystems) if (!(s in SYSTEMS)) p.push(`unknown practitioner system ${s}`);
    if (!d.seoDescription.trim()) p.push("seoDescription: required");
    if (d.faqs.trim() && !/^Q:/m.test(d.faqs)) p.push("faqs: use Q:/A: lines");
    if (p.length) out[d.slug] = p;
  }
  return out;
}

// Drafting check: npx tsx prisma/knowledge/library-content.ts [library-en-x.ts …]
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const files = process.argv.slice(2);
  loadLibraryContent(files.length ? files : undefined).then((items) => {
    const probs = libraryContentProblems(items);
    for (const [slug, p] of Object.entries(probs)) console.log(`✘ ${slug}\n   - ${p.join("\n   - ")}`);
    const drafted = new Set(items.map((i) => i.draft.slug));
    const missing = LIBRARY_LISTINGS.filter((l) => !l.linkTo && !drafted.has(l.slug)).map((l) => l.slug);
    console.log(`${items.length} pages checked: ${items.length - Object.keys(probs).length} pass, ${Object.keys(probs).length} with problems. Not drafted yet: ${missing.length}${missing.length && missing.length < 20 ? ` (${missing.join(", ")})` : ""}.`);
    process.exit(Object.keys(probs).length ? 1 : 0);
  });
}

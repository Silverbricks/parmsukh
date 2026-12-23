/**
 * Natural Health & Treatment Library starter content (owner request 22 Dec 2026, decisions 23 Dec 2026). Runs at every
 * container start after the Sexual Health move; idempotent.
 *
 * - The 82 catalogue entries (84 listings) are added In review: 67 sourced drafts and 15 linked entries that stand for
 *   existing Sexual Health pages (their card text is that page's summary). Nothing is ever published here.
 * - Text is refreshed only while an entry is an untouched seeded draft: seed author, In review, and no signed-in person
 *   has ever acted on it (audit log). Anything a person has worked on is never overwritten.
 * - The owner's formula ingredient lists (erectile dysfunction, kidney stones) are added as Drafts with the owner's
 *   ingredients only. Contraindications, interactions, pregnancy review and purity checks are left for the reviewing
 *   practitioner to complete: a formula cannot be submitted or approved until they are (src/lib/health-library.ts).
 */
import type { PrismaClient } from "@prisma/client";
import { LIBRARY_LISTINGS } from "./knowledge/library-catalogue";
import { draftFields, loadLibraryContent } from "./knowledge/library-content";
import { loadShContent } from "./knowledge/sexual-content";
import { formulaCode } from "../src/lib/health-library";

export const LIBRARY_SEED_AUTHOR = "seed:health-library";

const NCCIH_HOM = "NCCIH – Homeopathy – https://www.nccih.nih.gov/health/homeopathy";
const NCCIH_AYU = "NCCIH – Ayurvedic Medicine: In Depth – https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth";
const OWNER = "Ingredient list supplied by the PARMSUKH owner (22 Dec 2026) for practitioner review. It is not a validated treatment formula.";

/** The owner's ingredient lists, exactly as supplied (potencies recorded, not verified). */
const FORMULAS = [
  {
    key: "ed-homoeopathy", condition: "erectile-dysfunction", name: "Homoeopathic materia medica references for erectile dysfunction", system: "HOMOEOPATHY",
    ingredients: "Acidum Phosphoricum\nSelenium\nAvena Sativa\nNux Vomica", potency: "30 (as supplied for each remedy; not verified)",
    evidenceLabel: "INSUFFICIENT", evidenceNote: "NCCIH: there is little evidence to support homoeopathy as an effective treatment for any specific condition; no reliable clinical evidence for erectile dysfunction.",
    sources: NCCIH_HOM,
  },
  {
    key: "ed-ayurveda", condition: "erectile-dysfunction", name: "Ayurvedic ingredient references for erectile dysfunction (owner list, not a combination)", system: "AYURVEDA",
    ingredients: "Ashwagandha\nShilajit\nKesar (saffron)\nAbhrak Bhasma\nChandi Bhasma", potency: "",
    evidenceLabel: "INSUFFICIENT", evidenceNote: "No independent evidence supports these ingredients, alone or combined, as a treatment for erectile dysfunction. NCCIH warns that some Ayurvedic products contain lead, mercury or arsenic.",
    sources: NCCIH_AYU,
  },
  {
    key: "ks-homoeopathy", condition: "kidney-stones", name: "Homoeopathic materia medica references for kidney stones", system: "HOMOEOPATHY",
    ingredients: "Berberis Vulgaris (confirm the intended ingredient name)\nSilicea", potency: "Silicea 6X (as supplied; not verified)",
    evidenceLabel: "INSUFFICIENT", evidenceNote: "NCCIH: there is little evidence to support homoeopathy as an effective treatment for any specific condition. Not shown to dissolve or pass kidney stones.",
    sources: NCCIH_HOM,
  },
  {
    key: "ks-ayurveda", condition: "kidney-stones", name: "Ayurvedic ingredient references for kidney stones", system: "AYURVEDA",
    ingredients: "Patharchatta (Bryophyllum pinnatum)\nRadish (mooli), as a dietary ingredient", potency: "",
    evidenceLabel: "TRADITIONAL", evidenceNote: "Traditional references, not proven stone-dissolving treatments. Treatment depends on stone size, location and type.",
    sources: `${NCCIH_AYU}\nhealthdirect – Kidney stones – https://www.healthdirect.gov.au/kidney-stones`,
  },
] as const;

export async function seedHealthLibrary(db: PrismaClient) {
  const out = { added: 0, refreshed: 0, formulas: 0 };
  const drafts = new Map((await loadLibraryContent()).map(({ draft }) => [draft.slug, draft]));
  const shSummaries = new Map((await loadShContent()).map(({ article }) => [article.slug, article.summary]));
  const untouched = async (row: { id: string; authorId: string; status: string; reviewerId: string | null; reviewNote: string; publishedAt: Date | null }) =>
    row.authorId === LIBRARY_SEED_AUTHOR && row.status === "IN_REVIEW" && !row.reviewerId && !row.reviewNote && !row.publishedAt
    && (await db.auditLog.count({ where: { entityId: row.id, userId: { not: null } } })) === 0;

  for (const l of LIBRARY_LISTINGS) {
    let data: Record<string, unknown>;
    if (l.linkTo) {
      const summary = shSummaries.get(l.linkTo.split("/").pop()!) ?? "";
      if (summary.trim().length < 40) continue; // no card text yet
      data = { name: l.name, altNames: l.altNames ?? "", category: l.category, extraCategories: (l.also ?? []).join(","), linkTo: l.linkTo, summary, seekHelp: "", emergencySigns: "" };
    } else {
      const d = drafts.get(l.slug);
      if (!d) continue;
      data = { ...draftFields(d), linkTo: "" };
    }
    const row = await db.healthCondition.findUnique({ where: { slug: l.slug } });
    if (!row) {
      await db.healthCondition.create({ data: { ...(data as { name: string; category: string; summary: string; seekHelp: string; emergencySigns: string }), slug: l.slug, access: "PREMIUM", status: "IN_REVIEW", submittedAt: new Date(), authorId: LIBRARY_SEED_AUTHOR } });
      out.added++;
    } else if (await untouched(row)) {
      const changed = Object.entries(data).some(([k, v]) => (row as Record<string, unknown>)[k] !== v);
      if (changed) { await db.healthCondition.update({ where: { id: row.id }, data }); out.refreshed++; }
    }
  }

  // Formula drafts: added once (marker in the counter table), never changed afterwards.
  for (const f of FORMULAS) {
    const marker = `formulaSeed.${f.key}`;
    if (await db.counter.findUnique({ where: { name: marker } })) continue;
    const condition = await db.healthCondition.findUnique({ where: { slug: f.condition }, select: { id: true } });
    if (!condition) continue;
    const n = await db.counter.upsert({ where: { name: "formulaNo" }, create: { name: "formulaNo", value: 1 }, update: { value: { increment: 1 } } });
    await db.healthFormula.create({
      data: {
        code: formulaCode(n.value), conditionId: condition.id, name: f.name, system: f.system, ingredients: f.ingredients, potency: f.potency,
        traditionalUse: OWNER, evidenceLabel: f.evidenceLabel, evidenceNote: f.evidenceNote, sources: f.sources, status: "DRAFT", authorId: LIBRARY_SEED_AUTHOR,
      },
    });
    await db.counter.create({ data: { name: marker, value: 1 } });
    out.formulas++;
  }
  return out;
}

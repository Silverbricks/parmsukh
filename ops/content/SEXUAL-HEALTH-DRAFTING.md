# Sexual Health & Reproductive Wellness – drafting guide

Owner SRS v1.0 (20 Dec 2026). Every page drafted under this guide enters the review queue (In review → editorial
review → clinical review). Nothing is published until a qualified reviewer approves it. Drafts are labelled
"PARMSUKH Content Team (AI-assisted draft)".

## Where things live

- Catalogue (titles, categories, alternative names, emergency/STI flags): `prisma/knowledge/sexual-catalogue.ts`.
  Do not change it while drafting; a content file only supplies the text of a page whose slug is in the catalogue.
- Template rules: `src/lib/sexual-health.ts` (`SH_HEADINGS`, `shTemplateProblems`).
- Content files: `prisma/knowledge/sexual-en-<batch>.ts`, one exported array of `ShSeedArticle` (see `types.ts`).
- Check a file: `npx tsx prisma/knowledge/sexual-content.ts sexual-en-<batch>.ts` (must print "0 with problems").

## File shape

```ts
import type { ShSeedArticle } from "./types";

// Drafted <date> for owner review. AI-assisted; every reference was opened and checked when drafted.
export const SH_<BATCH>: ShSeedArticle[] = [
  {
    slug: "testicular-torsion",
    summary: "…1–2 plain sentences, under 400 characters…",
    seoTitle: "Testicular torsion: symptoms and emergency care",   // ≤ 65 characters, honest, no promises
    seoDescription: "…≤ 160 characters, factual, no claims…",
    facts: `Common signs: …
See a doctor: …
Urgent: …`,                                                         // optional "At a glance" lines, "Label: value"
    body: `…markdown-lite, the thirteen sections…`,
    references: `Title – Publisher, Year. https://…
…`,                                                                // 4–10 lines, each ending in an https link
    related: ["epididymitis", "testicular-pain"],                   // 2–6 other catalogue slugs
  },
];
```

Use template literals (backticks) for `facts`, `body` and `references`; escape any backtick or `${` inside them.

## Body: the thirteen sections, exactly these H2 headings in this order

1. `## Overview`: medical name, common names, a plain definition, the body system involved, who it affects (men, women, everyone).
2. `## Symptoms`: common, early, severe; which symptoms need urgent attention; how they vary between people.
3. `## Causes`: primary and secondary causes; hormonal, psychological, lifestyle, medical and medicine-related factors where relevant.
4. `## Risk factors`: age, lifestyle, existing conditions, family history where relevant, other factors.
5. `## Types and classification`: recognised clinical types, severity scales only where established, acute or chronic, associated conditions.
6. `## Diagnosis`: history, examination, laboratory tests, imaging, specialist assessment, what else it can be (differential).
7. `## Conventional medical treatment`: standard options in general terms; prescription treatment named as a class ("antibiotics", "PDE5 inhibitors") without doses; surgery where indicated; psychological therapy; referral; what outcomes to expect.
8. `## Lifestyle and prevention`: activity, nutrition, sleep, stress, smoking and alcohol, prevention, sexual wellbeing education.
9. `## Homoeopathy: traditional use and evidence`
10. `## Ayurveda: traditional understanding and evidence`
11. `## Herbal medicine: traditional use and evidence`
12. `## When to see a doctor`: routine visit, specialist, urgent care, emergency warning signs.
13. `## Frequently asked questions`: 8–12 `### Question?` headings (each ends with "?"), each answered in 2–5 plain sentences.

Section 14, References, is the `references` field, not part of the body.

Formatting (markdown-lite, no HTML): `### Sub-heading`, blank line between paragraphs, `- ` bullets, `1. ` numbered
lists, `**bold**`, links `[text](/sexual-health/<category>/<slug>)` or `[text](https://…)`, and boxes on their own line:

- `E> …` red emergency box. **Required** on emergency pages (catalogue `emergency: true`), e.g.
  `E> Sudden severe pain in a testicle is an emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.`
  Follow it with a line `[[find-help]]` (shows the visitor's emergency numbers).
- `!> …` warning box, `i> …` information box, `T> …` "traditional belief" box, `S> …` "what science says" box.

## The three traditional-medicine sections (SRS §11.1, §11.4)

Each must contain a `!>` or `i>` box that states the evidence honestly and that it does not replace medical
assessment or treatment. Describe traditional use (`T>`) separately from evidence (`S>`). Say clearly when good
clinical evidence is lacking. Never:

- present a remedy as a cure, as proven, or as an alternative to medical treatment;
- give a dose, potency schedule, preparation amount or product name;
- recommend stopping or changing prescribed medicine;
- make fertility or sexual-performance promises.

Mention known safety issues: herb–drug interactions (for example with blood thinners, antidepressants, diabetes or
blood-pressure medicines), pregnancy and breastfeeding, liver and kidney concerns, heavy metals in some Ayurvedic
products, and adulteration of "sexual enhancement" products with undeclared prescription drugs (documented by
regulators such as the US FDA and Australia's TGA). India's Drugs and Magic Remedies Act applies: education only,
no promotion of any remedy for sexual disorders, impotence or infertility.

## Infection pages (catalogue `sti: true`, SRS §6)

Conventional diagnosis and treatment come first. The body must include these H3 headings (inside the appropriate
sections): `### How it spreads`, `### Testing`, `### Partner notification and testing`, `### Complications`. Cover
what it is, transmission, symptoms, that it is often symptomless, testing, conventional treatment, prevention,
partner testing, complications and when to get urgent care. Each traditional section must say in a `!>` box that
the approach **cannot treat the infection or replace medical treatment**. (The checker looks for a `!>` line containing
"not/never/cannot" and "treat/cure/substitute/replace".)

## References (SRS §7 section 14)

- 4–10 per page; each line `Title – Publisher, Year. https://…`; https only; the year of publication or last review.
- Prefer, in this order: clinical guidelines (WHO, NICE and NICE CKS, CDC STI Treatment Guidelines 2021, BASHH,
  EAU, AUA, ACOG, RCOG, RANZCOG, ICMR, Australian STI Management Guidelines), government health sites (NHS, MedlinePlus,
  healthdirect Australia, NIH, NCCIH for herbs), recognised medical organisations, then peer-reviewed reviews
  (PubMed or the journal site; Cochrane reviews for evidence questions).
- **Open every link before you use it** and check that the page exists and says what you cite it for. Never write a
  reference from memory without opening it. If a page cannot be opened, leave that reference out. Never invent a title,
  author, year, PubMed ID or address. Stable pages (an NHS condition page, a WHO fact sheet, a guideline's landing
  page) are better than deep links that may change.

## Style

- British English (oestrogen, haematospermia, homoeopathy, gonorrhoea, paediatric). Plain language; explain any
  medical term in brackets the first time. Inclusive, calm, non-judgemental; no shame or scare wording.
- Readers are in India, Australia and elsewhere: give emergency numbers as "112 in India, 000 in Australia, or your
  local emergency number"; do not assume one health system.
- Education only: no diagnosis of the reader, no personal treatment advice, no doses, no prices, no product or
  brand names, no links to the PARMSUKH shop.
- Facts only where the sources support them; numbers (prevalence, success rates) only with a reference that states them.
- About 1,200–2,200 words of body per page. No placeholder text, no "lorem", no "TBD".
- Existing Men's Health pages (catalogue `existing: true` or `restore: true`) keep their slug; rewrite them in the
  new template, reusing what is accurate in the old text (files `prisma/knowledge/mens-en-*.ts`). Pages that were
  men-only but now serve everyone (catalogue `audience: "all"`, e.g. the STI pages, low libido) must cover all genders.

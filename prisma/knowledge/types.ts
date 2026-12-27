// Seed content for the Natural Health Knowledge Centre. Body format: see the comment at the top of src/lib/knowledge.ts.
// All seeded medical content enters the review queue (IN_REVIEW) in production: a Content Reviewer must approve it.

export type KnowledgeCategorySlug = "understanding" | "medicines" | "evidence" | "safety" | "life-stages" | "getting-help";

export type WellnessCategorySlug =
  | "introduction" | "nutrition" | "physical-wellness" | "mental-wellness" | "sleep-and-rest" | "hydration-and-body-care"
  | "yoga-and-breathing" | "environmental-wellness" | "healthy-ageing" | "personal-care" | "family-and-community" | "daily-planning";

export type PhysioCategorySlug =
  | "physio-about" | "physio-types"
  | "physio-neck" | "physio-shoulder" | "physio-back" | "physio-elbow-wrist-hand" | "physio-hip-pelvis" | "physio-knee" | "physio-ankle-foot" | "physio-other-conditions"
  | "physio-ex-neck-shoulder" | "physio-ex-back-core" | "physio-ex-hip-knee" | "physio-ex-ankle-foot" | "physio-ex-hand-wrist" | "physio-ex-balance-mobility"
  | "physio-rehabilitation" | "physio-posture" | "physio-techniques" | "physio-age-groups" | "physio-safety";

export type LifestyleCategorySlug =
  | "ls-understanding-health"
  | "ls-nutrition-basics" | "ls-macronutrients" | "ls-vitamins" | "ls-minerals" | "ls-fibre-digestion" | "ls-hydration" | "ls-food-library"
  | "ls-diet-types" | "ls-meal-planning" | "ls-weight" | "ls-exercise" | "ls-sleep" | "ls-mental-wellness"
  | "ls-daily-habits" | "ls-hygiene" | "ls-age-groups" | "ls-special-topics";

export type MensHealthCategorySlug =
  | "mh-sexual" | "mh-reproductive" | "mh-genital" | "mh-hormones" | "mh-prostate-urinary" | "mh-general" | "mh-mental" | "mh-lifestyle";

export type BlogCategorySlug =
  | "blog-homoeopathy" | "blog-ayurveda" | "blog-herbal-wellness" | "blog-skin-hair" | "blog-digestive-health" | "blog-womens-wellness"
  | "blog-childrens-wellness" | "blog-mens-wellness" | "blog-lifestyle-wellness" | "blog-nutrition" | "blog-health-research" | "blog-natural-health-awareness";

export type NewsCategorySlug = "news-public-health" | "news-research" | "news-medicine-safety" | "news-prevention";

export type AyurvedaCategorySlug =
  | "ay-about" | "ay-doshas" | "ay-daily-routine" | "ay-diet" | "ay-herbs" | "ay-therapies" | "ay-evidence" | "ay-safety";

export type SeedArticle<C extends string = KnowledgeCategorySlug> = {
  slug: string;                     // URL: <system base>/<slug>, unique across all systems
  category: C;
  sort: number;                     // order within the category
  title: string;                    // H1; plain language
  summary: string;                  // 1–2 sentences, under 400 characters (cards and meta fallback)
  seoTitle: string;                 // unique, honest, under ~60 characters, never "cure" promises
  seoDescription: string;           // under 160 characters
  body: string;                     // markdown-lite
  references: string;               // one per line: "Title – Publisher, Year. https://…" (https only)
  related: string[];                // other article slugs
  facts?: string;                   // optional "At a glance" lines "Label: value"
};

export type SeedFaq<C extends string = KnowledgeCategorySlug> = {
  sort: number;                     // 1–25 in the SRS order
  category: C;
  question: string;
  answer: string;                   // markdown-lite, short (2–6 sentences), may link to articles
  references: string;               // one per line as above (may be empty if the answer only links to an article that has them)
  article?: string;                 // slug of the article that explains more
};

export type SeedCategory<C extends string = KnowledgeCategorySlug> = { slug: C; name: string; description: string; sort: number; section?: string; bodyParts?: string; active?: boolean };

/**
 * Draft translation of the seeded content for one language. Loaded as ContentTranslation DRAFTS only: a person who
 * reads the language must review and approve each one before it is shown (no unreviewed machine translation).
 */
export type SeedTranslation<C extends string = KnowledgeCategorySlug> = {
  categories: Record<C, { name: string; description: string }>;
  articles: Record<string, { title: string; summary: string; body: string; seoTitle: string; seoDescription: string }>;
  faqs: Record<number, { question: string; answer: string }>;   // keyed by SeedFaq.sort
};

/**
 * A Sexual Health condition page (owner SRS v1.0, 20 Dec 2026). Its category, other categories, alternative names and
 * flags come from the catalogue (sexual-catalogue.ts) by slug, so a content file cannot file a page in the wrong place.
 * Body: the thirteen sections of SH_HEADINGS (src/lib/sexual-health.ts); references are section 14.
 */
export type ShSeedArticle = {
  slug: string;
  summary: string;
  seoTitle: string;
  seoDescription: string;
  facts?: string;
  body: string;
  references: string;
  related: string[];
};

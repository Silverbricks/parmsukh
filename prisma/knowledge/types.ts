// Seed content for the Natural Health Knowledge Centre. Body format: see the comment at the top of src/lib/knowledge.ts.
// All seeded medical content enters the review queue (IN_REVIEW) in production: a Content Reviewer must approve it.

export type KnowledgeCategorySlug = "understanding" | "medicines" | "evidence" | "safety" | "life-stages" | "getting-help";

export type SeedArticle = {
  slug: string;                     // URL: /knowledge-centre/<slug>
  category: KnowledgeCategorySlug;
  sort: number;                     // order within the category
  title: string;                    // H1; plain language
  summary: string;                  // 1–2 sentences, under 400 characters (cards and meta fallback)
  seoTitle: string;                 // unique, honest, under ~60 characters, never "cure" promises
  seoDescription: string;           // under 160 characters
  body: string;                     // markdown-lite
  references: string;               // one per line: "Title – Publisher, Year. https://…" (https only)
  related: string[];                // other article slugs
};

export type SeedFaq = {
  sort: number;                     // 1–25 in the SRS order
  category: KnowledgeCategorySlug;
  question: string;
  answer: string;                   // markdown-lite, short (2–6 sentences), may link to articles
  references: string;               // one per line as above (may be empty if the answer only links to an article that has them)
  article?: string;                 // slug of the article that explains more
};

export type SeedCategory = { slug: KnowledgeCategorySlug; name: string; description: string; sort: number };

/**
 * Draft translation of the seeded content for one language. Loaded as ContentTranslation DRAFTS only: a person who
 * reads the language must review and approve each one before it is shown (no unreviewed machine translation).
 */
export type SeedTranslation = {
  categories: Record<KnowledgeCategorySlug, { name: string; description: string }>;
  articles: Record<string, { title: string; summary: string; body: string; seoTitle: string; seoDescription: string }>;
  faqs: Record<number, { question: string; answer: string }>;   // keyed by SeedFaq.sort
};

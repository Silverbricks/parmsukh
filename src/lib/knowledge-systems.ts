/**
 * One knowledge engine, several independent educational systems. Each system has its own categories, articles,
 * FAQs and public address, but they share the same database tables, review workflow, translations and admin.
 * Pure module (no server-only imports) so seeds and tests can use it.
 */
export const KNOWLEDGE_SYSTEMS = {
  HOMOEOPATHY: { base: "/knowledge-centre" },
  WELLNESS: { base: "/library/natural-wellness" },
} as const;

export type KnowledgeSystem = keyof typeof KNOWLEDGE_SYSTEMS;
export const KNOWLEDGE_SYSTEM_KEYS = Object.keys(KNOWLEDGE_SYSTEMS) as KnowledgeSystem[];

export const isKnowledgeSystem = (s: unknown): s is KnowledgeSystem => typeof s === "string" && s in KNOWLEDGE_SYSTEMS;

/** Public address of a system's hub, or of one of its articles. */
export function knowledgeHref(system: string, slug?: string) {
  const base = isKnowledgeSystem(system) ? KNOWLEDGE_SYSTEMS[system].base : KNOWLEDGE_SYSTEMS.HOMOEOPATHY.base;
  return slug ? `${base}/${slug}` : base;
}

/** Category listing address. The Homoeopathy centre lists categories on its hub page. */
export function knowledgeCategoryHref(system: string, slug: string) {
  return system === "HOMOEOPATHY" ? `/knowledge-centre#topic-${slug}` : `${knowledgeHref(system)}/categories/${slug}`;
}

/** Article slugs are unique across all systems and may not shadow a fixed page in any system. */
export const RESERVED_SLUGS = new Set(["faqs", "ask-parmsukh", "understand-your-medicine-label", "categories", "tools", "search", "research"]);

/**
 * Per-claim evidence labels, shared by every system. Written in an article as a line such as
 * "[evidence:moderate] Regular walking is linked with …".
 */
export const EVIDENCE_LEVELS = ["strong", "moderate", "limited", "traditional", "none"] as const;
export type EvidenceLevel = (typeof EVIDENCE_LEVELS)[number];

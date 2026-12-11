/**
 * One knowledge engine, several independent educational systems. Each system has its own categories, articles,
 * FAQs and public address, but they share the same database tables, review workflow, translations and admin.
 * Pure module (no server-only imports) so seeds and tests can use it.
 *
 * Systems with `sections` use two-level addresses: a category belongs to a section and its articles live at
 * <base>/<section>/<slug> (e.g. /physiotherapy/conditions/back-pain). Other systems use <base>/<slug>.
 */
export const PHYSIO_SECTIONS = ["about", "types", "conditions", "exercises", "rehabilitation", "posture", "treatment-techniques", "age-groups", "safety"] as const;
export type PhysioSection = (typeof PHYSIO_SECTIONS)[number];
/** Lifestyle Guidance sections (Lifestyle SRS §3, §21 addresses). */
export const LIFESTYLE_SECTIONS = ["health", "nutrition", "healthy-diet", "meal-planning", "weight-management", "exercise", "sleep", "mental-wellness", "healthy-habits", "age-based-guidance", "special-topics"] as const;
export type LifestyleSection = (typeof LIFESTYLE_SECTIONS)[number];

type SystemConfig = {
  base: string;
  sections: readonly string[];
  ns?: string;                     // message namespace of a sectioned system: <ns>.section.<section>.title / .intro
  bodyParts?: boolean;             // categories can be placed on the body explorer
  levelSections?: readonly string[]; // sections whose pages can be filtered by the "Difficulty:" fact
};
export const KNOWLEDGE_SYSTEMS = {
  HOMOEOPATHY: { base: "/knowledge-centre", sections: [] },
  WELLNESS: { base: "/library/natural-wellness", sections: [] },
  PHYSIOTHERAPY: { base: "/physiotherapy", sections: PHYSIO_SECTIONS, ns: "physio", bodyParts: true, levelSections: ["exercises"] },
  LIFESTYLE: { base: "/lifestyle-guidance", sections: LIFESTYLE_SECTIONS, ns: "lifestyle", levelSections: ["exercise"] },
  MENS_HEALTH: { base: "/mens-health", sections: [] },
} as const satisfies Record<string, SystemConfig>;

export type KnowledgeSystem = keyof typeof KNOWLEDGE_SYSTEMS;
export const KNOWLEDGE_SYSTEM_KEYS = Object.keys(KNOWLEDGE_SYSTEMS) as KnowledgeSystem[];

export const isKnowledgeSystem = (s: unknown): s is KnowledgeSystem => typeof s === "string" && s in KNOWLEDGE_SYSTEMS;
export const systemSections = (system: string): readonly string[] => (isKnowledgeSystem(system) ? KNOWLEDGE_SYSTEMS[system].sections : []);
const config = (system: string): SystemConfig | null => (isKnowledgeSystem(system) ? KNOWLEDGE_SYSTEMS[system] : null);
/** Message key of a section's title or intro, e.g. physio.section.conditions.title. */
export const sectionKey = (system: string, section: string, part: "title" | "intro" = "title") => `${config(system)?.ns ?? "knowledge"}.section.${section}.${part}`;
export const systemNs = (system: string) => config(system)?.ns ?? "knowledge";
export const usesBodyParts = (system: string) => Boolean(config(system)?.bodyParts);
export const levelSection = (system: string, section: string) => Boolean(config(system)?.levelSections?.includes(section));

/**
 * Public address of a system's hub, or of one of its articles. For sectioned systems pass the category's section;
 * without it the address is <base>/<slug>, which redirects to the article's proper address.
 */
export function knowledgeHref(system: string, slug?: string, section?: string) {
  const base = isKnowledgeSystem(system) ? KNOWLEDGE_SYSTEMS[system].base : KNOWLEDGE_SYSTEMS.HOMOEOPATHY.base;
  if (!slug) return base;
  return section && systemSections(system).includes(section) ? `${base}/${section}/${slug}` : `${base}/${slug}`;
}

/** Category listing address. The Homoeopathy centre lists categories on its hub page. */
export function knowledgeCategoryHref(system: string, slug: string, section?: string) {
  if (system === "HOMOEOPATHY") return `/knowledge-centre#topic-${slug}`;
  if (systemSections(system).length) return section && systemSections(system).includes(section) ? `${knowledgeHref(system)}/${section}#cat-${slug}` : knowledgeHref(system);
  return `${knowledgeHref(system)}/categories/${slug}`;
}

/** Article slugs are unique across all systems and may not shadow a fixed page in any system. */
export const RESERVED_SLUGS = new Set([
  "faqs", "faq", "ask-parmsukh", "understand-your-medicine-label", "categories", "tools", "search", "research",
  "body-parts", "find-physiotherapist", "videos", "ask", "contact", "private-help", ...PHYSIO_SECTIONS, ...LIFESTYLE_SECTIONS,
]);

/**
 * Per-claim evidence labels, shared by every system. Written in an article as a line such as
 * "[evidence:moderate] Regular walking is linked with …".
 */
export const EVIDENCE_LEVELS = ["strong", "moderate", "limited", "traditional", "none"] as const;
export type EvidenceLevel = (typeof EVIDENCE_LEVELS)[number];

/** Body regions of the Physiotherapy body explorer. Categories list the regions they cover (KnowledgeCategory.bodyParts). */
export const BODY_PARTS = {
  front: ["head-neck", "shoulder", "chest", "arm-elbow", "wrist-hand", "abdomen", "hip", "knee", "ankle-foot"],
  back: ["head-neck", "upper-back", "shoulder", "lower-back", "glutes", "hamstrings", "knee", "calf"],
} as const;
export const ALL_BODY_PARTS = [...new Set([...BODY_PARTS.front, ...BODY_PARTS.back])];
export const splitBodyParts = (s: string) => s.split(",").map((x) => x.trim()).filter((x) => (ALL_BODY_PARTS as string[]).includes(x));

/** "Label: value" lines of an article's "At a glance" box. */
export function parseFacts(s: string): { label: string; value: string }[] {
  return s.replace(/\r\n/g, "\n").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const i = l.indexOf(":");
    return i > 0 ? { label: l.slice(0, i).trim(), value: l.slice(i + 1).trim() } : { label: "", value: l };
  }).filter((f) => f.value);
}

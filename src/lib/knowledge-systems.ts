/**
 * One knowledge engine, several independent educational systems. Each system has its own categories, articles,
 * FAQs and public address, but they share the same database tables, review workflow, translations and admin.
 * Pure module (no server-only imports) so seeds and tests can use it.
 *
 * Addresses (URL SRS, approved migration sheet): every article has one canonical address under /knowledge/{slug},
 * except Physiotherapy exercises (/knowledge/exercises/{slug}), Sexual Health conditions (/sexual-health/{category}/{slug},
 * owner decision 20 Dec 2026; the Men's Health condition pages moved there) and blog posts (/blogs/{slug}).
 * `base` is the system's hub; sectioned systems list a section at <base>/<section> (two Physiotherapy sections
 * moved into Knowledge, see sectionHref).
 */
import { PHYSIO_KNOWLEDGE_SECTIONS, SH_BASE, shTopic } from "./url-map";

export const PHYSIO_SECTIONS = ["about", "types", "conditions", "exercises", "rehabilitation", "posture", "treatment-techniques", "age-groups", "safety"] as const;
export type PhysioSection = (typeof PHYSIO_SECTIONS)[number];
/** Lifestyle Guidance sections (Lifestyle SRS §3, §21 addresses). */
export const LIFESTYLE_SECTIONS = ["health", "nutrition", "healthy-diet", "meal-planning", "weight-management", "exercise", "sleep", "mental-wellness", "healthy-habits", "age-based-guidance", "special-topics"] as const;
export type LifestyleSection = (typeof LIFESTYLE_SECTIONS)[number];
/** Ayurveda Knowledge Centre sections (master command phase 6). Educational only: no doses, no diagnosis. */
export const AYURVEDA_SECTIONS = ["about", "doshas", "daily-routine", "diet", "herbs", "therapies", "evidence", "safety"] as const;
export type AyurvedaSection = (typeof AYURVEDA_SECTIONS)[number];

type SystemConfig = {
  base: string;
  sections: readonly string[];
  ns?: string;                     // message namespace of a sectioned system: <ns>.section.<section>.title / .intro
  bodyParts?: boolean;             // categories can be placed on the body explorer
  levelSections?: readonly string[]; // sections whose pages can be filtered by the "Difficulty:" fact
};
export const KNOWLEDGE_SYSTEMS = {
  HOMOEOPATHY: { base: "/knowledge/homoeopathy", sections: [] },
  WELLNESS: { base: "/treatments/natural-wellness", sections: [] },
  PHYSIOTHERAPY: { base: "/treatments/physiotherapy", sections: PHYSIO_SECTIONS, ns: "physio", bodyParts: true, levelSections: ["exercises"] },
  LIFESTYLE: { base: "/wellness", sections: LIFESTYLE_SECTIONS, ns: "lifestyle", levelSections: ["exercise"] },
  // Men's Health pages moved into Sexual Health (20 Dec 2026); only archived pages keep this system.
  MENS_HEALTH: { base: "/sexual-health/mens-health", sections: [] },
  // Sexual Health & Reproductive Wellness (owner SRS v1.0, 20 Dec 2026). Address /sexual-health/{category}/{slug}.
  SEXUAL_HEALTH: { base: SH_BASE, sections: [] },
  AYURVEDA: { base: "/treatments/ayurveda", sections: AYURVEDA_SECTIONS, ns: "ayurveda" },
  // P5 (18 Dec 2026): blog posts. Same review workflow as every health article; their own address /blogs/{slug}.
  BLOG: { base: "/blogs", sections: [] },
  // Growth Centre phase 7 (owner decision 25 Dec 2026): Health News, built switched off. Every item cites trusted sources
  // (WHO, NHS, TGA, CDC, NIH or a peer-reviewed journal) and gets the clinical sign-off. Address /news/{slug}.
  NEWS: { base: "/news", sections: [] },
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

/** Men's Health pages in this category are lifestyle pages (/knowledge/{slug}); the others are conditions. */
export const MENS_LIFESTYLE_CATEGORY = "mh-lifestyle";

/**
 * Public address of a system's hub, or of one of its articles. Pass the category's section (Physiotherapy: exercises
 * live under /knowledge/exercises) and, for Men's Health, the category slug (conditions live under /conditions).
 * An article reached at a different address of the right shape is sent to this one.
 */
export function knowledgeHref(system: string, slug?: string, section?: string, category?: string) {
  const base = isKnowledgeSystem(system) ? KNOWLEDGE_SYSTEMS[system].base : KNOWLEDGE_SYSTEMS.HOMOEOPATHY.base;
  if (!slug) return base;
  if (system === "PHYSIOTHERAPY" && section === "exercises") return `/knowledge/exercises/${slug}`;
  if (system === "BLOG") return `/blogs/${slug}`;
  if (system === "NEWS") return `/news/${slug}`;
  if (system === "SEXUAL_HEALTH") return `${SH_BASE}/${shTopic(category ?? "")}/${slug}`;
  if (system === "MENS_HEALTH" && category !== MENS_LIFESTYLE_CATEGORY) return `/health-library/${slug}`;
  return `/knowledge/${slug}`;
}
/** The address of an article row (anything with a slug and its category's slug and section). */
export const articleHref = (system: string, a: { slug: string; category: { slug: string; section?: string | null } }) =>
  knowledgeHref(system, a.slug, a.category.section ?? undefined, a.category.slug);

/** A section's list page: <base>/<section>, except Physiotherapy conditions and exercises (now Knowledge pages). */
export function sectionHref(system: string, section: string) {
  if (system === "PHYSIOTHERAPY" && PHYSIO_KNOWLEDGE_SECTIONS[section]) return PHYSIO_KNOWLEDGE_SECTIONS[section];
  return `${knowledgeHref(system)}/${section}`;
}
/** FAQ page of a system: <hub>/faq. */
export const faqHref = (system: string) => `${knowledgeHref(system)}/faq`;

/** Category listing address. The Homoeopathy hub lists categories on its own page; sectioned systems on the section page. */
export function knowledgeCategoryHref(system: string, slug: string, section?: string) {
  if (system === "HOMOEOPATHY") return `${knowledgeHref(system)}#topic-${slug}`;
  // Blog categories are a filter of the blog list (P5).
  if (system === "BLOG") return `/blogs?category=${encodeURIComponent(slug)}`;
  if (system === "NEWS") return `/news?category=${encodeURIComponent(slug)}`;
  if (systemSections(system).length) return section && systemSections(system).includes(section) ? `${sectionHref(system, section)}#cat-${slug}` : knowledgeHref(system);
  if (system === "SEXUAL_HEALTH") return `${SH_BASE}/${shTopic(slug)}`;
  // Men's Health categories folded into Sexual Health (20 Dec 2026): every old category lands on the men's topic.
  if (system === "MENS_HEALTH") return knowledgeHref(system);
  return `${knowledgeHref(system)}/category/${slug}`;
}

/** Article slugs are unique across all systems and may not shadow a fixed page in any system. */
export const RESERVED_SLUGS = new Set([
  // Fixed pages under /knowledge (URL SRS) and older fixed pages, kept so old addresses stay unambiguous.
  "homoeopathy", "medicine-label-guide", "evidence-guide", "health-library", "articles", "physiotherapy-conditions",
  "exercise-library", "exercises", "lifestyle-guidance", "mens-health-sexual-wellness", "category",
  "faqs", "faq", "ask-parmsukh", "understand-your-medicine-label", "categories", "tools", "search", "research",
  "body-parts", "find-physiotherapist", "videos", "ask", "contact", "private-help", ...PHYSIO_SECTIONS, ...LIFESTYLE_SECTIONS, ...AYURVEDA_SECTIONS,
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

/**
 * Private topics (sexual and men's health): no share buttons, no newsletter box and no visit counting, because any of
 * them could reveal what someone is reading (Growth Centre decision, 25 Dec 2026).
 */
export const PRIVATE_SYSTEMS = ["SEXUAL_HEALTH", "MENS_HEALTH"] as const;
export const isPrivateSystem = (system: string): boolean => (PRIVATE_SYSTEMS as readonly string[]).includes(system);

/**
 * Systems listed in the shared library list and its search. Health News is its own module (switched off until the
 * owner turns it on), so its items never appear through the library while /news is closed.
 */
export const LISTED_SYSTEM_KEYS = KNOWLEDGE_SYSTEM_KEYS.filter((k) => k !== "NEWS");

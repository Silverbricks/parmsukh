/**
 * URL standardisation (URL SRS, approved migration sheet "URL map", rows 1–89).
 * Every old public address maps to its one canonical address in a single hop. Pure module: the middleware, the
 * article renderer (to rewrite old links inside CMS content), the admin redirect manager and the tests share it.
 *
 * `legacyTarget` returns the new address (path plus any query that still matters) or null when the address is
 * already canonical. Addresses that depend on data (which Men's Health pages are lifestyle pages) take it from ctx.
 */
export type LegacyContext = {
  /** Slugs of Men's Health pages in the lifestyle category: they live at /knowledge/{slug}, not in the library. */
  mensLifestyle?: ReadonlySet<string>;
  /** Sexual Health pages by slug → their address (the Men's Health pages that moved there keep their old addresses as 301s). */
  sexualHealth?: ReadonlyMap<string, string>;
};

/** Old ?category= codes of /conditions → the approved category addresses. MENS has its own hub. */
export const CONDITION_CATEGORY_SLUGS: Record<string, string> = {
  // Natural Health & Treatment Library (owner decisions 23 Dec 2026): categories live at /health-library/{slug}.
  MENS: "mens-health",
  KIDNEY_URINARY: "kidney-urinary-health",
  HEART_METABOLIC: "heart-metabolic-health",
  RESPIRATORY: "respiratory-health",
  GENERAL: "general-health",
  DIGESTIVE: "digestive-health",
  JOINTS: "bones-joints-muscles",
  SKIN_HAIR: "skin-hair",
  STRESS_SLEEP: "mental-wellness",
  WOMENS: "womens-health",
  SEXUAL: "sexual-reproductive-health",
  PREGNANCY: "pregnancy-fertility",
  CHILDREN: "childrens-health",
  SENIOR: "healthy-ageing",
};
/** The Natural Health & Treatment Library (owner decision 23 Dec 2026): it replaced /conditions, which redirects here. */
export const LIBRARY_PATH = "/health-library";
export const conditionCategoryHref = (code: string) => (CONDITION_CATEGORY_SLUGS[code] ? `${LIBRARY_PATH}/${CONDITION_CATEGORY_SLUGS[code]}` : LIBRARY_PATH);
/** The menu's link for a category: Men's health is the Sexual Health men's topic (owner decision 20 Dec 2026). */
export const categoryMenuHref = (code: string) => (code === "MENS" ? "/sexual-health/mens-health" : conditionCategoryHref(code));
/** A library entry's address. Categories and entries share /health-library/{slug}: the CMS never gives an entry a category's slug. */
export const conditionHref = (slug: string) => `${LIBRARY_PATH}/${slug}`;
/** Where a library card leads: the page a linked entry stands for (Sexual Health), otherwise the entry's own page. */
export const entryHref = (c: { slug: string; linkTo?: string | null }) => c.linkTo || conditionHref(c.slug);
export const isCategorySlug = (slug: string) => Object.values(CONDITION_CATEGORY_SLUGS).includes(slug);
export const conditionCategoryFromSlug = (slug: string) => Object.entries(CONDITION_CATEGORY_SLUGS).find(([, s]) => s === slug)?.[0] ?? null;

/** "People" addresses from the URL SRS (row 15): each goes to the matching condition category. */
const PEOPLE: Record<string, string> = {
  "womens-health": "womens-health",
  "childrens-health": "childrens-health",
  "senior-health": "healthy-ageing",
  "mental-wellness": "mental-wellness",
  "sexual-reproductive-wellbeing": "sexual-reproductive-health",
  "pregnancy-maternal-health": "pregnancy-fertility",
};

/** Store ?system= codes → shop sections (rows 68–70). */
export const SHOP_SYSTEM_PATHS: Record<string, string> = { HOMOEOPATHY: "/shop/homoeopathic-products", AYURVEDA: "/shop/ayurvedic-products", HERBAL: "/shop/herbal-products" };
/** Equipment ?category= slugs with their own address (rows 73–74). */
export const EQUIPMENT_CATEGORY_PATHS: Record<string, string> = { "walking-sticks": "/shop/walking-aids", "daily-living-aids": "/shop/daily-living-aids" };
/** The address of an equipment category: its own page where it has one, otherwise a filter of the equipment page. */
export const equipmentCategoryHref = (slug: string) => EQUIPMENT_CATEGORY_PATHS[slug] ?? `/shop/health-equipment?category=${slug}`;
/** Library ?system= codes → their hubs (rows 25, 48, 49). */
const LIBRARY_SYSTEM_PATHS: Record<string, string> = { HERBAL: "/treatments/herbal-care", EDUCATION: "/knowledge/articles", HOMOEOPATHY: "/knowledge/homoeopathy", AYURVEDA: "/treatments/ayurveda", WELLNESS: "/treatments/natural-wellness" };

/** Physiotherapy sections whose list pages stay under /treatments/physiotherapy (row 34). */
export const PHYSIO_TREATMENT_SECTIONS = ["about", "types", "rehabilitation", "posture", "treatment-techniques", "age-groups", "safety"] as const;
/** The two Physiotherapy sections that became knowledge pages (rows 32–33). */
export const PHYSIO_KNOWLEDGE_SECTIONS: Record<string, string> = { conditions: "/knowledge/physiotherapy-conditions", exercises: "/knowledge/exercise-library" };
const LIFESTYLE_FIXED = ["faq", "tools", "contact"];
const LIFESTYLE_SECTION_LIST = ["health", "nutrition", "healthy-diet", "meal-planning", "weight-management", "exercise", "sleep", "mental-wellness", "healthy-habits", "age-based-guidance", "special-topics"];
const PHYSIO_ALL_SECTIONS = [...PHYSIO_TREATMENT_SECTIONS, "conditions", "exercises"];

/** Men's Health category slugs carry an "mh-" prefix in the CMS; the address uses the topic alone (row 18). */
export const mensTopic = (categorySlug: string) => categorySlug.replace(/^mh-/, "");
export const mensCategorySlug = (topic: string) => (topic.startsWith("mh-") ? topic : `mh-${topic}`);

/** Sexual Health (owner SRS v1.0, 20 Dec 2026): category slugs carry "sh-" in the CMS; the address uses the rest. */
export const SH_BASE = "/sexual-health";
export const shTopic = (categorySlug: string) => categorySlug.replace(/^sh-/, "");
export const shCategorySlug = (topic: string) => (topic.startsWith("sh-") ? topic : `sh-${topic}`);

const SEG = "([a-z0-9][a-z0-9-]*)";
type Rule = [RegExp, (m: RegExpMatchArray, q: URLSearchParams, ctx: LegacyContext) => string | null];

/**
 * Query parameters are kept (search words, page filters) except those a rule consumes: a rule names them here and
 * returns the bare path; legacyTarget adds what is left of the query.
 */
function withQuery(path: string, q: URLSearchParams, drop: string[] = []) {
  for (const d of drop) q.delete(d);
  return path;
}

const RULES: Rule[] = [
  // ---- Earlier renames (SRS v1.3), folded into their final addresses so there is never a second hop.
  [/^\/doctor(\/appointments)?$/, (m) => `/practitioner${m[1] ?? ""}`],
  [/^\/book-consultation$/, (_m, q) => withQuery("/appointments/book", q)],
  [/^\/doctors$/, (_m, q) => withQuery("/find-care/practitioners", q)],
  [new RegExp(`^/doctors/${SEG}$`), (m) => `/practitioners/${m[1]}`],
  [/^\/dashboard\/consultations$/, () => "/account/appointments"],
  // ---- /profile and /notifications addresses live in the member area.
  [/^\/profile$/, () => "/account/profile"],
  [/^\/profile\/address$/, () => "/account/address"],
  [/^\/notifications(\/settings)?$/, (m) => `/account/notifications${m[1] ?? ""}`],
  [/^\/guidance$/, (_m, q) => withQuery("/health-guidance", q)],

  // ---- Conditions (rows 1–13, 21)
  // /conditions became the Natural Health & Treatment Library (owner decision 23 Dec 2026): every old address answers
  // with one 301 to its library address. The old Men's Health category keeps its Sexual Health address (20 Dec 2026).
  [/^\/conditions$/, (_m, q) => {
    const c = q.get("category");
    if (c === "MENS") return withQuery("/sexual-health/mens-health", q, ["category"]);
    return c ? withQuery(conditionCategoryHref(c), q, ["category"]) : withQuery(LIBRARY_PATH, q);
  }],
  [/^\/conditions\/category\/mens-health$/, () => "/sexual-health/mens-health"],
  [/^\/conditions\/category$/, (_m, q) => withQuery(LIBRARY_PATH, q)],
  [new RegExp(`^/conditions/category/${SEG}$`), (m, q) => withQuery(isCategorySlug(m[1]) ? `${LIBRARY_PATH}/${m[1]}` : LIBRARY_PATH, q)],

  // ---- Men's Health moved into Sexual Health (owner decision 20 Dec 2026). Before the People rule, which also
  // matches /health/{segment}.
  [/^\/health\/mens-health$/, (_m, q) => withQuery("/sexual-health/mens-health", q)],
  [/^\/health\/mens-health\/faq$/, () => "/sexual-health/faq"],
  [/^\/health\/mens-health\/private-help$/, (_m, q) => withQuery("/sexual-health/private-help", q)],
  [new RegExp(`^/health/mens-health/category/${SEG}$`), () => "/sexual-health/mens-health"],

  // ---- People (rows 14–15)
  [new RegExp(`^/health/${SEG}$`), (m) => (PEOPLE[m[1]] ? `${LIBRARY_PATH}/${PEOPLE[m[1]]}` : null)],

  // ---- Men's Health (rows 16–21), now folded into their Sexual Health addresses (one hop).
  [/^\/mens-health$/, (_m, q) => withQuery("/sexual-health/mens-health", q)],
  [/^\/mens-health\/faq$/, () => "/sexual-health/faq"],
  [/^\/mens-health\/private-help$/, (_m, q) => withQuery("/sexual-health/private-help", q)],
  [new RegExp(`^/mens-health/categories/${SEG}$`), (_m, q) => withQuery("/sexual-health/mens-health", q)],
  [new RegExp(`^/mens-health/${SEG}$`), (m, _q, ctx) => ctx.sexualHealth?.get(m[1]) ?? (ctx.mensLifestyle?.has(m[1]) ? `/knowledge/${m[1]}` : conditionHref(m[1]))],
  [/^\/knowledge\/mens-health-sexual-wellness$/, () => "/sexual-health/mens-health"],
  [/^\/account\/mens-health$/, () => "/account/private-enquiries"],

  // ---- Treatments (rows 22–39)
  [/^\/homoeopathy$/, () => "/treatments/homoeopathy"],
  [/^\/ayurveda$/, () => "/treatments/ayurveda"],
  [/^\/library\/natural-wellness$/, (_m, q) => withQuery("/treatments/natural-wellness", q)],
  [/^\/library\/natural-wellness\/faqs$/, () => "/treatments/natural-wellness/faq"],
  [/^\/library\/natural-wellness\/tools$/, () => "/treatments/natural-wellness/tools"],
  [new RegExp(`^/library/natural-wellness/categories/${SEG}$`), (m) => `/treatments/natural-wellness/category/${m[1]}`],
  [new RegExp(`^/library/natural-wellness/${SEG}$`), (m) => `/knowledge/${m[1]}`],
  [/^\/treatments\/natural-wellness\/faqs$/, () => "/treatments/natural-wellness/faq"],
  [/^\/physiotherapy$/, () => "/treatments/physiotherapy"],
  [/^\/physiotherapy\/find-physiotherapist$/, (_m, q) => withQuery("/find-care/physiotherapists", q)],
  [/^\/physiotherapy\/body-parts$/, () => "/treatments/physiotherapy/body-parts"],
  [/^\/physiotherapy\/faq$/, () => "/treatments/physiotherapy/faq"],
  [new RegExp(`^/physiotherapy/${SEG}$`), (m, q) => {
    if (PHYSIO_KNOWLEDGE_SECTIONS[m[1]]) return withQuery(PHYSIO_KNOWLEDGE_SECTIONS[m[1]], q);
    if ((PHYSIO_TREATMENT_SECTIONS as readonly string[]).includes(m[1])) return `/treatments/physiotherapy/${m[1]}`;
    return `/knowledge/${m[1]}`; // the old <base>/<article> shortcut
  }],
  [new RegExp(`^/physiotherapy/exercises/${SEG}$`), (m) => `/knowledge/exercises/${m[1]}`],
  [new RegExp(`^/physiotherapy/${SEG}/${SEG}$`), (m) => (PHYSIO_ALL_SECTIONS.includes(m[1]) ? `/knowledge/${m[2]}` : null)],
  // The two sections that moved into Knowledge are not also served under Treatments.
  [/^\/treatments\/physiotherapy\/(conditions|exercises)$/, (m, q) => withQuery(PHYSIO_KNOWLEDGE_SECTIONS[m[1]], q)],
  [/^\/treatments\/evidence$/, () => "/knowledge/evidence-guide"],

  // ---- Knowledge (rows 40–50)
  [/^\/knowledge-centre$/, (_m, q) => withQuery("/knowledge/homoeopathy", q)],
  [/^\/knowledge-centre\/faqs$/, () => "/knowledge/homoeopathy/faq"],
  [/^\/knowledge-centre\/understand-your-medicine-label$/, () => "/knowledge/medicine-label-guide"],
  [/^\/knowledge-centre\/ask-parmsukh$/, () => "/knowledge/homoeopathy/ask"],
  [new RegExp(`^/knowledge-centre/${SEG}$`), (m) => `/knowledge/${m[1]}`],
  [/^\/knowledge\/homoeopathy\/faqs$/, () => "/knowledge/homoeopathy/faq"],
  [/^\/library$/, (_m, q) => {
    const s = q.get("system");
    if (s && LIBRARY_SYSTEM_PATHS[s]) return withQuery(LIBRARY_SYSTEM_PATHS[s], q, ["system"]);
    return withQuery("/knowledge/health-library", q, ["system"]);
  }],
  [new RegExp(`^/library/${SEG}$`), (m) => `/knowledge/${m[1]}`],
  [/^\/knowledge\/health-library$/, (_m, q) => {
    const s = q.get("system");
    return s && LIBRARY_SYSTEM_PATHS[s] ? withQuery(LIBRARY_SYSTEM_PATHS[s], q, ["system"]) : null;
  }],

  // ---- Lifestyle (rows 51–55)
  [/^\/lifestyle-guidance$/, (_m, q) => withQuery("/wellness", q)],
  [new RegExp(`^/lifestyle-guidance/${SEG}$`), (m, q) => (LIFESTYLE_FIXED.includes(m[1]) || LIFESTYLE_SECTION_LIST.includes(m[1]) ? withQuery(`/wellness/${m[1]}`, q) : `/knowledge/${m[1]}`)],
  [new RegExp(`^/lifestyle-guidance/${SEG}/${SEG}$`), (m) => (LIFESTYLE_SECTION_LIST.includes(m[1]) ? `/knowledge/${m[2]}` : null)],
  [/^\/wellness\/lifestyle-fitness$/, () => "/wellness"],
  [/^\/knowledge\/lifestyle-guidance$/, () => "/wellness"],

  // ---- Find care (rows 56–65)
  [/^\/practitioners$/, (_m, q) => (q.get("type") === "PHYSIOTHERAPY" ? withQuery("/find-care/physiotherapists", q, ["type"]) : withQuery("/find-care/practitioners", q))],
  [/^\/find-care\/practitioners$/, (_m, q) => (q.get("type") === "PHYSIOTHERAPY" ? withQuery("/find-care/physiotherapists", q, ["type"]) : null)],
  [/^\/practitioner-signup$/, () => "/practitioners/join"],
  [/^\/book$/, (_m, q) => withQuery("/appointments/book", q)],
  [/^\/ask$/, (_m, q) => withQuery("/ask-parmsukh", q)],
  [/^\/guidance$/, (_m, q) => withQuery("/health-guidance", q)],

  // ---- Shop (rows 66–76)
  // /shop is the shop hub; a filtered or searched product list lives at /shop/natural-products.
  [/^\/(store|shop)$/, (m, q) => {
    const s = q.get("system");
    if (s && SHOP_SYSTEM_PATHS[s]) return withQuery(SHOP_SYSTEM_PATHS[s], q, ["system"]);
    q.delete("system");
    if (q.has("category") || q.has("q")) return "/shop/natural-products";
    return m[1] === "store" ? "/shop" : null;
  }],
  [new RegExp(`^/store/${SEG}$`), (m) => `/shop/products/${m[1]}`],
  [/^\/equipment$/, (_m, q) => {
    const c = q.get("category");
    return c && EQUIPMENT_CATEGORY_PATHS[c] ? withQuery(EQUIPMENT_CATEGORY_PATHS[c], q, ["category"]) : withQuery("/shop/health-equipment", q);
  }],
  [/^\/shop\/health-equipment$/, (_m, q) => {
    const c = q.get("category");
    return c && EQUIPMENT_CATEGORY_PATHS[c] ? withQuery(EQUIPMENT_CATEGORY_PATHS[c], q, ["category"]) : null;
  }],
  [/^\/track-order$/, (_m, q) => withQuery("/orders/track", q)],

  // ---- Account (rows 77–78)
  [/^\/dashboard((?:\/[^/]+)*)$/,(m, q) => withQuery(`/account${m[1]}`, q)],

  // ---- About and help (rows 79–85). Fragments (#evidence …) never reach the server: the About page forwards them.
  [/^\/faqs$/, () => "/help/faqs"],
  [/^\/privacy-centre$/, () => "/privacy"],

  // ---- Pages that moved into Sexual Health (20 Dec 2026): the Men's Health conditions (/conditions/{slug}) and two
  // Men's Health lifestyle pages (/knowledge/{slug}). Last, so every fixed rule above wins.
  [new RegExp(`^/knowledge/${SEG}$`), (m, _q, ctx) => ctx.sexualHealth?.get(m[1]) ?? null],
  // Every other condition address moved into the library (23 Dec 2026).
  [new RegExp(`^/conditions/${SEG}$`), (m, _q, ctx) => ctx.sexualHealth?.get(m[1]) ?? conditionHref(m[1])],
];

/** Paths are matched without a trailing slash (Next.js removes one itself with its own redirect). */
const norm = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p);

/**
 * The canonical address for an old one, or null if `path` is already canonical.
 * `search` is the raw query string (with or without "?").
 */
export function legacyTarget(path: string, search = "", ctx: LegacyContext = {}): string | null {
  const p = norm(path);
  for (const [re, to] of RULES) {
    const m = p.match(re);
    if (!m) continue;
    const q = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
    const out = to(m, q, ctx);
    if (out === null) return null;
    const rest = q.toString();
    return rest ? `${out}?${rest}` : out;
  }
  return null;
}

/**
 * Rewrite an internal link written in CMS content (e.g. "/knowledge-centre/potencies-explained#dose") to its
 * canonical address. External links, anchors and canonical links come back unchanged.
 */
export function canonicalLink(href: string, ctx: LegacyContext = {}) {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const hashAt = href.indexOf("#");
  const hash = hashAt >= 0 ? href.slice(hashAt) : "";
  const noHash = hashAt >= 0 ? href.slice(0, hashAt) : href;
  const qAt = noHash.indexOf("?");
  const path = qAt >= 0 ? noHash.slice(0, qAt) : noHash;
  const search = qAt >= 0 ? noHash.slice(qAt) : "";
  const to = legacyTarget(path, search, ctx);
  return to ? to + hash : href;
}

/** Addresses that are not public pages: never redirected by the manager, never in the sitemap. */
export const PRIVATE_PREFIXES = ["/admin", "/practitioner/", "/account", "/api/", "/_next", "/staff-login", "/verify-email", "/reset-password", "/confirm-email-change", "/cart", "/checkout"];

/** A path an administrator may use in a redirect: starts with "/", no host, query, fragment, spaces or "..". */
export function validRedirectPath(p: string) {
  return /^\/[a-z0-9\-/]*$/i.test(p) && !p.includes("//") && !p.includes("..") && p.length <= 200;
}

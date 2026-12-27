// Master CMS V2, phase 2 (owner command 22 Dec 2026): the module registry. Every public module of the website is listed
// here once: its addresses, the content it is made of and how it can be switched. The CMS inventory, the central search
// and the Feature Control Centre read this list, so a new module is registered here and nowhere else.
//
// Pure data and rules (no database), so middleware, pages and unit tests share them.

/** The six feature statuses (owner command §4). */
export const FEATURE_STATUSES = ["ACTIVE", "INACTIVE", "COMING_SOON", "MAINTENANCE", "UNAVAILABLE", "ARCHIVED"] as const;
export type FeatureStatus = (typeof FEATURE_STATUSES)[number];
/** Who may open a module while it is live: everyone, signed-in members (patients and staff), or staff only. */
export const FEATURE_AUDIENCES = ["PUBLIC", "MEMBERS", "STAFF"] as const;
export type FeatureAudience = (typeof FEATURE_AUDIENCES)[number];

export type FeatureState = {
  status: FeatureStatus;
  audience: FeatureAudience;
  /** Coming Soon becomes Active by itself from this moment (ISO date-time). */
  launchAt: string | null;
  /** Shown on the module's pages (while live) and on its notice page (while not). Plain text. */
  announcement: string;
  /** Asks visitors for feedback (a link to the contact page) on the module's pages. */
  feedback: boolean;
  reason: string;
  updatedAt: string | null;
  updatedBy: string | null;
};

export const DEFAULT_STATE: FeatureState = { status: "ACTIVE", audience: "PUBLIC", launchAt: null, announcement: "", feedback: false, reason: "", updatedAt: null, updatedBy: null };

export type ModuleDef = {
  key: string;
  name: string;
  /** Address prefixes the module serves (the longest matching prefix wins). */
  paths: string[];
  /** Admin screen where its content is managed. */
  admin?: string;
  /** Knowledge systems whose articles and FAQs belong to it (for the inventory counts). */
  systems?: string[];
  /** Core parts (home, sign-in, legal, accounts) can never be switched off: that would lock people out. */
  core?: boolean;
  /** Needs an outside credential or approval before it can work; the Feature Control Centre says which. */
  requires?: string;
  /** Not built yet: listed so nothing is missed, but there is nothing to switch on. */
  planned?: boolean;
  /** The status before anyone changes it (default Active). New modules that wait for approval start Inactive. */
  defaultStatus?: FeatureStatus;
};

/** A module's state before anyone has saved one. */
export const defaultState = (m: ModuleDef | null | undefined): FeatureState => (m?.defaultStatus ? { ...DEFAULT_STATE, status: m.defaultStatus } : DEFAULT_STATE);

export const MODULES: ModuleDef[] = [
  { key: "home", name: "Homepage", paths: ["/"], admin: "/admin/homepage", core: true },
  { key: "accounts", name: "Sign-in, registration and patient accounts", paths: ["/login", "/register", "/forgot-password", "/reset-password", "/verify-email", "/staff-login", "/account", "/activate", "/confirm-email-change", "/staff-invite", "/practitioner-invite", "/unsubscribe"], admin: "/admin/patients", core: true },
  { key: "legal", name: "Legal, privacy and policies", paths: ["/privacy", "/terms", "/medical-disclaimer", "/policies"], admin: "/admin/policies", core: true },
  { key: "about", name: "About and contact", paths: ["/about", "/contact", "/help"], admin: "/admin/translations", core: true },
  { key: "search", name: "Site search", paths: ["/search"], core: true },
  { key: "homoeopathy", name: "Homoeopathy", paths: ["/treatments/homoeopathy", "/knowledge/homoeopathy", "/knowledge/medicine-label-guide"], admin: "/admin/knowledge?system=HOMOEOPATHY", systems: ["HOMOEOPATHY"] },
  { key: "ayurveda", name: "Ayurveda", paths: ["/treatments/ayurveda"], admin: "/admin/knowledge?system=AYURVEDA", systems: ["AYURVEDA"] },
  { key: "herbal", name: "Herbal care", paths: ["/treatments/herbal-care"] },
  { key: "natural-wellness", name: "Natural wellness", paths: ["/treatments/natural-wellness"], admin: "/admin/knowledge?system=WELLNESS", systems: ["WELLNESS"] },
  { key: "treatments", name: "Treatments overview", paths: ["/treatments"] },
  { key: "physiotherapy", name: "Physiotherapy", paths: ["/treatments/physiotherapy", "/knowledge/physiotherapy-conditions", "/knowledge/exercise-library", "/knowledge/exercises", "/appointments/physiotherapy", "/find-care/physiotherapists"], admin: "/admin/knowledge?system=PHYSIOTHERAPY", systems: ["PHYSIOTHERAPY"] },
  { key: "lifestyle", name: "Lifestyle guidance", paths: ["/wellness"], admin: "/admin/knowledge?system=LIFESTYLE", systems: ["LIFESTYLE"] },
  { key: "sexual-health", name: "Sexual health & reproductive wellness", paths: ["/sexual-health"], admin: "/admin/sexual-health", systems: ["SEXUAL_HEALTH"] },
  { key: "health-library", name: "Natural Health & Treatment Library", paths: ["/health-library", "/conditions", "/knowledge/health-library", "/health-education", "/knowledge/evidence-guide"], admin: "/admin/health-library" },
  { key: "knowledge", name: "Knowledge Centre", paths: ["/knowledge"], admin: "/admin/knowledge" },
  { key: "anatomy", name: "Anatomy", paths: ["/anatomy"], admin: "/admin/anatomy" },
  { key: "blog", name: "Blog", paths: ["/blogs"], admin: "/admin/blog", systems: ["BLOG"] },
  // Growth Centre phase 9: pages made with the block builder (Admin › CMS › Pages), at /pages/{address}.
  { key: "pages", name: "Builder pages", paths: ["/pages"], admin: "/admin/cms/pages" },
  // Growth Centre phase 7: Health News, built switched off until the owner turns it on in the Feature Control Centre.
  { key: "news", name: "Health news", paths: ["/news"], admin: "/admin/knowledge?system=NEWS", systems: ["NEWS"], defaultStatus: "INACTIVE" },
  { key: "health-guidance", name: "Health guidance", paths: ["/health-guidance", "/ask-parmsukh"] },
  { key: "find-care", name: "Find a practitioner", paths: ["/find-care", "/practitioners"], admin: "/admin/practitioners" },
  { key: "booking", name: "Appointment booking", paths: ["/appointments"], admin: "/admin/appointments" },
  { key: "store", name: "Online store", paths: ["/shop", "/cart", "/checkout", "/orders"], admin: "/admin/products" },
  { key: "newsletter", name: "Newsletter", paths: ["/newsletter"], admin: "/admin/marketing" },
  { key: "health-stories", name: "Health stories", paths: ["/health-stories"], admin: "/admin/stories", requires: "Owner legal approval (Health Stories switch in Privacy settings)" },
  { key: "practitioner-portal", name: "Practitioner portal", paths: ["/practitioner"], core: true },
  { key: "online-payments", name: "Online payments", paths: [], admin: "/admin/payments", requires: "Live payment keys (Razorpay, Stripe or PayPal)" },
  { key: "sms", name: "Text messages", paths: [], requires: "SMS provider keys (Twilio or MSG91)" },
  { key: "ai-assistant", name: "AI writing assistant", paths: [], requires: "AI API key" },
  // Owner answer 22 Dec 2026, built in Addendum AD phase 6: managed pages, public only once a version is approved and
  // published (they answer "not found" until then). The old Emergency Services directory stays removed (410 Gone).
  { key: "spiritual-protection", name: "Spiritual protection", paths: ["/spiritual-protection"], admin: "/admin/cms/pages/SPIRITUAL_PROTECTION" },
  { key: "emergency-services", name: "Emergency information", paths: ["/emergency-information"], admin: "/admin/cms/pages/EMERGENCY_INFORMATION" },
];

export const moduleByKey = (key: string) => MODULES.find((m) => m.key === key);

/** Can the Feature Control Centre change this module's status? Core, credential-only and planned modules: no. */
export const switchable = (m: ModuleDef) => !m.core && !m.planned && m.paths.length > 0;

/** The module serving an address: the longest registered prefix that matches whole path segments. */
export function moduleForPath(path: string): ModuleDef | null {
  let best: ModuleDef | null = null, len = -1;
  for (const m of MODULES) for (const p of m.paths) {
    const hit = p === "/" ? path === "/" : path === p || path.startsWith(p + "/");
    if (hit && p.length > len) { best = m; len = p.length; }
  }
  return best;
}

/** The status in force now: a Coming Soon module whose launch time has passed is Active. Core modules are always Active. */
export function effectiveStatus(m: ModuleDef, s: FeatureState, now = Date.now()): FeatureStatus {
  if (!switchable(m)) return "ACTIVE";
  if (s.status === "COMING_SOON" && s.launchAt && Date.parse(s.launchAt) <= now) return "ACTIVE";
  return s.status;
}

export type Viewer = "GUEST" | "MEMBER" | "STAFF";

/**
 * What a visitor gets at a module's address: null (the page as usual) or the reason they get the notice page instead.
 * Staff always get the page, so modules can be checked in production before and after a change.
 */
export function gate(m: ModuleDef, s: FeatureState, viewer: Viewer, now = Date.now()): { status: FeatureStatus | "MEMBERS_ONLY" | "STAFF_ONLY" } | null {
  if (!switchable(m) || viewer === "STAFF") return null;
  const status = effectiveStatus(m, s, now);
  if (status !== "ACTIVE") return { status };
  if (s.audience === "STAFF") return { status: "STAFF_ONLY" };
  if (s.audience === "MEMBERS" && viewer === "GUEST") return { status: "MEMBERS_ONLY" };
  return null;
}

/** A saved state read back defensively: anything unknown falls back to the default. */
export function parseState(raw: string | null | undefined): FeatureState {
  let v: Partial<FeatureState> = {};
  try { v = raw ? (JSON.parse(raw) as Partial<FeatureState>) : {}; } catch { v = {}; }
  const str = (x: unknown, max: number) => (typeof x === "string" ? x.slice(0, max) : "");
  return {
    status: (FEATURE_STATUSES as readonly string[]).includes(v.status as string) ? (v.status as FeatureStatus) : "ACTIVE",
    audience: (FEATURE_AUDIENCES as readonly string[]).includes(v.audience as string) ? (v.audience as FeatureAudience) : "PUBLIC",
    launchAt: typeof v.launchAt === "string" && !Number.isNaN(Date.parse(v.launchAt)) ? v.launchAt : null,
    announcement: str(v.announcement, 500),
    feedback: v.feedback === true,
    reason: str(v.reason, 500),
    updatedAt: typeof v.updatedAt === "string" ? v.updatedAt : null,
    updatedBy: typeof v.updatedBy === "string" ? v.updatedBy : null,
  };
}

/** ClinicSetting key holding a module's state. */
export const featureKey = (moduleKey: string) => `feature.${moduleKey}`;

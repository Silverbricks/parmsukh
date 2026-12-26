// The public site's main menu. One place to change labels, links and icons.
// Every link points at a page that already exists; items tied to a country switch are hidden while it is off.
// Icons are Lucide names (see components/nav-icon.tsx) so they can later be stored in the admin CMS as plain text.
import { CONDITION_CATEGORIES, type ConditionCategory } from "./conditions";
import type { CountryFeature } from "./country-packs";
import { categoryMenuHref } from "./url-map";

export type NavIconName =
  | "house" | "heart-pulse" | "leaf" | "stethoscope" | "book-open" | "shopping-bag" | "info"
  | "mars" | "venus" | "heart-handshake" | "baby" | "smile" | "brain" | "activity" | "apple" | "sparkles" | "bone" | "dumbbell" | "users"
  | "flower" | "sprout" | "person-standing" | "scale" | "calendar" | "message-circle" | "badge-check" | "search" | "file-text"
  | "circle-help" | "footprints" | "accessibility" | "package" | "truck" | "shield-check" | "mail" | "lock" | "droplets" | "wind";

export type NavItem = { id?: string; label: string; href: string; icon: NavIconName; note?: string; needs?: CountryFeature };
export type NavGroup = { id?: string; title: string; items: NavItem[] };
export type NavSection = { key: string; label: string; icon: NavIconName; href: string; intro?: string; groups: NavGroup[] };

const cond = (k: ConditionCategory, icon: NavIconName, label: string = CONDITION_CATEGORIES[k]): NavItem =>
  ({ label, href: categoryMenuHref(k), icon, needs: "libraryEnabled" });

export const NAV_SECTIONS: NavSection[] = [
  { key: "home", label: "Home", icon: "house", href: "/", groups: [] },
  {
    key: "health-hub", label: "Health Hub", icon: "heart-pulse", href: "/health-library",
    intro: "Plain-language health information, reviewed by our content team. Education only – not a diagnosis.",
    groups: [
      { title: "People", items: [cond("MENS", "mars"), cond("WOMENS", "venus"), cond("SEXUAL", "heart-handshake"), cond("PREGNANCY", "baby"), cond("CHILDREN", "smile"), cond("SENIOR", "users")] },
      { title: "Body & mind", items: [cond("STRESS_SLEEP", "brain"), cond("GENERAL", "activity"), cond("DIGESTIVE", "apple"), cond("SKIN_HAIR", "sparkles"), cond("JOINTS", "bone")] },
      // Library categories added 23 Dec 2026 (owner's catalogue). Menu only: the homepage grid keeps People and Body & mind.
      { title: "Body systems", items: [cond("KIDNEY_URINARY", "droplets"), cond("HEART_METABOLIC", "heart-pulse"), cond("RESPIRATORY", "wind")] },
      { title: "Start here", items: [
        { label: "All health conditions A–Z", href: "/health-library", icon: "search", needs: "libraryEnabled" },
        { label: "Lifestyle & fitness", href: "/wellness", icon: "dumbbell" },
        { label: "Health guidance", href: "/health-guidance", icon: "stethoscope", note: "Find the right kind of care", needs: "guidanceEnabled" },
      ] },
    ],
  },
  {
    key: "treatments", label: "Treatments", icon: "leaf", href: "/treatments",
    intro: "The natural and supportive approaches PARMSUKH offers, with honest labels for traditional use and evidence.",
    groups: [
      { title: "Approaches", items: [
        { label: "Homoeopathy", href: "/treatments/homoeopathy", icon: "flower" },
        { label: "Ayurveda", href: "/treatments/ayurveda", icon: "leaf" },
        { label: "Herbal care", href: "/treatments/herbal-care", icon: "sprout", needs: "libraryEnabled" },
        { label: "Natural wellness", href: "/treatments/natural-wellness", icon: "sparkles" },
        { label: "Physiotherapy", href: "/treatments/physiotherapy", icon: "person-standing", needs: "physioEnabled" },
      ] },
      { title: "Understand the evidence", items: [
        { label: "Treatment information & evidence", href: "/knowledge/evidence-guide", icon: "scale", note: "How we label traditional use and evidence" },
      ] },
    ],
  },
  {
    key: "find-care", label: "Find Care", icon: "stethoscope", href: "/find-care",
    intro: "Find a verified practitioner, book an appointment or ask us a question.",
    groups: [
      { title: "Practitioners", items: [
        { label: "Find a practitioner", href: "/find-care/practitioners", icon: "search" },
        { label: "Find a physiotherapist", href: "/find-care/physiotherapists", icon: "person-standing", needs: "physioEnabled" },
        { label: "Book an appointment", href: "/appointments/book", icon: "calendar" },
      ] },
      { title: "Questions", items: [
        { label: "Ask PARMSUKH", href: "/ask-parmsukh", icon: "message-circle", note: "Online enquiry – bookings, orders, accounts" },
        { label: "Health guidance", href: "/health-guidance", icon: "stethoscope", needs: "guidanceEnabled" },
        { label: "Join as a practitioner", href: "/practitioners/join", icon: "badge-check" },
      ] },
    ],
  },
  {
    key: "knowledge", label: "Knowledge", icon: "book-open", href: "/knowledge",
    intro: "Reviewed health education in plain language. Education only – not a diagnosis or a prescription.",
    groups: [
      { title: "Read", items: [
        { label: "Homoeopathy Knowledge Centre", href: "/knowledge/homoeopathy", icon: "book-open", note: "Understand Homoeopathy: safety, evidence and medicines" },
        { label: "Natural wellness", href: "/treatments/natural-wellness", icon: "sparkles" },
        { label: "Physiotherapy conditions", href: "/knowledge/physiotherapy-conditions", icon: "person-standing", note: "Body explorer, conditions and rehabilitation" },
        { label: "Exercise library", href: "/knowledge/exercise-library", icon: "dumbbell" },
        { label: "Anatomy & body diagrams", href: "/anatomy", icon: "person-standing", note: "How the body's systems and organs work" },
        { label: "Lifestyle guidance", href: "/wellness", icon: "apple", note: "Nutrition, exercise, sleep and healthy habits" },
        { label: "Sexual health & reproductive wellness", href: "/sexual-health", icon: "heart-handshake", note: "Confidential education for men and women, with private help" },
        { label: "Health library", href: "/knowledge/health-library", icon: "book-open", needs: "libraryEnabled" },
        { label: "Conditions A–Z", href: "/health-library", icon: "file-text", needs: "libraryEnabled" },
        { label: "Daily wellness articles", href: "/knowledge/articles", icon: "sprout", needs: "libraryEnabled" },
      ] },
      { title: "Help", items: [
        { label: "Evidence labels explained", href: "/knowledge/evidence-guide", icon: "scale" },
        { label: "Understand your medicine label", href: "/knowledge/medicine-label-guide", icon: "file-text" },
        { label: "FAQs", href: "/help/faqs", icon: "circle-help" },
      ] },
    ],
  },
  {
    key: "shop", label: "Shop", icon: "shopping-bag", href: "/shop",
    intro: "Shopping is kept separate from health information.",
    groups: [
      { title: "Natural products", items: [
        { label: "All natural products", href: "/shop/natural-products", icon: "shopping-bag", needs: "storeEnabled" },
        { label: "Homoeopathic products", href: "/shop/homoeopathic-products", icon: "flower", needs: "storeEnabled" },
        { label: "Ayurvedic products", href: "/shop/ayurvedic-products", icon: "leaf", needs: "storeEnabled" },
        { label: "Herbal products", href: "/shop/herbal-products", icon: "sprout", needs: "storeEnabled" },
      ] },
      { title: "Equipment", items: [
        { label: "Health equipment", href: "/shop/health-equipment", icon: "package", needs: "equipmentEnabled" },
        { label: "Walking aids", href: "/shop/walking-aids", icon: "footprints", needs: "equipmentEnabled" },
        { label: "Daily living aids", href: "/shop/daily-living-aids", icon: "accessibility", needs: "equipmentEnabled" },
      ] },
      { title: "Orders", items: [
        { label: "My orders", href: "/account/orders", icon: "package" },
        { label: "Track an order", href: "/orders/track", icon: "truck" },
      ] },
    ],
  },
  {
    key: "about", label: "About", icon: "info", href: "/about",
    groups: [
      { title: "PARMSUKH", items: [
        { label: "About PARMSUKH", href: "/about", icon: "info" },
        { label: "Our approach", href: "/about/our-approach", icon: "scale" },
        { label: "Practitioner standards", href: "/about/practitioner-standards", icon: "badge-check" },
        { label: "Contact us", href: "/contact", icon: "mail" },
      ] },
      { title: "Your privacy", items: [
        { label: "Privacy Centre", href: "/privacy", icon: "shield-check", note: "Your health is personal" },
        { label: "Privacy policy", href: "/privacy/policy", icon: "lock" },
        { label: "FAQs", href: "/help/faqs", icon: "circle-help" },
      ] },
    ],
  },
];

/** The menu for a country: items behind a switched-off feature are removed, and empty groups dropped. */
export function navFor(live: (f: CountryFeature) => boolean): NavSection[] {
  return NAV_SECTIONS.map((s) => ({
    ...s,
    // Stable ids from the English wording: Admin → Menus stores its changes against them (lib/menu-rules.ts).
    groups: s.groups
      .map((g) => ({ ...g, id: `${s.key}|${navId(g.title)}`, items: g.items.filter((i) => !i.needs || live(i.needs)).map((i) => ({ ...i, id: i.id ?? `${s.key}|${navId(i.label)}` })) }))
      .filter((g) => g.items.length > 0),
  }));
}

/**
 * Menus without the links a visitor cannot open (Feature Control Centre: switched-off, archived or staff-only modules).
 * A section whose own page is hidden keeps its other links, or goes when none are left.
 */
export function withoutHidden(sections: NavSection[], hidden: (href: string) => boolean): NavSection[] {
  return sections
    .map((s) => ({ ...s, groups: s.groups.map((g) => ({ ...g, items: g.items.filter((i) => !hidden(i.href.split("?")[0])) })).filter((g) => g.items.length > 0) }))
    .filter((s) => !hidden(s.href) || s.groups.length > 0);
}

/** Stable translation id for a menu label: "Men's health" → "men-s-health" (keys nav.item.<id>, nav.group.<id>). */
export const navId = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

type Translator = { label: (prefix: string, code: string, fallback?: string) => string };
/** The menu in the visitor's language. English labels above are the fallback when a translation is missing. */
export function localizeNav(sections: NavSection[], t: Translator): NavSection[] {
  return sections.map((s) => ({
    ...s,
    label: t.label("nav.section", s.key, s.label),
    intro: s.intro && t.label("nav.intro", s.key, s.intro),
    groups: s.groups.map((g) => ({
      ...g,
      title: t.label("nav.group", navId(g.title), g.title),
      items: g.items.map((i) => ({ ...i, label: t.label("nav.item", navId(i.label), i.label), note: i.note && t.label("nav.note", navId(i.label), i.note) })),
    })),
  }));
}

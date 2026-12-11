// The public site's main menu. One place to change labels, links and icons.
// Every link points at a page that already exists; items tied to a country switch are hidden while it is off.
// Icons are Lucide names (see components/nav-icon.tsx) so they can later be stored in the admin CMS as plain text.
import { CONDITION_CATEGORIES, type ConditionCategory } from "./conditions";
import type { CountryFeature } from "./country-packs";

export type NavIconName =
  | "house" | "heart-pulse" | "leaf" | "stethoscope" | "book-open" | "shopping-bag" | "info"
  | "mars" | "venus" | "heart-handshake" | "baby" | "smile" | "brain" | "activity" | "apple" | "sparkles" | "bone" | "dumbbell" | "users"
  | "flower" | "sprout" | "person-standing" | "scale" | "calendar" | "message-circle" | "badge-check" | "search" | "file-text"
  | "circle-help" | "footprints" | "accessibility" | "package" | "truck" | "shield-check" | "mail" | "lock";

export type NavItem = { label: string; href: string; icon: NavIconName; note?: string; needs?: CountryFeature };
export type NavGroup = { title: string; items: NavItem[] };
export type NavSection = { key: string; label: string; icon: NavIconName; href: string; intro?: string; groups: NavGroup[] };

const cond = (k: ConditionCategory, icon: NavIconName, label: string = CONDITION_CATEGORIES[k]): NavItem =>
  ({ label, href: `/conditions?category=${k}`, icon, needs: "libraryEnabled" });

export const NAV_SECTIONS: NavSection[] = [
  { key: "home", label: "Home", icon: "house", href: "/", groups: [] },
  {
    key: "health-hub", label: "Health Hub", icon: "heart-pulse", href: "/conditions",
    intro: "Plain-language health information, reviewed by our content team. Education only – not a diagnosis.",
    groups: [
      { title: "People", items: [cond("MENS", "mars"), cond("WOMENS", "venus"), cond("SEXUAL", "heart-handshake"), cond("PREGNANCY", "baby", "Pregnancy & maternal health"), cond("CHILDREN", "smile"), cond("SENIOR", "users", "Senior health")] },
      { title: "Body & mind", items: [cond("STRESS_SLEEP", "brain", "Mental wellness – stress & sleep"), cond("GENERAL", "activity"), cond("DIGESTIVE", "apple"), cond("SKIN_HAIR", "sparkles"), cond("JOINTS", "bone", "Joint & bone health")] },
      { title: "Start here", items: [
        { label: "All health conditions A–Z", href: "/conditions", icon: "search", needs: "libraryEnabled" },
        { label: "Lifestyle & fitness", href: "/lifestyle-guidance", icon: "dumbbell" },
        { label: "Health guidance", href: "/guidance", icon: "stethoscope", note: "Find the right kind of care", needs: "guidanceEnabled" },
      ] },
    ],
  },
  {
    key: "treatments", label: "Treatments", icon: "leaf", href: "/homoeopathy",
    groups: [
      { title: "Approaches", items: [
        { label: "Homoeopathy", href: "/homoeopathy", icon: "flower" },
        { label: "Ayurveda", href: "/ayurveda", icon: "leaf" },
        { label: "Herbal care", href: "/library?system=HERBAL", icon: "sprout", needs: "libraryEnabled" },
        { label: "Natural wellness", href: "/library/natural-wellness", icon: "sparkles" },
        { label: "Physiotherapy", href: "/physiotherapy", icon: "person-standing", needs: "physioEnabled" },
      ] },
      { title: "Understand the evidence", items: [
        { label: "Treatment information & evidence", href: "/about#evidence", icon: "scale", note: "How we label traditional use and evidence" },
      ] },
    ],
  },
  {
    key: "find-care", label: "Find Care", icon: "stethoscope", href: "/practitioners",
    groups: [
      { title: "Practitioners", items: [
        { label: "Find a practitioner", href: "/practitioners", icon: "search" },
        { label: "Find a physiotherapist", href: "/practitioners?type=PHYSIOTHERAPY", icon: "person-standing", needs: "physioEnabled" },
        { label: "Book an appointment", href: "/book", icon: "calendar" },
      ] },
      { title: "Questions", items: [
        { label: "Ask PARMSUKH", href: "/ask", icon: "message-circle", note: "Online enquiry – bookings, orders, accounts" },
        { label: "Health guidance", href: "/guidance", icon: "stethoscope", needs: "guidanceEnabled" },
        { label: "Join as a practitioner", href: "/practitioner-signup", icon: "badge-check" },
      ] },
    ],
  },
  {
    key: "knowledge", label: "Knowledge", icon: "book-open", href: "/library",
    groups: [
      { title: "Read", items: [
        { label: "Homoeopathy Knowledge Centre", href: "/knowledge-centre", icon: "book-open", note: "Understand Homoeopathy: safety, evidence and medicines" },
        { label: "Natural wellness", href: "/library/natural-wellness", icon: "sparkles" },
        { label: "Physiotherapy conditions", href: "/physiotherapy/conditions", icon: "person-standing", note: "Body explorer, conditions and rehabilitation" },
        { label: "Exercise library", href: "/physiotherapy/exercises", icon: "dumbbell" },
        { label: "Lifestyle guidance", href: "/lifestyle-guidance", icon: "apple", note: "Nutrition, exercise, sleep and healthy habits" },
        { label: "Men's health & sexual wellness", href: "/mens-health", icon: "mars", note: "Confidential education and private help for men" },
        { label: "Health library", href: "/library", icon: "book-open", needs: "libraryEnabled" },
        { label: "Conditions A–Z", href: "/conditions", icon: "file-text", needs: "libraryEnabled" },
        { label: "Daily wellness articles", href: "/library?system=EDUCATION", icon: "sprout", needs: "libraryEnabled" },
      ] },
      { title: "Help", items: [
        { label: "Evidence labels explained", href: "/about#evidence", icon: "scale" },
        { label: "Understand your medicine label", href: "/knowledge-centre/understand-your-medicine-label", icon: "file-text" },
        { label: "FAQs", href: "/faqs", icon: "circle-help" },
      ] },
    ],
  },
  {
    key: "shop", label: "Shop", icon: "shopping-bag", href: "/store",
    intro: "Shopping is kept separate from health information.",
    groups: [
      { title: "Natural products", items: [
        { label: "All natural products", href: "/store", icon: "shopping-bag", needs: "storeEnabled" },
        { label: "Homoeopathic products", href: "/store?system=HOMOEOPATHY", icon: "flower", needs: "storeEnabled" },
        { label: "Ayurvedic products", href: "/store?system=AYURVEDA", icon: "leaf", needs: "storeEnabled" },
        { label: "Herbal products", href: "/store?system=HERBAL", icon: "sprout", needs: "storeEnabled" },
      ] },
      { title: "Equipment", items: [
        { label: "Health equipment", href: "/equipment", icon: "package", needs: "equipmentEnabled" },
        { label: "Walking aids", href: "/equipment?category=walking-sticks", icon: "footprints", needs: "equipmentEnabled" },
        { label: "Daily living aids", href: "/equipment?category=daily-living-aids", icon: "accessibility", needs: "equipmentEnabled" },
      ] },
      { title: "Orders", items: [
        { label: "My orders", href: "/dashboard/orders", icon: "package" },
        { label: "Track an order", href: "/track-order", icon: "truck" },
      ] },
    ],
  },
  {
    key: "about", label: "About", icon: "info", href: "/about",
    groups: [
      { title: "PARMSUKH", items: [
        { label: "About PARMSUKH", href: "/about", icon: "info" },
        { label: "Our approach", href: "/about#our-approach", icon: "scale" },
        { label: "Practitioner standards", href: "/about#practitioners", icon: "badge-check" },
        { label: "Contact us", href: "/contact", icon: "mail" },
      ] },
      { title: "Your privacy", items: [
        { label: "Privacy Centre", href: "/privacy-centre", icon: "shield-check", note: "Your health is personal" },
        { label: "Privacy policy", href: "/privacy", icon: "lock" },
        { label: "FAQs", href: "/faqs", icon: "circle-help" },
      ] },
    ],
  },
];

/** The menu for a country: items behind a switched-off feature are removed, and empty groups dropped. */
export function navFor(live: (f: CountryFeature) => boolean): NavSection[] {
  return NAV_SECTIONS.map((s) => ({
    ...s,
    groups: s.groups.map((g) => ({ ...g, items: g.items.filter((i) => !i.needs || live(i.needs)) })).filter((g) => g.items.length > 0),
  }));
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
      title: t.label("nav.group", navId(g.title), g.title),
      items: g.items.map((i) => ({ ...i, label: t.label("nav.item", navId(i.label), i.label), note: i.note && t.label("nav.note", navId(i.label), i.note) })),
    })),
  }));
}

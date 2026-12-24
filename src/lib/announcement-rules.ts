// Announcement rules (Addendum AD phase 4, owner decision AD04, 23 Dec 2026). Pure: no database, no secrets.
// AD-A3 audience levels: everyone (public bar), signed-in members, or a group by language, country, premium library access
// and role. AD-A4 states: Draft → In review → Approved, shown as Scheduled / Live / Expired by its dates, or Withdrawn;
// the author never approves their own. AD-A2 health announcements need the clinical reviewer. AD-T2 each translation is
// approved on its own; an unapproved one is never shown (English is).
import { LOCALE_CODES } from "@/i18n/config";

export const STORED_STATUSES = ["DRAFT", "IN_REVIEW", "APPROVED", "WITHDRAWN"] as const;
export type StoredStatus = (typeof STORED_STATUSES)[number];
export type ShownStatus = "DRAFT" | "IN_REVIEW" | "SCHEDULED" | "LIVE" | "EXPIRED" | "WITHDRAWN";

export const LEVELS = ["EVERYONE", "MEMBERS", "GROUP"] as const;
export type Level = (typeof LEVELS)[number];
export const DEVICES = ["BOTH", "DESKTOP", "MOBILE"] as const;
export const FREQUENCIES = ["ALWAYS", "SESSION", "ONCE"] as const;
export const GROUP_ROLES = ["PATIENT", "DOCTOR"] as const;

export type Texts = Partial<Record<string, { heading: string; body: string; approved?: boolean }>>;
export type Audience = { level: string; language?: string | null; country?: string | null; premium?: boolean | null; role?: string | null };

/** What the screens show: an approved announcement is Scheduled, Live or Expired by its dates. */
export function shownStatus(a: { status: string; startsAt: Date | null; endsAt: Date | null }, now = new Date()): ShownStatus {
  if (a.status !== "APPROVED") return a.status as ShownStatus;
  if (a.endsAt && a.endsAt <= now) return "EXPIRED";
  if (a.startsAt && a.startsAt > now) return "SCHEDULED";
  return "LIVE";
}

/** May this action be taken from this stored status? Editing an approved announcement sends it back to Draft. */
export function canDo(action: "edit" | "submit" | "approve" | "reject" | "withdraw", status: string): boolean {
  switch (action) {
    case "edit": return status === "DRAFT" || status === "IN_REVIEW" || status === "APPROVED";
    case "submit": return status === "DRAFT";
    case "approve": case "reject": return status === "IN_REVIEW";
    case "withdraw": return status === "APPROVED";
  }
}

/** The permission an approver needs: health announcements take the clinical sign-off (AD-A2). */
export const approvePermission = (health: boolean): "content:review" | "announcements:manage" => (health ? "content:review" : "announcements:manage");

/** Problems that stop an announcement being saved, as message keys. */
export function announcementProblems(a: { texts: Texts; audience: Audience; device: string; frequency: string; startsAt: Date | null; endsAt: Date | null; href: string | null; inApp: boolean }): string[] {
  const out: string[] = [];
  const en = a.texts.en;
  if (!en || en.heading.trim().length < 3) out.push("heading");
  if (en && en.heading.length > 120) out.push("headingLong");
  if (en && en.body.length > 600) out.push("bodyLong");
  for (const l of Object.keys(a.texts)) if (!(LOCALE_CODES as readonly string[]).includes(l)) out.push("language");
  if (!(LEVELS as readonly string[]).includes(a.audience.level)) out.push("level");
  if (a.audience.level === "GROUP" && !a.audience.language && !a.audience.country && !a.audience.premium && !a.audience.role) out.push("groupEmpty");
  if (a.audience.language && !(LOCALE_CODES as readonly string[]).includes(a.audience.language)) out.push("language");
  if (a.audience.country && !/^[A-Z]{2}$/.test(a.audience.country)) out.push("country");
  if (a.audience.role && !(GROUP_ROLES as readonly string[]).includes(a.audience.role)) out.push("role");
  if (a.audience.level === "EVERYONE" && a.inApp) out.push("inAppEveryone");
  if (!(DEVICES as readonly string[]).includes(a.device)) out.push("device");
  if (!(FREQUENCIES as readonly string[]).includes(a.frequency)) out.push("frequency");
  if (a.startsAt && a.endsAt && a.endsAt <= a.startsAt) out.push("dates");
  if (a.href === null) out.push("href");
  return out;
}

/** The person a group rule is checked against (only what the rule needs, never health data). */
export type Person = { role: string; locale: string | null; country: string | null; premium: boolean };

/** Does this signed-in person belong to the audience? Everyone and members include every signed-in member. */
export function inAudience(a: Audience, p: Person): boolean {
  if (a.level === "EVERYONE") return true;
  if (a.level === "MEMBERS") return p.role === "PATIENT";
  if (a.level !== "GROUP") return false;
  if (a.role ? p.role !== a.role : p.role !== "PATIENT") return false;
  if (a.language && (p.locale ?? "en") !== a.language) return false;
  if (a.country && p.country !== a.country) return false;
  if (a.premium && !p.premium) return false;
  return true;
}

/** The text shown in a language: that language's version only if approved, otherwise English. */
export function textFor(texts: Texts, locale: string): { heading: string; body: string; lang: string } | null {
  const own = texts[locale];
  if (locale !== "en" && own?.approved && own.heading.trim()) return { heading: own.heading, body: own.body, lang: locale };
  const en = texts.en;
  return en ? { heading: en.heading, body: en.body, lang: "en" } : null;
}

/** Parses the stored JSON of texts; anything malformed reads as no texts. */
export function parseTexts(json: string): Texts {
  try {
    const v = JSON.parse(json);
    if (!v || typeof v !== "object") return {};
    const out: Texts = {};
    for (const [l, t] of Object.entries(v as Record<string, unknown>)) {
      if (t && typeof t === "object" && typeof (t as { heading?: unknown }).heading === "string") {
        const x = t as { heading: string; body?: unknown; approved?: unknown };
        out[l] = { heading: x.heading, body: typeof x.body === "string" ? x.body : "", approved: x.approved === true };
      }
    }
    return out;
  } catch { return {}; }
}

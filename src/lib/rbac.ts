import type { Role } from "./session";

// SRS v1.3: PARMSUKH keeps no clinical records. Practitioners (role DOCTOR, shown as "Practitioner") manage
// their own bookings, availability and profile only. The former clinical permissions no longer exist.
export type Permission =
  | "admin:access" | "doctors:manage" | "staff:manage" | "clinic:manage"
  | "products:manage" | "orders:manage" | "appointments:manage"
  | "patients:read" | "patients:create" | "reports:view" | "audit:view"
  // Patient Registry SRS: switching a patient's login off or on (Super Admin and Clinic Admin).
  | "patients:manage"
  | "doctor:panel" | "patient:portal"
  // v4.1: approving products is separate from editing them, and library content needs a second person to
  // review it. The author of an entry or the submitter of a product can never approve it themselves.
  | "products:approve" | "content:edit" | "content:review" | "countries:manage"
  // Multilingual: editing and approving translations; switching languages on or off for the public.
  | "translations:edit" | "languages:manage"
  // Men's Health SRS §7: private health enquiries. Handling them is separate from revealing who sent one (audited).
  | "private:manage" | "private:identity"
  // URL SRS: reviewing and managing redirects is a Super Admin task.
  | "urls:manage"
  // Member announcements are a Super Admin task.
  | "notifications:manage"
  // Verification Team: review practitioner documents and decide on verification, without managing the practitioner.
  | "practitioners:verify"
  // Release readiness 13 Dec 2026: exporting the audit log (a copy leaves the system): Super Admin and Platform Admin.
  | "audit:export"
  // CMS Phase 0 (owner-approved plan, 15 Dec 2026): "writers draft, reviewers review, administrators publish".
  // content:review is the clinical sign-off (approve / request changes); content:publish puts approved content live, pauses
  // or archives it; site:manage changes things that go live at once without review (banners, knowledge categories, and
  // later pages, menus and footer); seo:manage is the SEO manager (Phase 4).
  | "content:publish" | "site:manage" | "seo:manage"
  // CMS Phase 0 verification (16 Dec 2026): editing content someone else wrote. Content Writers lack it, so they can edit
  // and submit only their own drafts.
  | "content:editAll"
  // Privacy release P1 (Phase 16 + addendum, 17 Dec 2026). Patient stories: drafting and editorial work; the restricted
  // source record and consent register (identity); privacy / identity-risk review; clinical review; final approval and
  // publishing. Privacy Centre cases and the Privacy Incident Centre. Marketing, SEO and content writers never see sources.
  | "stories:edit" | "stories:source" | "stories:privacy" | "stories:clinical" | "stories:publish"
  | "privacy:cases" | "privacy:incidents"
  // Platform enhancement P2/P3 (18 Dec 2026). comms:send: the Communication Centre (individual and group messages that are
  // not marketing). marketing:manage: templates, campaigns and promotions (drafts; aggregate numbers only, never patient
  // lists). marketing:approve: approving a campaign or promotion before it is sent or shown (never the person who wrote it).
  | "comms:send" | "marketing:manage" | "marketing:approve";

const ADMIN_ALL: Permission[] = [
  "admin:access", "doctors:manage", "staff:manage", "clinic:manage", "products:manage",
  "orders:manage", "appointments:manage", "patients:read", "patients:create", "patients:manage",
  "reports:view", "audit:view", "products:approve", "content:edit", "content:review", "countries:manage",
  "translations:edit", "languages:manage", "private:manage", "private:identity", "urls:manage",
  "notifications:manage", "practitioners:verify", "audit:export", "content:publish", "site:manage", "seo:manage", "content:editAll",
  "stories:edit", "stories:source", "stories:privacy", "stories:clinical", "stories:publish", "privacy:cases", "privacy:incidents",
  "comms:send", "marketing:manage", "marketing:approve",
];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  SUPER_ADMIN: ADMIN_ALL,
  // Private enquiries are limited to the Super Admin and Enquiry Coordinators (least privilege, SRS §7).
  DOCTOR_ADMIN: ADMIN_ALL.filter((p) => p !== "audit:view" && p !== "audit:export" && p !== "countries:manage" && p !== "languages:manage" && p !== "urls:manage" && p !== "seo:manage" && p !== "notifications:manage" && !p.startsWith("private:") && !p.startsWith("privacy:") && p !== "stories:source" && p !== "stories:privacy" && p !== "stories:publish"),
  DOCTOR: ["doctor:panel"],
  RECEPTIONIST: ["admin:access", "appointments:manage", "patients:read", "patients:create", "comms:send"],
  STORE_MANAGER: ["admin:access", "products:manage"],
  ORDER_MANAGER: ["admin:access", "orders:manage"],
  CONTENT_REVIEWER: ["admin:access", "content:edit", "content:editAll", "content:review", "content:publish", "site:manage", "products:approve", "translations:edit", "stories:edit", "stories:clinical"],
  ENQUIRY_COORDINATOR: ["admin:access", "private:manage", "private:identity"],
  PATIENT: ["patient:portal"],
  // Owner decision 13 Dec 2026: platform-wide administration (configuration, staff accounts and permissions, practitioners,
  // organisation settings, content workflows as an editor, reports, audit log viewing). Clinical governance limits: no
  // content:review (cannot approve clinical content), no patient records or registry, no private enquiries, and audit
  // records are read-only for everyone (no role can erase them).
  PLATFORM_ADMIN: ["admin:access", "staff:manage", "clinic:manage", "doctors:manage", "practitioners:verify", "products:manage", "countries:manage", "languages:manage", "translations:edit", "urls:manage", "notifications:manage", "reports:view", "audit:view", "audit:export", "content:edit", "content:editAll", "site:manage", "seo:manage"],
  // Practitioner verification only: qualifications, registration and documents, requesting more evidence, and the
  // verification decision (approve, send back, escalate). No patients, clinical records, prescriptions or finance.
  VERIFICATION_TEAM: ["admin:access", "practitioners:verify"],
  // CMS Phase 0 (15 Dec 2026). Content Writer: drafts and submits for review; cannot approve, publish or change live site parts.
  // No patient stories: drafts are built from patients' (de-identified) accounts, so drafting stays with reviewers and content administrators.
  CONTENT_WRITER: ["admin:access", "content:edit"],
  // Content Administrator: runs content and site parts, publishes approved content; clinical approval stays with reviewers.
  CONTENT_ADMIN: ["admin:access", "content:edit", "content:editAll", "content:publish", "site:manage", "translations:edit", "reports:view", "stories:edit", "stories:publish"],
  // SEO Manager: web addresses, redirects and (Phase 4) the SEO manager; no content editing.
  SEO_MANAGER: ["admin:access", "urls:manage", "seo:manage", "reports:view"],
  // Privacy Officer (Phase 16): privacy cases and incidents, the story consent register and source records, privacy and
  // identity-risk review. No clinical approval, publishing, patient registry, orders or content editing.
  PRIVACY_OFFICER: ["admin:access", "privacy:cases", "privacy:incidents", "stories:source", "stories:privacy", "audit:view"],
  // P2 (18 Dec 2026). Customer Support: finds a patient's registration details (never clinical records) and sends them
  // individual support messages; no staff accounts, marketing, orders management or clinical access.
  CUSTOMER_SUPPORT: ["admin:access", "patients:read", "comms:send"],
  // Marketing Team: templates, campaigns, promotions and newsletter drafts with aggregate counts only. No patient registry,
  // no clinical data and no approving their own campaigns (marketing:approve stays with administrators).
  MARKETING_MANAGER: ["admin:access", "marketing:manage"],
};

export function can(role: Role | undefined | null, perm: Permission) {
  return !!role && ROLE_PERMISSIONS[role].includes(perm);
}

/**
 * Security audit 2026-12-12: staff can only create, reset or switch off accounts whose role holds no permission the
 * actor lacks, so a Clinic Admin cannot mint an Enquiry Coordinator or Content Reviewer and sign in as it.
 */
export function canManageRole(actor: Role | undefined | null, target: Role) {
  if (!actor || target === "PATIENT") return false;
  if (actor === "SUPER_ADMIN") return true; // already sees everything any staff role can
  if (target === "SUPER_ADMIN") return false;
  return ROLE_PERMISSIONS[target].every((p) => ROLE_PERMISSIONS[actor].includes(p));
}

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin", DOCTOR_ADMIN: "Clinic Admin", DOCTOR: "Practitioner",
  RECEPTIONIST: "Receptionist", STORE_MANAGER: "Store Manager",
  ORDER_MANAGER: "Order Manager", CONTENT_REVIEWER: "Clinical / Content Reviewer", ENQUIRY_COORDINATOR: "Enquiry Coordinator", PATIENT: "Patient",
  PLATFORM_ADMIN: "Platform Admin", VERIFICATION_TEAM: "Verification Team",
  CONTENT_WRITER: "Content Writer", CONTENT_ADMIN: "Content Administrator", SEO_MANAGER: "SEO Manager", PRIVACY_OFFICER: "Privacy Officer",
  CUSTOMER_SUPPORT: "Customer Support", MARKETING_MANAGER: "Marketing Team",
};

/**
 * May this person change this piece of content (its text, or send it for review)? Content Writers only their own work:
 * the item's author must be them. Everyone else with content:edit may edit any item.
 */
export function canEditItem(role: Role | undefined | null, uid: string, authorId: string | null | undefined) {
  return can(role, "content:edit") && (can(role, "content:editAll") || (!!authorId && authorId === uid));
}

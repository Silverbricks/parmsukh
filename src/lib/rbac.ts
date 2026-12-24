import { isCustomRole, type BuiltInRole, type Role } from "./session";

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
  // Addendum AD P4: scheduled announcements (write, send for approval, approve someone else's, withdraw). Health wording also
  // needs content:review. Separate from notifications:manage so Content Administrators gain announcements only.
  | "announcements:manage"
  // Addendum AD P5 (AD01): support conversations (health questions allowed, encrypted). Locked: Super Admin and Customer
  // Support only; a Communication or Marketing role never opens them. Retention and legal hold are privacy:cases.
  | "support:manage"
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
  | "comms:send" | "marketing:manage" | "marketing:approve"
  // Roles editor (owner decision 18 Dec 2026): changing what roles may do, creating and removing roles. Super Admin only.
  | "roles:manage"
  // Media library (master command phase 4, 18 Dec 2026): uploading, describing, replacing and deleting public website pictures.
  | "media:manage"
  // P5 Blogs (owner decision 18 Dec 2026): the editorial review (Draft → Editorial Review → Clinical Review → Approved →
  // Published). Editorial review checks wording, sources and policy; the clinical sign-off stays content:review.
  | "content:editorial"
  // Master CMS V2 (owner command 22 Dec 2026): the Feature Control Centre switches whole parts of the website on and off.
  // Super Admin only, and locked (no other role can be given it).
  | "features:manage"
  // Natural Health & Treatment Library (owner decisions 23 Dec 2026). formulas:approve: the practitioner sign-off a formula
  // needs before it is shown (never its author). library:premium: granting and revoking premium library access, access
  // requests and the premium setting. Super Admin by default; the roles editor can give them to other roles.
  | "formulas:approve" | "library:premium";

const ADMIN_ALL: Permission[] = [
  "admin:access", "doctors:manage", "staff:manage", "clinic:manage", "products:manage",
  "orders:manage", "appointments:manage", "patients:read", "patients:create", "patients:manage",
  "reports:view", "audit:view", "products:approve", "content:edit", "content:review", "countries:manage",
  "translations:edit", "languages:manage", "private:manage", "private:identity", "urls:manage",
  "notifications:manage", "practitioners:verify", "audit:export", "content:publish", "site:manage", "seo:manage", "content:editAll",
  "stories:edit", "stories:source", "stories:privacy", "stories:clinical", "stories:publish", "privacy:cases", "privacy:incidents",
  "comms:send", "marketing:manage", "marketing:approve", "media:manage", "content:editorial", "announcements:manage",
];

export const ROLE_PERMISSIONS: Record<BuiltInRole, Permission[]> = {
  SUPER_ADMIN: [...ADMIN_ALL, "roles:manage", "features:manage", "formulas:approve", "library:premium", "support:manage"],
  // Private enquiries are limited to the Super Admin and Enquiry Coordinators (least privilege, SRS §7).
  DOCTOR_ADMIN: ADMIN_ALL.filter((p) => p !== "audit:view" && p !== "audit:export" && p !== "countries:manage" && p !== "languages:manage" && p !== "urls:manage" && p !== "seo:manage" && p !== "notifications:manage" && p !== "announcements:manage" && !p.startsWith("private:") && !p.startsWith("privacy:") && p !== "stories:source" && p !== "stories:privacy" && p !== "stories:publish"),
  DOCTOR: ["doctor:panel"],
  RECEPTIONIST: ["admin:access", "appointments:manage", "patients:read", "patients:create", "comms:send"],
  STORE_MANAGER: ["admin:access", "products:manage"],
  ORDER_MANAGER: ["admin:access", "orders:manage"],
  CONTENT_REVIEWER: ["admin:access", "content:edit", "content:editAll", "content:review", "content:publish", "site:manage", "products:approve", "translations:edit", "stories:edit", "stories:clinical", "media:manage", "content:editorial"],
  ENQUIRY_COORDINATOR: ["admin:access", "private:manage", "private:identity"],
  PATIENT: ["patient:portal"],
  // Owner decision 13 Dec 2026: platform-wide administration (configuration, staff accounts and permissions, practitioners,
  // organisation settings, content workflows as an editor, reports, audit log viewing). Clinical governance limits: no
  // content:review (cannot approve clinical content), no patient records or registry, no private enquiries, and audit
  // records are read-only for everyone (no role can erase them).
  PLATFORM_ADMIN: ["admin:access", "staff:manage", "clinic:manage", "doctors:manage", "practitioners:verify", "products:manage", "countries:manage", "languages:manage", "translations:edit", "urls:manage", "notifications:manage", "reports:view", "audit:view", "audit:export", "content:edit", "content:editAll", "site:manage", "seo:manage", "media:manage", "announcements:manage"],
  // Practitioner verification only: qualifications, registration and documents, requesting more evidence, and the
  // verification decision (approve, send back, escalate). No patients, clinical records, prescriptions or finance.
  VERIFICATION_TEAM: ["admin:access", "practitioners:verify"],
  // CMS Phase 0 (15 Dec 2026). Content Writer: drafts and submits for review; cannot approve, publish or change live site parts.
  // No patient stories: drafts are built from patients' (de-identified) accounts, so drafting stays with reviewers and content administrators.
  CONTENT_WRITER: ["admin:access", "content:edit"],
  // Content Administrator: runs content and site parts, publishes approved content; clinical approval stays with reviewers.
  CONTENT_ADMIN: ["admin:access", "content:edit", "content:editAll", "content:publish", "site:manage", "translations:edit", "reports:view", "stories:edit", "stories:publish", "media:manage", "content:editorial", "announcements:manage"],
  // SEO Manager: web addresses, redirects and (Phase 4) the SEO manager; no content editing.
  SEO_MANAGER: ["admin:access", "urls:manage", "seo:manage", "reports:view"],
  // Privacy Officer (Phase 16): privacy cases and incidents, the story consent register and source records, privacy and
  // identity-risk review. No clinical approval, publishing, patient registry, orders or content editing.
  PRIVACY_OFFICER: ["admin:access", "privacy:cases", "privacy:incidents", "stories:source", "stories:privacy", "audit:view"],
  // P2 (18 Dec 2026). Customer Support: finds a patient's registration details (never clinical records) and sends them
  // individual support messages; no staff accounts, marketing, orders management or clinical access.
  CUSTOMER_SUPPORT: ["admin:access", "patients:read", "comms:send", "support:manage"],
  // Marketing Team: templates, campaigns, promotions and newsletter drafts with aggregate counts only. No patient registry,
  // no clinical data and no approving their own campaigns (marketing:approve stays with administrators).
  MARKETING_MANAGER: ["admin:access", "marketing:manage", "media:manage"],
};

// ───────────── Roles editor (owner decision 18 Dec 2026: some permissions fixed, the rest editable, roles added or removed) ─────────────

/** Every permission, in the order the editor lists them. */
export const ALL_PERMISSIONS: Permission[] = [...ADMIN_ALL, "doctor:panel", "patient:portal", "roles:manage", "features:manage", "formulas:approve", "library:premium", "support:manage"];

/**
 * Locked: never added to or removed from any role in the editor, and never held by a custom role. They stay exactly as the
 * code defines them: patient records and identity, privacy cases and incidents, story sources and privacy/clinical review,
 * clinical content approval, the audit log, staff accounts, the roles editor itself, payment switches per country, clinic
 * settings (including where security alerts go) and the two portals.
 */
export const LOCKED_PERMISSIONS: readonly Permission[] = [
  "patients:read", "patients:create", "patients:manage", "private:manage", "private:identity", "privacy:cases", "privacy:incidents",
  "stories:source", "stories:privacy", "stories:clinical", "content:review", "audit:view", "audit:export", "staff:manage", "roles:manage",
  "countries:manage", "clinic:manage", "doctor:panel", "patient:portal", "features:manage", "support:manage",
];
export const EDITABLE_PERMISSIONS: Permission[] = ALL_PERMISSIONS.filter((p) => !LOCKED_PERMISSIONS.includes(p));
/** Roles nobody edits: the Super Admin always holds everything; Practitioner and Patient are the two portals. */
export const LOCKED_ROLES: readonly string[] = ["SUPER_ADMIN", "DOCTOR", "PATIENT"];
export const isLockedPermission = (p: string) => (LOCKED_PERMISSIONS as readonly string[]).includes(p);

export const isBuiltInRole = (k: string): k is BuiltInRole => Object.prototype.hasOwnProperty.call(ROLE_PERMISSIONS, k);
export type RoleRow = { key: string; label: string; builtIn: boolean; retired: boolean; permissions: string };
type RoleState = { perms: Map<string, Permission[]>; labels: Map<string, string>; retired: Set<string>; custom: string[] };

/** Effective permissions from the code defaults and the saved roles (pure; the editor's rules are enforced here too). */
export function buildRoleState(rows: RoleRow[]): RoleState {
  const perms = new Map<string, Permission[]>(Object.entries(ROLE_PERMISSIONS));
  const labels = new Map<string, string>(), retired = new Set<string>(), custom: string[] = [];
  for (const r of rows) {
    if (LOCKED_ROLES.includes(r.key)) continue;
    const builtIn = isBuiltInRole(r.key);
    if (!builtIn && !isCustomRole(r.key)) continue;
    let saved: unknown = [];
    try { saved = JSON.parse(r.permissions || "[]"); } catch { saved = []; }
    const editable = (Array.isArray(saved) ? saved : []).filter((p): p is Permission => typeof p === "string" && (EDITABLE_PERMISSIONS as string[]).includes(p));
    const locked = builtIn ? ROLE_PERMISSIONS[r.key as BuiltInRole].filter(isLockedPermission) : [];
    // Every staff role reaches the admin portal; a role without it would be a dead end.
    perms.set(r.key, [...new Set<Permission>(["admin:access", ...locked, ...editable])]);
    // A built-in role keeps its translated name unless the editor gave it a different one.
    const name = r.label.trim();
    if (name && !(builtIn && name === ROLE_LABELS[r.key as BuiltInRole])) labels.set(r.key, name);
    if (r.retired) retired.add(r.key);
    if (!builtIn) custom.push(r.key);
  }
  return { perms, labels, retired, custom };
}

// One copy per server process, shared by every part of the app (globalThis: the app is bundled in several layers).
const G = globalThis as unknown as { __parmsukhRoles?: RoleState };
export const roleState = (): RoleState => (G.__parmsukhRoles ??= buildRoleState([]));
export function setRoleRows(rows: RoleRow[]) { G.__parmsukhRoles = buildRoleState(rows); }

export function permissionsOf(role: Role | string | undefined | null): Permission[] {
  return role ? roleState().perms.get(role) ?? [] : [];
}

export function can(role: Role | undefined | null, perm: Permission) {
  return permissionsOf(role).includes(perm);
}

/** Staff roles in the order lists show them (the Super Admin last). */
export const BUILT_IN_STAFF_ROLES: BuiltInRole[] = ["DOCTOR_ADMIN", "RECEPTIONIST", "STORE_MANAGER", "ORDER_MANAGER", "CONTENT_REVIEWER", "ENQUIRY_COORDINATOR", "PLATFORM_ADMIN", "VERIFICATION_TEAM", "CONTENT_WRITER", "CONTENT_ADMIN", "SEO_MANAGER", "PRIVACY_OFFICER", "CUSTOMER_SUPPORT", "MARKETING_MANAGER", "SUPER_ADMIN"];
/** Roles that can be given to a staff account now: built-in staff roles not retired, then the custom roles not retired. */
export function assignableRoles(): Role[] {
  const st = roleState();
  return [...BUILT_IN_STAFF_ROLES.filter((r) => !st.retired.has(r)), ...(st.custom.filter((r) => !st.retired.has(r)) as Role[])];
}
export const isAssignableRole = (r: string): r is Role => (assignableRoles() as string[]).includes(r);
/** A role's name in the person's language: a name set in the editor wins, else the translated built-in name. */
export function roleName(t: { label: (ns: string, key: string, fallback: string) => string }, r: string) {
  return roleState().labels.has(r) ? roleLabel(r) : t.label("admin.role", r, roleLabel(r));
}

/** The name shown for a role: the editor's name if one was given, else the built-in name. */
export function roleLabel(role: Role | string): string {
  return roleState().labels.get(role) ?? (ROLE_LABELS as Record<string, string>)[role] ?? role;
}

/**
 * Security audit 2026-12-12: staff can only create, reset or switch off accounts whose role holds no permission the
 * actor lacks, so a Clinic Admin cannot mint an Enquiry Coordinator or Content Reviewer and sign in as it.
 */
export function canManageRole(actor: Role | undefined | null, target: Role) {
  if (!actor || target === "PATIENT") return false;
  if (actor === "SUPER_ADMIN") return true; // already sees everything any staff role can
  if (target === "SUPER_ADMIN") return false;
  const mine = permissionsOf(actor);
  return permissionsOf(target).every((p) => mine.includes(p));
}

export const ROLE_LABELS: Record<BuiltInRole, string> = {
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

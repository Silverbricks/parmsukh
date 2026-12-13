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
  | "audit:export";

const ADMIN_ALL: Permission[] = [
  "admin:access", "doctors:manage", "staff:manage", "clinic:manage", "products:manage",
  "orders:manage", "appointments:manage", "patients:read", "patients:create", "patients:manage",
  "reports:view", "audit:view", "products:approve", "content:edit", "content:review", "countries:manage",
  "translations:edit", "languages:manage", "private:manage", "private:identity", "urls:manage",
  "notifications:manage", "practitioners:verify", "audit:export",
];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  SUPER_ADMIN: ADMIN_ALL,
  // Private enquiries are limited to the Super Admin and Enquiry Coordinators (least privilege, SRS §7).
  DOCTOR_ADMIN: ADMIN_ALL.filter((p) => p !== "audit:view" && p !== "audit:export" && p !== "countries:manage" && p !== "languages:manage" && p !== "urls:manage" && p !== "notifications:manage" && !p.startsWith("private:")),
  DOCTOR: ["doctor:panel"],
  RECEPTIONIST: ["admin:access", "appointments:manage", "patients:read", "patients:create"],
  STORE_MANAGER: ["admin:access", "products:manage"],
  ORDER_MANAGER: ["admin:access", "orders:manage"],
  CONTENT_REVIEWER: ["admin:access", "content:edit", "content:review", "products:approve", "translations:edit"],
  ENQUIRY_COORDINATOR: ["admin:access", "private:manage", "private:identity"],
  PATIENT: ["patient:portal"],
  // Owner decision 13 Dec 2026: platform-wide administration (configuration, staff accounts and permissions, practitioners,
  // organisation settings, content workflows as an editor, reports, audit log viewing). Clinical governance limits: no
  // content:review (cannot approve clinical content), no patient records or registry, no private enquiries, and audit
  // records are read-only for everyone (no role can erase them).
  PLATFORM_ADMIN: ["admin:access", "staff:manage", "clinic:manage", "doctors:manage", "practitioners:verify", "products:manage", "countries:manage", "languages:manage", "translations:edit", "urls:manage", "notifications:manage", "reports:view", "audit:view", "audit:export", "content:edit"],
  // Practitioner verification only: qualifications, registration and documents, requesting more evidence, and the
  // verification decision (approve, send back, escalate). No patients, clinical records, prescriptions or finance.
  VERIFICATION_TEAM: ["admin:access", "practitioners:verify"],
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
};

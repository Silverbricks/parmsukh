import type { Role } from "./session";

// Doctor Admin manages the clinic but does NOT automatically read clinical notes (SRS v3 §1).
// Clinical read/write is granted only to practitioners, and only for their own patients (see clinical.ts).
export type Permission =
  | "admin:access" | "doctors:manage" | "staff:manage" | "clinic:manage"
  | "products:manage" | "orders:manage" | "appointments:manage"
  | "patients:read" | "patients:create" | "reports:view" | "audit:view"
  | "doctor:panel" | "clinical:read" | "clinical:write" | "patient:portal"
  // v4.1: approving products is separate from editing them, and library content needs a second person to
  // review it. The author of an entry or the submitter of a product can never approve it themselves.
  | "products:approve" | "content:edit" | "content:review" | "countries:manage";

const ADMIN_ALL: Permission[] = [
  "admin:access", "doctors:manage", "staff:manage", "clinic:manage", "products:manage",
  "orders:manage", "appointments:manage", "patients:read", "patients:create",
  "reports:view", "audit:view", "products:approve", "content:edit", "content:review", "countries:manage",
];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  SUPER_ADMIN: ADMIN_ALL,
  DOCTOR_ADMIN: ADMIN_ALL.filter((p) => p !== "audit:view" && p !== "countries:manage"),
  DOCTOR: ["doctor:panel", "clinical:read", "clinical:write", "patients:read", "patients:create"],
  RECEPTIONIST: ["admin:access", "appointments:manage", "patients:read", "patients:create"],
  STORE_MANAGER: ["admin:access", "products:manage"],
  ORDER_MANAGER: ["admin:access", "orders:manage"],
  CONTENT_REVIEWER: ["admin:access", "content:edit", "content:review", "products:approve"],
  PATIENT: ["patient:portal"],
};

export function can(role: Role | undefined | null, perm: Permission) {
  return !!role && ROLE_PERMISSIONS[role].includes(perm);
}

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin", DOCTOR_ADMIN: "Doctor Admin", DOCTOR: "Doctor / Practitioner",
  RECEPTIONIST: "Receptionist", STORE_MANAGER: "Store Manager",
  ORDER_MANAGER: "Order Manager", CONTENT_REVIEWER: "Clinical / Content Reviewer", PATIENT: "Patient",
};

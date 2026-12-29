import "server-only";
import { db } from "./db";
import { can } from "./rbac";
import type { Role } from "./session";
import { freshRoles } from "./roles";

/**
 * Staff an enquiry may be assigned to (SRS-PAR-BOOK-001 §5, L2): active staff accounts whose role currently holds
 * appointments:manage, read from the live roles table (the roles editor can change it). Patients and practitioners
 * are never listed. The same check runs again on the server when an assignment is saved.
 */
export async function enquiryHandlers(): Promise<{ id: string; name: string; role: string }[]> {
  await freshRoles();
  const users = await db.user.findMany({
    where: { active: true, role: { notIn: ["PATIENT", "DOCTOR"] } },
    select: { id: true, name: true, role: true },
    orderBy: { name: "asc" },
  });
  return users.filter((u) => can(u.role as Role, "appointments:manage"));
}

export async function isEnquiryHandler(userId: string): Promise<boolean> {
  return (await enquiryHandlers()).some((u) => u.id === userId);
}

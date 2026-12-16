import "server-only";
import { db } from "./db";
import { openText } from "./secure-data";
import { accountStatus, type AccountStatus, type Concerns } from "./registry-rules";
import { PENDING_REGISTRATION_MIN } from "./tokens";

/**
 * Patient Registry (administrative). Registration details only: nothing here reads case studies, consultations,
 * prescriptions or any other clinical record. Callers check permissions and write the audit entry.
 */

export function openJson<T>(sealed: string | null | undefined): T | null {
  if (!sealed) return null;
  const raw = openText(sealed);
  if (!raw) return null;
  try { return JSON.parse(raw) as T; } catch { return null; }
}

/** Registrations still waiting for their email to be confirmed (no patient record or Patient ID yet). */
const pendingRegistrationWhere = () => ({
  role: "PATIENT", emailVerifiedAt: null, patient: { is: null }, active: true,
  createdAt: { gt: new Date(Date.now() - PENDING_REGISTRATION_MIN * 60_000) },
});

export async function registryStats() {
  const [total, active, disabled, unverified, guest, waiting] = await Promise.all([
    db.patient.count(),
    db.patient.count({ where: { user: { is: { active: true, emailVerifiedAt: { not: null } } } } }),
    db.patient.count({ where: { user: { is: { active: false } } } }),
    db.patient.count({ where: { user: { is: { active: true, emailVerifiedAt: null } } } }),
    db.patient.count({ where: { userId: null } }),
    db.user.count({ where: pendingRegistrationWhere() }),
  ]);
  return { total, active, disabled, pending: unverified + waiting, waiting, guest };
}

export const STATUS_FILTERS: Record<AccountStatus, object> = {
  ACTIVE: { user: { is: { active: true, emailVerifiedAt: { not: null } } } },
  PENDING: { user: { is: { active: true, emailVerifiedAt: null } } },
  DISABLED: { user: { is: { active: false } } },
  GUEST: { userId: null },
};

export async function pendingRegistrations() {
  return db.user.findMany({ where: pendingRegistrationWhere(), select: { id: true, email: true, createdAt: true }, orderBy: { createdAt: "desc" }, take: 20 });
}

export type Original = {
  method: string; submittedAt: string; title: string; firstName: string; middleName: string; lastName: string; gender: string; dob: string;
  email: string | null; mobile: string | null; address: { city: string; region: string; country: string } | null;
  concerns: string; consents: Record<string, boolean>; versions: { terms: string; privacy: string } | null;
};

/** Everything the Registration Preview shows. Health concerns are decrypted here; clinical records are never loaded. */
export async function loadRegistration(id: string) {
  const p = await db.patient.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, email: true, active: true, emailVerifiedAt: true, lastLoginAt: true, createdAt: true, locale: true } },
      consents: { orderBy: { createdAt: "asc" } },
      recordChanges: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!p) return null;
  const original = openJson<Original>(p.originalEnc);
  const concerns = openJson<Concerns>(p.concernsEnc);
  const originalConcerns = original?.concerns ? openJson<Concerns>(original.concerns) : null;
  const address = p.userId ? await db.userAddress.findUnique({ where: { userId: p.userId }, select: { countryCode: true, regionCode: true, cityEnc: true } }) : null;
  const changes = p.recordChanges.map((c) => ({
    id: c.id, at: c.createdAt, by: c.changedById, role: c.role, fields: c.fields.split(","),
    diff: openJson<{ field: string; from: string; to: string }[]>(c.diffEnc) ?? [], reason: openText(c.reasonEnc) ?? "",
  }));
  const staffIds = [...new Set([...changes.map((c) => c.by), p.identityCheckedById, p.createdById].filter(Boolean) as string[])];
  const staff = Object.fromEntries((await db.user.findMany({ where: { id: { in: staffIds } }, select: { id: true, name: true } })).map((u) => [u.id, u.name]));
  return {
    patient: p, status: accountStatus(p.user), original, originalConcerns, concerns, changes, staff,
    address: address ? { city: openText(address.cityEnc) ?? "", region: address.regionCode ?? "", country: address.countryCode } : null,
  };
}

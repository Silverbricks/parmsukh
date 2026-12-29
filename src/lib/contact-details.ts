import "server-only";
import { cache } from "react";
import { db } from "./db";
import { CLINIC } from "./constants";

/**
 * The public contact details (SRS-PAR-BOOK-001 §2, §5): the contact email and office hours from Admin › Settings.
 * No street address: the business address stays an internal record (invoices). Empty hours mean "use the default
 * wording" on the page. One query per request.
 */
export const contactDetails = cache(async () => {
  const rows = await db.clinicSetting.findMany({ where: { key: { in: ["clinic_email", "opening_hours"] } } }).catch(() => []);
  const v = Object.fromEntries(rows.map((r) => [r.key, r.value.trim()]));
  return { email: v.clinic_email || CLINIC.email, hours: v.opening_hours || "" };
});

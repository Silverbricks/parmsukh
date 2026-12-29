/**
 * Private locations (SRS-PAR-BOOK-001 §2–§4, owner update 29 Dec 2026). No street address is public. A location's
 * full address, phone and hours are shown only to the patient of an in-person appointment the practitioner has
 * approved (Confirmed, or Completed afterwards). Everyone else, and the patient before approval, sees name and city.
 * Pure rules, unit-tested.
 */

/** Statuses after the practitioner's approval: the address may be shown to that appointment's patient. */
export const DISCLOSED_STATUSES = ["CONFIRMED", "COMPLETED"] as const;

/** May this appointment's patient see the location's full address? */
export function addressVisible(a: { mode: string; status?: string | null }): boolean {
  return a.mode === "IN_PERSON" && (DISCLOSED_STATUSES as readonly string[]).includes(a.status ?? "");
}

/** An in-person booking always waits for the practitioner's approval; online bookings follow the practitioner's setting. */
export function needsApproval(mode: string, bookingMode: string): boolean {
  return mode === "IN_PERSON" || bookingMode === "REQUEST";
}

type Loc = { name: string; city: string; address?: string | null; pinCode?: string | null };
/** The public form of a location: its name and city, never the street address. */
export const publicPlace = (l: Loc) => [l.name, l.city].filter(Boolean).join(", ");
/** The full form, only after approval (see addressVisible). */
export const fullPlace = (l: Loc) => [l.name, l.address, l.city, l.pinCode].filter(Boolean).join(", ");

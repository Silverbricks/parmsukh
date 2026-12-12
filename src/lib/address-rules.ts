/**
 * Pure address and phone rules used by registration and the account address form (no database access, unit-tested).
 */

/** Mobile number in E.164. The dial code comes from the chosen country but the user may override it. */
export function toE164(dialCode: string, input: string): string | null {
  const raw = (input ?? "").trim();
  let digits: string;
  if (raw.startsWith("+")) digits = raw.slice(1).replace(/\D/g, "");
  else if (raw.startsWith("00")) digits = raw.slice(2).replace(/\D/g, "");
  else {
    const national = raw.replace(/\D/g, "").replace(/^0+/, "");
    if (!dialCode || !national) return null;
    digits = dialCode + national;
  }
  return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
}

/** Postcode check against the country's pattern. Empty pattern = any non-empty value up to 12 characters. */
export function postcodeValid(pattern: string, value: string) {
  const v = value.trim();
  if (!v || v.length > 12) return false;
  if (!pattern) return true;
  try { return new RegExp(pattern).test(v); } catch { return true; }
}

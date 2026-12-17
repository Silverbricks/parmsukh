import "server-only";
import { db } from "./db";
import { DEFAULT_COUNTRY } from "./countries";

/**
 * Cash on delivery per country (Commercial Launch SRS, owner decision 16 Dec 2026: "on/off as per location, country").
 * Each country has a switch (codEnabled, on by default so existing India orders keep working) and an optional
 * highest order value for COD (codMaxOrder, in the country's currency; 0 = no limit). The checkout page and
 * placeOrder() both ask here, so the rule cannot be skipped from the browser.
 * Checkout currently delivers in India only (6-digit PIN code), so orders use DEFAULT_COUNTRY.
 */
export type CodCheck = { ok: true } | { ok: false; reason: "off" | "overLimit"; limit?: number };

export async function codRules(country: string = DEFAULT_COUNTRY) {
  const c = await db.country.findUnique({ where: { code: country }, select: { enabled: true, codEnabled: true, codMaxOrder: true } });
  return { enabled: !!c && c.enabled && c.codEnabled, maxOrder: c?.codMaxOrder ?? 0 };
}

export function codAllows(rules: { enabled: boolean; maxOrder: number }, total: number): CodCheck {
  if (!rules.enabled) return { ok: false, reason: "off" };
  if (rules.maxOrder > 0 && total > rules.maxOrder) return { ok: false, reason: "overLimit", limit: rules.maxOrder };
  return { ok: true };
}

export async function codAvailable(total: number, country: string = DEFAULT_COUNTRY): Promise<CodCheck> {
  return codAllows(await codRules(country), total);
}

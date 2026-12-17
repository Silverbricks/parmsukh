import "server-only";
import { db } from "../db";
import { DEFAULT_COUNTRY } from "../countries";
import { usable, type Mode, type ProviderName } from "./providers";

/**
 * Payment methods per country (Release 3, Master Completion Directive 17 Dec 2026). Each country switches on any of:
 *   gateways  RAZORPAY, STRIPE, PAYPAL – paid on the provider's page, confirmed by the server with the provider;
 *   manual    BANK_TRANSFER, PAYID     – the customer pays with the order number as reference; staff mark the order paid
 *                                         only after checking the bank statement (an uploaded receipt never does it).
 * Cash on delivery keeps its own switch and limit (src/lib/payment-options.ts).
 * A method is offered only when it is switched on for the country AND ready on this server: gateway keys allowed in
 * this mode, bank or PayID details entered in Admin › Online payments, and for PayID an AUD store (PayID is an
 * Australian bank service; the store currently prices in INR, so PayID stays unavailable until that changes).
 */
export const GATEWAYS = ["RAZORPAY", "STRIPE", "PAYPAL"] as const;
export const MANUAL_METHODS = ["BANK_TRANSFER", "PAYID"] as const;
export const PAY_METHODS = [...GATEWAYS, ...MANUAL_METHODS] as const;
export type Gateway = (typeof GATEWAYS)[number];
export type ManualMethod = (typeof MANUAL_METHODS)[number];
export type PayMethod = (typeof PAY_METHODS)[number];
/** Every non-COD order method (expiry, payment panels). */
export const NON_COD_METHODS: readonly string[] = PAY_METHODS;

export const isGateway = (m: string): m is Gateway => (GATEWAYS as readonly string[]).includes(m);
export const isManual = (m: string): m is ManualMethod => (MANUAL_METHODS as readonly string[]).includes(m);
/** The currency every order is priced in today (prices and totals are whole rupees). */
export const STORE_CURRENCY: string = "INR";

/** The methods a country has switched on (newer list, or the older single provider). */
export function parseMethods(c: { paymentMethods?: string | null; paymentProvider?: string | null }): PayMethod[] {
  const raw = (c.paymentMethods ?? "").trim() ? c.paymentMethods!.split(",") : c.paymentProvider ? [c.paymentProvider] : [];
  return PAY_METHODS.filter((m) => raw.map((x) => x.trim()).includes(m));
}

// ───────────── Bank transfer and PayID details (Admin › Online payments) ─────────────

export const BANK_FIELDS = ["accountName", "bankName", "accountNumber", "ifsc", "bsb", "swift", "branch", "note"] as const;
export const PAYID_FIELDS = ["payId", "payIdName", "note"] as const;
export type BankDetails = Record<(typeof BANK_FIELDS)[number], string>;
export type PayIdDetails = Record<(typeof PAYID_FIELDS)[number], string>;
const BANK_PREFIX = "pay.bank.", PAYID_PREFIX = "pay.payid.", HOLD_KEY = "pay.manualHoldDays";
export const MANUAL_HOLD_DEFAULT = 3;

async function readPrefix(prefix: string, fields: readonly string[]) {
  const rows = await db.clinicSetting.findMany({ where: { key: { in: fields.map((f) => prefix + f) } } });
  return Object.fromEntries(fields.map((f) => [f, rows.find((r) => r.key === prefix + f)?.value ?? ""]));
}
export const bankDetails = async () => (await readPrefix(BANK_PREFIX, BANK_FIELDS)) as BankDetails;
export const payIdDetails = async () => (await readPrefix(PAYID_PREFIX, PAYID_FIELDS)) as PayIdDetails;
export async function manualHoldDays() {
  const v = Number((await db.clinicSetting.findUnique({ where: { key: HOLD_KEY } }))?.value);
  return Number.isInteger(v) && v >= 1 && v <= 14 ? v : MANUAL_HOLD_DEFAULT;
}
/** Bank details are complete enough to pay: a name, a bank, an account number and a routing code (IFSC, BSB or SWIFT). */
export const bankReady = (b: BankDetails) => !!(b.accountName && b.bankName && b.accountNumber && (b.ifsc || b.bsb || b.swift));
export const payIdReady = (p: PayIdDetails) => !!(p.payId && p.payIdName);

export async function saveManualDetails(bank: Partial<BankDetails>, payId: Partial<PayIdDetails>, holdDays: number) {
  const ops = [
    ...BANK_FIELDS.map((f) => [BANK_PREFIX + f, (bank[f] ?? "").trim().slice(0, f === "note" ? 300 : 80)] as const),
    ...PAYID_FIELDS.map((f) => [PAYID_PREFIX + f, (payId[f] ?? "").trim().slice(0, f === "note" ? 300 : 80)] as const),
    [HOLD_KEY, String(holdDays)] as const,
  ];
  await db.$transaction(ops.map(([key, value]) => db.clinicSetting.upsert({ where: { key }, update: { value }, create: { key, value } })));
}

// ───────────── What checkout may offer ─────────────

export type MethodState =
  | { method: PayMethod; ok: true; mode: Mode | "MANUAL" }
  | { method: PayMethod; ok: false; reason: "notConfigured" | "liveNotEnabled" | "testNotAllowed" | "noDetails" | "currency" };

/** Every method switched on for the country, with whether it can take payments right now (Admin and checkout). */
export async function methodStates(country: string = DEFAULT_COUNTRY): Promise<MethodState[]> {
  const c = await db.country.findUnique({ where: { code: country }, select: { enabled: true, paymentMethods: true, paymentProvider: true, currency: true } });
  if (!c?.enabled) return [];
  const [bank, payId] = await Promise.all([bankDetails(), payIdDetails()]);
  return parseMethods(c).map((method): MethodState => {
    if (isGateway(method)) {
      const u = usable(method as ProviderName);
      return u.ok ? { method, ok: true, mode: u.mode } : { method, ok: false, reason: u.reason };
    }
    if (method === "BANK_TRANSFER") return bankReady(bank) ? { method, ok: true, mode: "MANUAL" } : { method, ok: false, reason: "noDetails" };
    if (STORE_CURRENCY !== "AUD") return { method, ok: false, reason: "currency" };
    return payIdReady(payId) ? { method, ok: true, mode: "MANUAL" } : { method, ok: false, reason: "noDetails" };
  });
}

/** The methods checkout offers (in the country's order), each with TEST marking for gateways in test mode. */
export async function availableMethods(country: string = DEFAULT_COUNTRY) {
  return (await methodStates(country)).filter((s): s is Extract<MethodState, { ok: true }> => s.ok).map((s) => ({ method: s.method, test: s.mode === "TEST" }));
}

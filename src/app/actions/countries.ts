"use server";
import { revalidatePath } from "next/cache";
import { PAY_METHODS } from "@/lib/payments/methods";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { COUNTRY_FEATURES } from "@/lib/countries";
import { str } from "@/lib/format";
import type { FormState } from "./auth";
import { getT } from "@/i18n/server";

/** Messages to staff, in the language they chose (admin.msg.*). */
const say = async (key: string, vars?: Record<string, string | number>) => (await getT())(`admin.msg.${key}`, vars);

/** Switch a country and its features on or off. Disabling a country never deletes anyone's data. */
export async function saveCountry(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("countries:manage");
  const code = str(fd, "code").toUpperCase();
  const c = await db.country.findUnique({ where: { code } });
  if (!c) return { error: await say("countryNotFound") };
  const emergencyNumber = str(fd, "emergencyNumber");
  if (!/^[0-9]{2,4}$/.test(emergencyNumber)) return { error: await say("emergencyDigits") };
  const currency = str(fd, "currency").toUpperCase();
  // Payment methods (Release 3): any of the gateways and manual methods; paymentProvider keeps the first gateway for older code.
  const methods = PAY_METHODS.filter((m) => fd.get(`pm_${m}`) === "on");
  const paymentMethods = methods.join(","), paymentProvider = methods.find((m) => m === "RAZORPAY" || m === "STRIPE") ?? "";
  if (!/^[A-Z]{3}$/.test(currency)) return { error: await say("currencyCode") };
  const codMaxRaw = str(fd, "codMaxOrder") || "0";
  if (!/^\d{1,9}$/.test(codMaxRaw)) return { error: await say("codMaxNumber") };
  const data = {
    enabled: fd.get("enabled") === "on", emergencyNumber, urgentNumber: str(fd, "urgentNumber").slice(0, 20), crisisLine: str(fd, "crisisLine").slice(0, 80), currency, paymentProvider, paymentMethods,
    codEnabled: fd.get("codEnabled") === "on", codMaxOrder: Number(codMaxRaw),
    ...Object.fromEntries(COUNTRY_FEATURES.map((f) => [f, fd.get(f) === "on"])),
  };
  await db.country.update({ where: { code }, data });
  await audit(s, "COUNTRY_UPDATED", "Country", code, data);
  revalidatePath("/admin/countries");
  return { message: await say("countrySaved", { name: c.name }) };
}

/** Adds a further country (switched off). Its emergency number must be checked by the admin. */
export async function addCountry(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("countries:manage");
  const code = str(fd, "code").toUpperCase(), name = str(fd, "name"), emergencyNumber = str(fd, "emergencyNumber"), currency = str(fd, "currency").toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return { error: await say("isoCode") };
  if (!name) return { error: await say("countryName") };
  if (!/^[0-9]{2,4}$/.test(emergencyNumber)) return { error: await say("emergencyDigits") };
  if (!/^[A-Z]{3}$/.test(currency)) return { error: await say("currencyCode") };
  if (await db.country.findUnique({ where: { code } })) return { error: await say("countryExists") };
  await db.country.create({ data: { code, name, emergencyNumber, currency, enabled: false } });
  await audit(s, "COUNTRY_ADDED", "Country", code);
  revalidatePath("/admin/countries");
  return { message: await say("countryAdded", { name }) };
}

const addressRefresh = () => { revalidatePath("/admin/countries", "layout"); revalidatePath("/register"); revalidatePath("/account/address"); };

/** Address settings of a country: listed in registration and address forms, dial code, regions and postcode rule. */
export async function saveAddressCountry(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("countries:manage");
  const t = await getT();
  const code = str(fd, "code").slice(0, 2).toUpperCase();
  const before = await db.country.findUnique({ where: { code } });
  if (!before) return { error: t("address.admin.err.country") };
  const dialCode = str(fd, "dialCode").slice(0, 4).replace(/\D/g, "");
  const postcodePattern = str(fd, "postcodePattern").slice(0, 200);
  if (!/^\d{1,4}$/.test(dialCode)) return { error: t("address.admin.err.dialCode") };
  if (postcodePattern) { try { new RegExp(postcodePattern); } catch { return { error: t("address.admin.err.pattern") }; } }
  // The "listed" switch is stored in the emergencyActive column (original name kept; no data migration needed).
  const data = { emergencyActive: fd.get("listed") === "on", dialCode, hasRegions: fd.get("hasRegions") === "on", postcodeRequired: fd.get("postcodeRequired") === "on", postcodePattern };
  await db.country.update({ where: { code }, data });
  const pick = (c: typeof before) => ({ listed: c.emergencyActive, dialCode: c.dialCode, hasRegions: c.hasRegions, postcodeRequired: c.postcodeRequired, postcodePattern: c.postcodePattern });
  await audit(s, "ADDRESS_COUNTRY_UPDATE", "Country", code, { before: pick(before), after: { ...data, listed: data.emergencyActive } });
  addressRefresh();
  return { message: t("address.admin.saved") };
}

/** Add a region (ISO 3166-2 code) or switch one on or off. */
export async function saveRegion(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("countries:manage");
  const t = await getT();
  const countryCode = str(fd, "countryCode").slice(0, 2).toUpperCase();
  const code = str(fd, "code").slice(0, 10).toUpperCase();
  const name = str(fd, "name").slice(0, 100);
  if (!/^[A-Z]{2}-[A-Z0-9]{1,3}$/.test(code) || !code.startsWith(`${countryCode}-`)) return { error: t("address.admin.err.regionCode") };
  if (name.length < 2) return { error: t("address.admin.err.name") };
  if (!(await db.country.findUnique({ where: { code: countryCode } }))) return { error: t("address.admin.err.country") };
  const before = await db.region.findUnique({ where: { code } });
  const after = await db.region.upsert({ where: { code }, create: { code, countryCode, name, active: fd.get("active") === "on" }, update: { name, active: fd.get("active") === "on" } });
  await audit(s, before ? "REGION_UPDATE" : "REGION_CREATE", "Region", code, { before, after });
  addressRefresh();
  return { message: t("address.admin.saved") };
}

"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { COUNTRY_FEATURES, PAYMENT_PROVIDERS } from "@/lib/countries";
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
  const currency = str(fd, "currency").toUpperCase(), paymentProvider = str(fd, "paymentProvider");
  if (!/^[A-Z]{3}$/.test(currency)) return { error: await say("currencyCode") };
  if (!(paymentProvider in PAYMENT_PROVIDERS)) return { error: await say("chooseProvider") };
  const data = {
    enabled: fd.get("enabled") === "on", emergencyNumber, urgentNumber: str(fd, "urgentNumber").slice(0, 20), crisisLine: str(fd, "crisisLine").slice(0, 80), currency, paymentProvider,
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

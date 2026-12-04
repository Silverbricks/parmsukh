"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { COUNTRY_FEATURES, PAYMENT_PROVIDERS } from "@/lib/countries";
import { str } from "@/lib/format";
import type { FormState } from "./auth";

/** Switch a country and its features on or off. Disabling a country never deletes anyone's data. */
export async function saveCountry(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("countries:manage");
  const code = str(fd, "code").toUpperCase();
  const c = await db.country.findUnique({ where: { code } });
  if (!c) return { error: "Country not found." };
  const emergencyNumber = str(fd, "emergencyNumber");
  if (!/^[0-9]{2,4}$/.test(emergencyNumber)) return { error: "Enter the emergency number (2–4 digits)." };
  const currency = str(fd, "currency").toUpperCase(), paymentProvider = str(fd, "paymentProvider");
  if (!/^[A-Z]{3}$/.test(currency)) return { error: "Use the three-letter currency code." };
  if (!(paymentProvider in PAYMENT_PROVIDERS)) return { error: "Choose a payment provider." };
  const data = {
    enabled: fd.get("enabled") === "on", emergencyNumber, urgentNumber: str(fd, "urgentNumber").slice(0, 20), currency, paymentProvider,
    ...Object.fromEntries(COUNTRY_FEATURES.map((f) => [f, fd.get(f) === "on"])),
  };
  await db.country.update({ where: { code }, data });
  await audit(s, "COUNTRY_UPDATED", "Country", code, data);
  revalidatePath("/admin/countries");
  return { message: `${c.name} saved.` };
}

/** Adds a further country (switched off). Its emergency number must be checked by the admin. */
export async function addCountry(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("countries:manage");
  const code = str(fd, "code").toUpperCase(), name = str(fd, "name"), emergencyNumber = str(fd, "emergencyNumber"), currency = str(fd, "currency").toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return { error: "Use the two-letter ISO country code." };
  if (!name) return { error: "Enter the country name." };
  if (!/^[0-9]{2,4}$/.test(emergencyNumber)) return { error: "Enter the emergency number (2–4 digits)." };
  if (!/^[A-Z]{3}$/.test(currency)) return { error: "Use the three-letter currency code." };
  if (await db.country.findUnique({ where: { code } })) return { error: "That country already exists." };
  await db.country.create({ data: { code, name, emergencyNumber, currency, enabled: false } });
  await audit(s, "COUNTRY_ADDED", "Country", code);
  revalidatePath("/admin/countries");
  return { message: `${name} added (switched off).` };
}

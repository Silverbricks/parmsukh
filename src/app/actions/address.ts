"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { getT } from "@/i18n/server";
import { readAddressForm, storeAddress } from "@/lib/user-address";

type State = { error?: string; message?: string } | null;

/** The member's residential address (street, city and postcode encrypted at rest). */
export async function saveMyAddress(_: State, fd: FormData): Promise<State> {
  const { session } = await requirePatient();
  const t = await getT();
  const r = await readAddressForm(fd);
  if ("problem" in r) return { error: t(`address.reg.err.${r.problem}`) };
  await storeAddress(session.uid, r.value);
  const country = await db.country.findUnique({ where: { code: r.value.country }, select: { name: true } });
  if (country) await db.patient.updateMany({ where: { userId: session.uid }, data: { country: country.name } });
  await audit(session, "ADDRESS_UPDATE", "User", session.uid); // never the address itself
  revalidatePath("/account", "layout");
  return { message: t("address.page.saved") };
}

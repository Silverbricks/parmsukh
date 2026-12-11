"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { getT } from "@/i18n/server";
import { LOCATION_COOKIE } from "@/lib/emergency";
import { todayYmd } from "@/lib/emergency-rules";

type State = { error?: string; message?: string } | null;
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
/** Only same-site paths may be used as the page to return to. */
const safeNext = (n: string) => (/^\/(?!\/)[\w\-/?=&.%]*$/.test(n) ? n : "/emergency-services");

/** A country/region pair that exists and is active (region optional, and must belong to the country). */
async function validLocation(country: string, region: string) {
  if (!/^[A-Z]{2}$/.test(country)) return null;
  const c = await db.country.findFirst({ where: { code: country, emergencyActive: true }, select: { code: true } });
  if (!c) return null;
  if (!region) return { country, region: "" };
  const r = await db.region.findFirst({ where: { code: region, countryCode: country, active: true }, select: { code: true } });
  return { country, region: r ? r.code : "" };
}

/**
 * The visitor confirms where they are (SRS §2.1 step 1). Guests: remembered on this device only (cookie). Members:
 * also saved as their confirmed emergency location. Never asks for login.
 */
export async function setEmergencyLocation(fd: FormData) {
  const loc = await validLocation(str(fd, "country"), str(fd, "region"));
  const next = safeNext(str(fd, "next") || "/emergency-services");
  if (!loc) redirect(`/emergency-services?change=1`);
  const jar = await cookies();
  jar.set(LOCATION_COOKIE, `${loc.country}|${loc.region}`, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  const s = await getSession();
  if (s?.role === "PATIENT") {
    await db.userEmergencyLocation.upsert({
      where: { userId: s.uid },
      update: { confirmedCountry: loc.country, confirmedRegion: loc.region, confirmedAt: new Date(), needsConfirm: false },
      create: { userId: s.uid, confirmedCountry: loc.country, confirmedRegion: loc.region, confirmedAt: new Date() },
    });
  }
  redirect(next.replace(/([?&])change=1&?/, "$1").replace(/[?&]$/, ""));
}

/** Forget the location chosen on this device (and a member's confirmed location), going back to the default order. */
export async function clearEmergencyLocation() {
  (await cookies()).delete(LOCATION_COOKIE);
  const s = await getSession();
  if (s?.role === "PATIENT") await db.userEmergencyLocation.updateMany({ where: { userId: s.uid }, data: { confirmedCountry: null, confirmedRegion: "", confirmedAt: null } });
  redirect("/emergency-services");
}

/** Travel Mode on (SRS §9.3): temporary country without touching the residential address. */
export async function startTravel(_: State, fd: FormData): Promise<State> {
  const t = await getT();
  const s = await getSession();
  if (s?.role !== "PATIENT") return { error: t("emergency.travel.signIn") };
  const loc = await validLocation(str(fd, "country"), str(fd, "region"));
  if (!loc) return { error: t("emergency.travel.pickCountry") };
  const until = str(fd, "until");
  if (until && (!/^\d{4}-\d{2}-\d{2}$/.test(until) || until < todayYmd())) return { error: t("emergency.travel.badDate") };
  await db.userEmergencyLocation.upsert({
    where: { userId: s.uid },
    update: { travelCountry: loc.country, travelRegion: loc.region, travelUntil: until || null, confirmedCountry: null, confirmedRegion: "", confirmedAt: null },
    create: { userId: s.uid, travelCountry: loc.country, travelRegion: loc.region, travelUntil: until || null },
  });
  (await cookies()).delete(LOCATION_COOKIE); // the travel country now decides, not an older choice on this device
  await audit({ uid: s.uid, role: s.role }, "TRAVEL_MODE_ON", "User", s.uid);
  revalidatePath("/account", "layout");
  return { message: t("emergency.travel.started") };
}

/** "I'm back home": Travel Mode off. */
export async function endTravel(_: State): Promise<State> {
  const t = await getT();
  const s = await getSession();
  if (s?.role !== "PATIENT") return { error: t("emergency.travel.signIn") };
  await db.userEmergencyLocation.updateMany({ where: { userId: s.uid }, data: { travelCountry: null, travelRegion: "", travelUntil: null, confirmedCountry: null, confirmedRegion: "", confirmedAt: null } });
  (await cookies()).delete(LOCATION_COOKIE);
  await audit({ uid: s.uid, role: s.role }, "TRAVEL_MODE_OFF", "User", s.uid);
  revalidatePath("/account", "layout");
  return { message: t("emergency.travel.ended") };
}

/** After a change of registered country (SRS §3.2.7): the member confirms that their registered location applies. */
export async function confirmRegisteredLocation(_: State): Promise<State> {
  const t = await getT();
  const s = await getSession();
  if (s?.role !== "PATIENT") return { error: t("emergency.travel.signIn") };
  await db.userEmergencyLocation.updateMany({ where: { userId: s.uid }, data: { needsConfirm: false, confirmedCountry: null, confirmedRegion: "", confirmedAt: null } });
  (await cookies()).delete(LOCATION_COOKIE);
  revalidatePath("/account", "layout");
  return { message: t("emergency.confirm.done") };
}

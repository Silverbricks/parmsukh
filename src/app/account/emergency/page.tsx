import Link from "next/link";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { getT } from "@/i18n/server";
import { emergencyCountries } from "@/lib/emergency";
import { travelActive } from "@/lib/emergency-rules";
import { confirmRegisteredLocation, endTravel, startTravel } from "@/app/actions/emergency";
import { DashboardEmergencyCard, EmergencySection } from "@/components/emergency/profile-section";
import { regionsByCountry } from "@/components/emergency/card";
import { CountryRegionFields } from "@/components/emergency/client";

export async function generateMetadata() {
  return { title: (await getT())("emergency.account.title") };
}

/** Member › Emergency Services (SRS §8.1 item 7): current card, Travel Mode and links to the personal emergency pages. */
export default async function AccountEmergency() {
  const { session } = await requirePatient();
  const [t, loc, countries, regions] = await Promise.all([getT(), db.userEmergencyLocation.findUnique({ where: { userId: session.uid } }), emergencyCountries(), regionsByCountry()]);
  const travelling = travelActive(loc);
  const travelName = travelling ? countries.find((c) => c.code === loc!.travelCountry)?.name ?? loc!.travelCountry : "";
  return (
    <div className="space-y-6">
      <PageHeader title={t("emergency.account.title")} sub={t("emergency.account.sub")} />
      {loc?.needsConfirm && (
        <section className="card space-y-2 border-2 border-red-700" data-testid="confirm-location-card">
          <h2 className="section-title">{t("emergency.confirm.title")}</h2>
          <p className="text-sm">{t("emergency.confirm.text")}</p>
          <ActionForm action={confirmRegisteredLocation} submit={t("emergency.confirm.useRegistered")} className="space-y-2" submitClass="btn border border-red-800 bg-red-700 text-white hover:bg-red-800"><span /></ActionForm>
          <Link href="/emergency-services?change=1" className="text-sm underline">{t("emergency.confirm.chooseOther")}</Link>
        </section>
      )}
      <DashboardEmergencyCard />
      <section id="travel" className="card space-y-3" data-testid="travel-mode">
        <h2 className="section-title">{t("emergency.travel.title")}</h2>
        <p className="text-sm text-charcoal-700">{t("emergency.travel.text")}</p>
        {travelling ? (
          <div className="space-y-2">
            <p className="rounded-lg bg-red-700 px-3 py-2 text-sm font-semibold text-white" data-testid="travel-on">
              {t("emergency.travel.on", { country: travelName ?? "" })}{loc!.travelUntil ? ` ${t("emergency.travel.until", { date: loc!.travelUntil })}` : ""}
            </p>
            <ActionForm action={endTravel} submit={t("emergency.travel.backHome")} className="space-y-2"><span /></ActionForm>
          </div>
        ) : (
          <ActionForm action={startTravel} submit={t("emergency.travel.start")}>
            <CountryRegionFields idPrefix="travel" countries={countries} regions={regions} />
            <label className="block max-w-xs"><span className="label">{t("emergency.travel.untilLabel")}</span><input className="input" type="date" name="until" /></label>
          </ActionForm>
        )}
      </section>
      <EmergencySection userId={session.uid} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Link href="/account/address" className="card hover:border-red-400"><b>{t("emergency.address.title")} →</b></Link>
        <Link href="/account/emergency-contacts" className="card hover:border-red-400"><b>{t("emergency.contacts.title")} →</b></Link>
        <Link href="/account/medical-card" className="card hover:border-red-400"><b>{t("emergency.card.title")} →</b></Link>
      </div>
    </div>
  );
}

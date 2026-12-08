import { db } from "@/lib/db";
import { CLINIC } from "@/lib/constants";
import { getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("contact.title") };
}

export default async function Contact() {
  const [t, rows] = await Promise.all([getT(), db.clinicSetting.findMany()]);
  const settings = Object.fromEntries(rows.map((s) => [s.key, s.value]));
  return (
    <div className="container-p max-w-3xl py-12">
      <h1 className="text-4xl font-semibold">{t("contact.heading")}</h1>
      <div className="card mt-6 space-y-2 text-sm">
        <div><b>{settings.clinic_name ?? CLINIC.name}</b></div>
        <div>{settings.clinic_address ?? CLINIC.address}</div>
        {settings.clinic_phone && <div>{t("contact.phone", { phone: settings.clinic_phone })}</div>}
        <div>{t("contact.email", { email: settings.clinic_email ?? CLINIC.email })}</div>
        <div>{t("contact.hours", { hours: settings.opening_hours ?? "" })}</div>
      </div>
      <p className="mt-6 text-sm"><Rich text={t("contact.ask")} tags={{ link: (s) => <a href="/ask" className="font-medium text-forest-700 underline">{s}</a> }} /></p>
      <p className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <Rich text={t("contact.emergency")} tags={{ b: (s) => <b>{s}</b> }} />
      </p>
    </div>
  );
}

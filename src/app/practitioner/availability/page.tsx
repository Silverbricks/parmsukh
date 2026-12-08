import { requireDoctor } from "@/lib/auth";
import { verificationState } from "@/lib/practitioner-data";
import { addMyLeave, removeMyLeave, saveMyHours } from "@/app/actions/practitioner";
import { ActionForm } from "@/components/action-form";
import { HoursForm } from "@/components/practitioner-forms";
import { Field, PageHeader } from "@/components/ui";
import { fmtDate, istNow } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export default async function PractitionerAvailability() {
  const { doctor } = await requireDoctor();
  const { d } = await verificationState(doctor.id);
  const today = istNow().date;
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  return (
    <div className="space-y-6">
      <PageHeader title={t("practitionerPortal.availability.title")} sub={t("practitionerPortal.availability.sub", { minutes: d.slotMinutes })} />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card"><h2 className="section-title mb-3">{t("practitionerPortal.availability.weeklyHours")}</h2><HoursForm availability={d.availability} action={saveMyHours} /></div>
        <div className="card space-y-3">
          <h2 className="section-title">{t("practitionerPortal.availability.daysOff")}</h2>
          <ActionForm action={addMyLeave} submit={t("practitionerPortal.availability.addDayOff")} resetOnSuccess className="flex flex-wrap items-end gap-2">
            <Field label={t("practitionerPortal.availability.date")} name="date" type="date" required min={today} />
            <Field label={t("practitionerPortal.availability.reasonOptional")} name="reason" />
          </ActionForm>
          <ul className="space-y-1 text-sm">
            {d.leaves.filter((l) => l.date >= today).map((l) => (
              <li key={l.id} className="flex justify-between"><span>{fmtDate(l.date, intl)} {l.reason && <span className="text-charcoal-500">– {l.reason}</span>}</span>
                <form action={removeMyLeave}><input type="hidden" name="id" value={l.id} /><button className="text-xs text-red-700">{t("practitionerPortal.availability.remove")}</button></form></li>
            ))}
            {!d.leaves.some((l) => l.date >= today) && <li className="text-charcoal-500">{t("practitionerPortal.availability.noDaysOff")}</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}

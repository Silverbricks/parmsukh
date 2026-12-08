import { requireDoctor } from "@/lib/auth";
import { verificationState } from "@/lib/practitioner-data";
import { saveMyLocation } from "@/app/actions/practitioner";
import { LocationForm } from "@/components/practitioner-forms";
import { PageHeader } from "@/components/ui";
import { getT } from "@/i18n/server";

export default async function PractitionerLocations() {
  const { doctor } = await requireDoctor();
  const { d } = await verificationState(doctor.id);
  const t = await getT();
  return (
    <div className="space-y-6">
      <PageHeader title={t("practitionerPortal.locations.title")} sub={t("practitionerPortal.locations.sub")} />
      {d.locations.map((l) => <div key={l.id} className="card"><LocationForm l={l} action={saveMyLocation} /></div>)}
      <div className="card"><h2 className="section-title mb-3">{t("practitionerPortal.locations.add")}</h2><LocationForm action={saveMyLocation} /></div>
    </div>
  );
}

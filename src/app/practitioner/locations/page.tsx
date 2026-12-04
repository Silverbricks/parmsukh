import { requireDoctor } from "@/lib/auth";
import { verificationState } from "@/lib/practitioner-data";
import { saveMyLocation } from "@/app/actions/practitioner";
import { LocationForm } from "@/components/practitioner-forms";
import { PageHeader } from "@/components/ui";

export default async function PractitionerLocations() {
  const { doctor } = await requireDoctor();
  const { d } = await verificationState(doctor.id);
  return (
    <div className="space-y-6">
      <PageHeader title="Clinic locations" sub="Where you see patients in person. Patients choose one when they book an in-person appointment." />
      {d.locations.map((l) => <div key={l.id} className="card"><LocationForm l={l} action={saveMyLocation} /></div>)}
      <div className="card"><h2 className="section-title mb-3">Add a location</h2><LocationForm action={saveMyLocation} /></div>
    </div>
  );
}

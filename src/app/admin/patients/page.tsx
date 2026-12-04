import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { Empty, Field, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { sendPatientAccessLink } from "@/app/actions/admin";
import { can } from "@/lib/rbac";
import { age, fmtDate } from "@/lib/format";

// Administrative registry: demographics only. No clinical data is loaded here.
export default async function PatientRegistry({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const s = await requirePermission("patients:read");
  const term = q?.trim().slice(0, 60);
  const patients = await db.patient.findMany({
    where: term ? { OR: [{ patientCode: { contains: term } }, { firstName: { contains: term } }, { lastName: { contains: term } }, { mobile: { contains: term } }, { email: { contains: term } }] } : {},
    select: { id: true, patientCode: true, firstName: true, lastName: true, mobile: true, email: true, dob: true, city: true, createdAt: true, userId: true, _count: { select: { appointments: true } } },
    orderBy: { createdAt: "desc" }, take: 100,
  });
  if (term) await audit(s, "PATIENT_REGISTRY_SEARCH", "Patient", undefined, { term });
  return (
    <div className="space-y-6">
      <PageHeader title="Patient registry" sub="Administrative details only – clinical records are visible to treating practitioners." />
      <form className="card flex gap-2"><input className="input max-w-md" name="q" defaultValue={term} placeholder="Patient ID, name, mobile or email" /><button className="btn-primary">Search</button></form>
      {can(s.role, "patients:create") && (
        <div className="card">
          <h2 className="section-title">Patient account access</h2>
          <p className="mt-1 text-sm text-charcoal-700">For a patient who cannot log in because their record has no email (or a wrong one). Check their identity first – in person or by calling the mobile number on file. If they have a portal account they receive a single-use link to set their password; otherwise they can then register online with this email.</p>
          <ActionForm action={sendPatientAccessLink} submit="Save email & send link" className="mt-4 grid gap-3 md:grid-cols-3" resetOnSuccess>
            <Field label="Patient ID" name="patientCode" required placeholder="PAR-000001" />
            <Field label="Patient's email address" name="email" type="email" required />
            <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" name="identityChecked" required /> I have checked the patient&apos;s identity</label>
          </ActionForm>
        </div>
      )}
      <div className="card overflow-x-auto">
        {patients.length ? (
          <table className="table">
            <thead><tr><th>Patient ID</th><th>Name</th><th>Age</th><th>Mobile</th><th>Email</th><th>City</th><th>Portal</th><th>Bookings</th><th>Registered</th></tr></thead>
            <tbody>{patients.map((p) => (
              <tr key={p.id}><td className="font-mono text-xs">{p.patientCode}</td><td>{p.firstName} {p.lastName}</td><td>{age(p.dob) ?? "—"}</td><td>{p.mobile}</td><td>{p.email ?? "—"}</td><td>{p.city ?? "—"}</td><td>{p.userId ? "Yes" : "No"}</td><td>{p._count.appointments}</td><td>{fmtDate(p.createdAt)}</td></tr>
            ))}</tbody>
          </table>
        ) : <Empty>No patients found.</Empty>}
      </div>
    </div>
  );
}

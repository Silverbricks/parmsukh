import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { Empty, Field, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { sendPatientAccessLink } from "@/app/actions/admin";
import { can } from "@/lib/rbac";
import { age, fmtDate } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

// Administrative registry: demographics only. No clinical data is loaded here.
export default async function PatientRegistry({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const s = await requirePermission("patients:read");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const term = q?.trim().slice(0, 60);
  const patients = await db.patient.findMany({
    where: term ? { OR: [{ patientCode: { contains: term } }, { firstName: { contains: term } }, { lastName: { contains: term } }, { mobile: { contains: term } }, { email: { contains: term } }] } : {},
    select: { id: true, patientCode: true, firstName: true, lastName: true, mobile: true, email: true, dob: true, city: true, createdAt: true, userId: true, _count: { select: { appointments: true } } },
    orderBy: { createdAt: "desc" }, take: 100,
  });
  // Audited without the search words themselves (they are often a name or phone number): kind of search + result count.
  await audit(s, term ? "PATIENT_REGISTRY_SEARCH" : "PATIENT_REGISTRY_VIEW", "Patient", undefined, { kind: term ? (/^[0-9+ ]+$/.test(term) ? "number" : term.includes("@") ? "email" : "text") : "list", results: patients.length });
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.nav.patients")} sub={t("admin.patients.sub")} />
      <form className="card flex gap-2"><input className="input max-w-md" name="q" defaultValue={term} placeholder={t("admin.patients.searchPlaceholder")} /><button className="btn-primary">{t("admin.patients.search")}</button></form>
      {can(s.role, "patients:create") && (
        <div className="card">
          <h2 className="section-title">{t("admin.patients.access")}</h2>
          <p className="mt-1 text-sm text-charcoal-700">{t("admin.patients.accessHelp")}</p>
          <ActionForm action={sendPatientAccessLink} submit={t("admin.patients.sendLink")} className="mt-4 grid gap-3 md:grid-cols-3" resetOnSuccess>
            <Field label={t("admin.patients.patientId")} name="patientCode" required placeholder="PAR-000001" />
            <Field label={t("admin.patients.email")} name="email" type="email" required />
            <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" name="identityChecked" required /> {t("admin.patients.identityChecked")}</label>
          </ActionForm>
        </div>
      )}
      <div className="card overflow-x-auto">
        {patients.length ? (
          <table className="table">
            <thead><tr><th>{t("admin.patients.patientId")}</th><th>{t("admin.patients.name")}</th><th>{t("admin.patients.age")}</th><th>{t("admin.patients.mobile")}</th><th>{t("admin.patients.emailCol")}</th><th>{t("admin.patients.city")}</th><th>{t("admin.patients.portal")}</th><th>{t("admin.patients.bookings")}</th><th>{t("admin.patients.registered")}</th></tr></thead>
            <tbody>{patients.map((p) => (
              <tr key={p.id}><td className="font-mono text-xs">{p.patientCode}</td><td>{p.firstName} {p.lastName}</td><td>{age(p.dob) ?? "—"}</td><td>{p.mobile}</td><td>{p.email ?? "—"}</td><td>{p.city ?? "—"}</td><td>{p.userId ? t("common.yes") : t("common.no")}</td><td>{p._count.appointments}</td><td>{fmtDate(p.createdAt, intl)}</td></tr>
            ))}</tbody>
          </table>
        ) : <Empty>{t("admin.patients.none")}</Empty>}
      </div>
    </div>
  );
}

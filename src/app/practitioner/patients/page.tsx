import Link from "next/link";
import { db } from "@/lib/db";
import { requireDoctor } from "@/lib/auth";
import { treatingPatientIds } from "@/lib/clinical-access";
import { consentState } from "@/lib/clinical-rules";
import { hasPermission } from "@/lib/practitioner-rules";
import { Badge, Empty, Notice, PageHeader } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export const dynamic = "force-dynamic";

/** The practitioner's patients: assigned to them, or with a booking that is not cancelled. Names and dates only here. */
export default async function MyPatients({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { doctor } = await requireDoctor();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  if (!hasPermission(doctor, "VIEW_PATIENTS")) return (<div className="space-y-6"><PageHeader title={t("clinical.list.title")} /><Notice tone="warn">{t("clinical.list.noPermission")}</Notice></div>);
  const q = ((await searchParams).q ?? "").trim().slice(0, 80);
  const ids = await treatingPatientIds(doctor.id);
  const patients = await db.patient.findMany({
    where: { id: { in: ids }, ...(q ? { OR: [{ firstName: { contains: q } }, { lastName: { contains: q } }, { patientCode: { contains: q.toUpperCase() } }] } : {}) },
    select: { id: true, patientCode: true, firstName: true, lastName: true, consents: { where: { type: "TREATMENT" }, select: { type: true, granted: true, version: true, createdAt: true } } },
    orderBy: [{ firstName: "asc" }, { lastName: "asc" }], take: 300,
  });
  const pids = patients.map((p) => p.id);
  const [last, next] = await Promise.all([
    db.careConsultation.groupBy({ by: ["patientId"], where: { patientId: { in: pids }, doctorId: doctor.id }, _max: { date: true } }),
    db.careFollowUp.groupBy({ by: ["patientId"], where: { patientId: { in: pids }, doctorId: doctor.id, status: { in: ["DUE", "BOOKED"] } }, _min: { dueDate: true } }),
  ]);
  const lastBy = new Map(last.map((x) => [x.patientId, x._max.date]));
  const nextBy = new Map(next.map((x) => [x.patientId, x._min.dueDate]));
  return (
    <div className="space-y-6">
      <PageHeader title={t("clinical.list.title")} sub={t("clinical.list.sub")} />
      <form className="flex gap-2" role="search">
        <input className="input max-w-md" name="q" defaultValue={q} placeholder={t("clinical.list.search")} aria-label={t("clinical.list.search")} />
        <button className="btn-outline">{t("common.search")}</button>
      </form>
      <div className="card overflow-x-auto">
        {patients.length ? (
          <table className="table" data-testid="my-patients">
            <thead><tr><th>{t("clinical.list.code")}</th><th>{t("clinical.list.name")}</th><th>{t("clinical.list.consent")}</th><th>{t("clinical.list.lastConsultation")}</th><th>{t("clinical.list.nextFollowUp")}</th><th /></tr></thead>
            <tbody>{patients.map((p) => {
              const c = consentState(p.consents, "TREATMENT");
              return (
                <tr key={p.id}>
                  <td className="font-mono text-xs">{p.patientCode}</td>
                  <td>{`${p.firstName} ${p.lastName}`.trim()}</td>
                  <td><Badge s={c.current ? "ACTIVE" : "DISABLED"} text={c.current ? t("clinical.admin.status.yes") : t("clinical.admin.status.no")} /></td>
                  <td>{lastBy.get(p.id) ? fmtDate(lastBy.get(p.id)!, intl) : "—"}</td>
                  <td>{nextBy.get(p.id) ? fmtDate(nextBy.get(p.id)!, intl) : "—"}</td>
                  <td><Link className="btn-outline" href={`/practitioner/patients/${p.id}`}>{t("clinical.list.open")}</Link></td>
                </tr>
              );
            })}</tbody>
          </table>
        ) : <Empty>{t("clinical.list.none")}</Empty>}
      </div>
    </div>
  );
}

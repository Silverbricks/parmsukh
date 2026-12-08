import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { adminAppointment } from "@/app/actions/admin";
import { addDays, fmtDate, inr, istNow, label } from "@/lib/format";
import { MODES, SYSTEM_LABELS } from "@/lib/constants";
import { BOOKABLE_PRACTITIONER } from "@/lib/practitioners";
import { ReceptionBooking, Reschedule } from "./client";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export default async function AdminAppointments({ searchParams }: { searchParams: Promise<{ date?: string; status?: string; doctor?: string }> }) {
  const sp = await searchParams;
  await requirePermission("appointments:manage");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const today = istNow().date;
  const date = sp.date && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : today;
  const doctors = await db.doctor.findMany({ where: BOOKABLE_PRACTITIONER, include: { user: true } });
  const appts = await db.appointment.findMany({
    where: { ...(sp.status ? { status: sp.status } : { date: { gte: date, lte: addDays(date, 6) } }), ...(sp.doctor ? { doctorId: sp.doctor } : {}) },
    include: { patient: { select: { firstName: true, lastName: true, patientCode: true, mobile: true } }, doctor: { include: { user: true } } },
    orderBy: [{ date: "asc" }, { time: "asc" }],
  });
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.nav.appointments")} sub={sp.status ? t("admin.appts.status", { status: t.label("admin.status", sp.status, label(sp.status)) }) : t("admin.appts.weekOf", { date: fmtDate(date, intl) })}
        actions={<>
          <Link href={`/admin/appointments?date=${addDays(date, -7)}`} className="btn-ghost">{t("admin.appts.prev")}</Link>
          <Link href="/admin/appointments" className="btn-outline">{t("admin.appts.thisWeek")}</Link>
          <Link href={`/admin/appointments?date=${addDays(date, 7)}`} className="btn-ghost">{t("admin.appts.next")}</Link>
          <Link href="/admin/appointments?status=REQUESTED" className="btn-ghost">{t("admin.appts.requests")}</Link>
          <Link href="/admin/appointments?status=CANCELLED" className="btn-ghost">{t("admin.appts.cancelledTab")}</Link>
        </>} />
      <ReceptionBooking doctors={doctors.map((d) => ({ id: d.id, name: d.user.name }))} />
      <div className="card overflow-x-auto">
        {appts.length ? (
          <table className="table">
            <thead><tr><th>{t("admin.appts.when")}</th><th>{t("admin.appts.ref")}</th><th>{t("admin.appts.patient")}</th><th>{t("admin.appts.practitioner")}</th><th>{t("admin.appts.type")}</th><th>{t("admin.appts.payment")}</th><th>{t("admin.appts.statusCol")}</th><th>{t("admin.appts.actions")}</th></tr></thead>
            <tbody>{appts.map((a) => (
              <tr key={a.id}>
                <td className="whitespace-nowrap">{fmtDate(a.date, intl)}<br /><b>{a.time}</b></td>
                <td className="font-mono text-xs">{a.ref}</td>
                <td>{a.patient ? <>{a.patient.firstName} {a.patient.lastName}<div className="text-xs text-charcoal-500">{a.patient.patientCode} · {a.patient.mobile}</div></> : <>{a.guestName}<div className="text-xs text-charcoal-500">{t("admin.appts.guest")} · {a.guestMobile}</div></>}</td>
                <td>{a.doctor.user.name}</td>
                <td className="text-xs">{t.label("labels.system", a.system, SYSTEM_LABELS[a.system] ?? a.system)}<br />{t.label("labels.mode", a.mode, MODES[a.mode as keyof typeof MODES])}</td>
                <td className="text-xs">{inr(a.fee - a.discount)} · {t.label("admin.payMethod", a.paymentMethod, label(a.paymentMethod))}<br /><Badge s={a.paymentStatus} text={t.label("admin.status", a.paymentStatus, label(a.paymentStatus))} /></td>
                <td><Badge s={a.status} text={t.label("admin.status", a.status, label(a.status))} /></td>
                <td>
                  <form action={adminAppointment} className="flex flex-wrap gap-1">
                    <input type="hidden" name="id" value={a.id} />
                    {a.status === "REQUESTED" && <button name="op" value="confirm" className="btn-primary btn-sm">{t("admin.appts.confirm")}</button>}
                    {a.paymentStatus === "PENDING" && a.status !== "CANCELLED" && <button name="op" value="paid" className="btn-outline btn-sm">{t("admin.appts.markPaid")}</button>}
                    {a.paymentStatus === "REFUND_REQUESTED" && <button name="op" value="refunded" className="btn-outline btn-sm">{t("admin.appts.markRefunded")}</button>}
                    {["CONFIRMED", "REQUESTED"].includes(a.status) && <><button name="op" value="no_show" className="btn-ghost btn-sm">{t("admin.appts.noShow")}</button><input className="input w-36 py-1 text-xs" name="reason" placeholder={t("admin.appts.cancelReason")} aria-label={t("admin.appts.cancelReason")} /><button name="op" value="cancel" className="btn-ghost btn-sm text-red-700">{t("admin.appts.cancel")}</button></>}
                  </form>
                  {["CONFIRMED", "REQUESTED"].includes(a.status) && <Reschedule id={a.id} doctorId={a.doctorId} />}
                </td>
              </tr>
            ))}</tbody>
          </table>
        ) : <Empty>{t("admin.appts.none")}</Empty>}
      </div>
    </div>
  );
}

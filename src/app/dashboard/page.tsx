import Link from "next/link";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { Badge, Empty, Notice, PageHeader, Stat } from "@/components/ui";
import { fmtDate, fmtDateTime, inr, istNow } from "@/lib/format";
import { MODES, SYSTEM_LABELS } from "@/lib/constants";

export default async function PatientHome({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { welcome } = await searchParams;
  const { session, patient } = await requirePatient();
  const today = istNow().date;
  // Messages are matched on the account's verified email (mobile numbers are not verified).
  const me = await db.user.findUnique({ where: { id: session.uid }, select: { email: true } });
  const [upcoming, family, orders, notifications] = await Promise.all([
    db.appointment.findMany({ where: { patientId: patient.id, date: { gte: today }, status: { in: ["CONFIRMED", "REQUESTED"] } }, include: { doctor: { include: { user: true } }, location: true, familyMember: true }, orderBy: [{ date: "asc" }, { time: "asc" }], take: 3 }),
    db.familyMember.count({ where: { patientId: patient.id, active: true } }),
    db.order.findMany({ where: { userId: session.uid }, orderBy: { createdAt: "desc" }, take: 3 }),
    me?.email ? db.notification.findMany({ where: { email: me.email, channel: "EMAIL" }, orderBy: { createdAt: "desc" }, take: 5 }) : Promise.resolve([]),
  ]);
  const next = upcoming[0];
  return (
    <div className="space-y-6">
      <PageHeader title={`Welcome, ${patient.firstName}`} sub={`Customer ID ${patient.patientCode}`}
        actions={<><Link href="/book" className="btn-primary">Book an appointment</Link><Link href="/guidance" className="btn-outline">Health guidance</Link><Link href="/store" className="btn-ghost">Shop</Link></>} />
      {welcome && <Notice tone="ok">Your account is ready. You can book appointments, add family members you book for, and track your orders here.</Notice>}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Upcoming appointments" value={upcoming.length} href="/dashboard/appointments" />
        <Stat label="Family members" value={family} href="/dashboard/family" tone="gold" />
        <Stat label="Recent orders" value={orders.length} href="/dashboard/orders" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="section-title">Next appointment</h2>
          {next ? (
            <div className="mt-3 text-sm">
              <div className="font-serif text-2xl text-forest-800">{fmtDate(next.date)} · {next.time}</div>
              <div>{SYSTEM_LABELS[next.system] ?? next.system} with {next.doctor.user.name}{next.familyMember ? ` · for ${next.familyMember.firstName}` : ""}</div>
              <div>{next.location ? `${next.location.name}, ${next.location.city}` : MODES[next.mode as keyof typeof MODES]}</div>
              <div className="mt-1 flex items-center gap-2 text-xs text-charcoal-500">Ref {next.ref} <Badge s={next.status} /></div>
              {next.mode === "ONLINE" && <div className="mt-2 text-xs">{next.videoLink ? <a className="underline" href={next.videoLink} target="_blank" rel="noreferrer">Join video appointment</a> : "Your video link will appear here before the appointment."}</div>}
            </div>
          ) : <div className="mt-3"><Empty>No upcoming appointments. <Link className="underline" href="/book">Book one</Link></Empty></div>}
        </section>
        <section className="card">
          <h2 className="section-title">Recent orders</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {orders.map((o) => <li key={o.id} className="flex items-center justify-between"><span>{o.number} · {inr(o.total)}</span><Badge s={o.status} /></li>)}
            {!orders.length && <li className="text-charcoal-500">No orders yet.</li>}
          </ul>
        </section>
      </div>
      <section className="card">
        <h2 className="section-title">Notifications</h2>
        <ul className="mt-3 divide-y divide-ivory-100 text-sm">
          {notifications.map((n) => <li key={n.id} className="py-2"><span className="text-xs text-charcoal-500">{fmtDateTime(n.createdAt)}</span><br />{n.message}</li>)}
          {!notifications.length && <li className="text-charcoal-500">No notifications.</li>}
        </ul>
      </section>
    </div>
  );
}

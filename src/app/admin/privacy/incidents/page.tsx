import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Empty, PageHeader } from "@/components/ui";
import { fmtDateTime, label } from "@/lib/format";
import { INCIDENT_CATEGORIES, NDB_ASSESS_DAYS, SEVERITIES } from "@/lib/privacy-cases";
import { createIncidentAction } from "@/app/actions/privacy";

export const dynamic = "force-dynamic";
export const metadata = { title: "Privacy incidents" };

/** Privacy Incident Centre (privacy:incidents). Tracks the Notifiable Data Breaches assessment and decisions. */
export default async function Incidents() {
  await requirePermission("privacy:incidents");
  const rows = await db.privacyIncident.findMany({ orderBy: { createdAt: "desc" }, take: 300, select: { id: true, ref: true, title: true, severity: true, status: true, discoveredAt: true, assessDueAt: true, ndbDecision: true } });
  const now = Date.now();
  return (
    <div className="space-y-6" data-testid="incidents">
      <PageHeader title="Privacy incidents" sub={`Suspected data breaches. Under the Notifiable Data Breaches scheme an assessment should be finished within ${NDB_ASSESS_DAYS} days of becoming aware; take legal advice on notification.`} />
      {rows.length ? (
        <div className="card overflow-x-auto"><table className="table"><thead><tr><th>Incident</th><th>Title</th><th>Severity</th><th>Status</th><th>Discovered</th><th>Assessment due</th><th>NDB decision</th></tr></thead>
          <tbody>{rows.map((i) => <tr key={i.id}><td className="font-mono"><Link href={`/admin/privacy/incidents/${i.id}`} className="underline">{i.ref}</Link></td><td>{i.title}</td><td>{label(i.severity)}</td><td>{label(i.status)}</td><td>{fmtDateTime(i.discoveredAt)}</td>
            <td className={!i.ndbDecision && i.assessDueAt.getTime() < now ? "font-semibold text-red-700" : ""}>{fmtDateTime(i.assessDueAt)}</td><td>{i.ndbDecision ? label(i.ndbDecision) : "—"}</td></tr>)}</tbody></table></div>
      ) : <Empty>No incidents recorded.</Empty>}
      <section className="card" data-testid="new-incident">
        <h2 className="section-title">Record an incident</h2>
        <ActionForm action={createIncidentAction} submit="Open incident" className="mt-2 grid gap-2 sm:grid-cols-2">
          <input className="input" name="title" placeholder="Short title (no personal details)" required maxLength={160} aria-label="Title" />
          <label className="block"><span className="label">Discovered on</span><input className="input" type="date" name="discoveredAt" required /></label>
          <select className="input" name="category" aria-label="Category">{INCIDENT_CATEGORIES.map((x) => <option key={x} value={x}>{label(x)}</option>)}</select>
          <select className="input" name="severity" aria-label="Severity">{SEVERITIES.map((x) => <option key={x} value={x}>{label(x)}</option>)}</select>
          <textarea className="textarea sm:col-span-2" name="description" rows={3} placeholder="What happened, how it was found" aria-label="Description" />
          <input className="input sm:col-span-2" name="affected" placeholder="Who or what is affected (numbers, kinds of information)" aria-label="Affected" />
        </ActionForm>
      </section>
    </div>
  );
}

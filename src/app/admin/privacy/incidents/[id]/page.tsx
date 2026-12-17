import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Notice, PageHeader } from "@/components/ui";
import { fmtDateTime, label } from "@/lib/format";
import { ENTRY_KINDS, openIncident } from "@/lib/privacy-cases";
import { incidentClosureAction, incidentEntryAction } from "@/app/actions/privacy";

export const dynamic = "force-dynamic";
export const metadata = { title: "Privacy incident" };

/** One incident: classification, severity, containment, investigation, NDB assessment, notifications, closure (two people). */
export default async function Incident({ params }: { params: Promise<{ id: string }> }) {
  const s = await requirePermission("privacy:incidents");
  const { id } = await params;
  const i = await openIncident(id, s);
  if (!i) notFound();
  const users = new Map((await db.user.findMany({ where: { id: { in: [...i.entries.map((e) => e.userId), i.reportedById, i.closureRequestedById, i.closedById].filter(Boolean) as string[] } }, select: { id: true, name: true } })).map((u) => [u.id, u.name]));
  const overdue = !i.ndbDecision && i.assessDueAt.getTime() < Date.now();
  return (
    <div className="space-y-6" data-testid="incident">
      <PageHeader title={`${i.ref} · ${i.title}`} sub={`${label(i.category)} · ${label(i.severity)} · ${label(i.status)} · discovered ${fmtDateTime(i.discoveredAt)} · reported by ${users.get(i.reportedById) ?? "staff"}`} />
      <p className="text-sm"><Link href="/admin/privacy/incidents" className="underline">← Privacy incidents</Link></p>
      {overdue && <Notice tone="error">The {`Notifiable Data Breaches`} assessment was due {fmtDateTime(i.assessDueAt)}.</Notice>}
      <section className="card text-sm">
        <p className="whitespace-pre-line">{i.detail?.description}</p>
        <p className="mt-2"><b>Affected:</b> {i.detail?.affected || "—"}</p>
        <p className="mt-2"><b>Assessment:</b> likely serious harm {label(i.ndbLikelyHarm)} · decision {i.ndbDecision ? label(i.ndbDecision) : "not made"} · assessment due {fmtDateTime(i.assessDueAt)}</p>
        <p className="mt-1"><b>Notified:</b> OAIC {i.oaicNotifiedAt ? fmtDateTime(i.oaicNotifiedAt) : "—"} · individuals {i.individualsNotifiedAt ? fmtDateTime(i.individualsNotifiedAt) : "—"}</p>
        {i.closedAt && <p className="mt-1"><b>Closed</b> {fmtDateTime(i.closedAt)} by {users.get(i.closedById ?? "") ?? "staff"} (requested by {users.get(i.closureRequestedById ?? "") ?? "staff"})</p>}
      </section>
      <section className="card">
        <h2 className="section-title">History (append-only)</h2>
        <ul className="mt-2 space-y-2 text-sm" data-testid="incident-entries">{i.entriesOpen.map((e) => <li key={e.id} className="rounded-lg bg-ivory-100 p-2"><div className="text-xs text-charcoal-500">{fmtDateTime(e.createdAt)} · {label(e.kind)} · {users.get(e.userId) ?? "staff"}</div><p className="whitespace-pre-line">{e.text}</p></li>)}</ul>
      </section>
      {i.status !== "CLOSED" && (
        <section className="card" data-testid="incident-entry">
          <h2 className="section-title">Add an entry</h2>
          <ActionForm action={incidentEntryAction} submit="Add entry" resetOnSuccess className="mt-2 grid gap-2 sm:grid-cols-2">
            <input type="hidden" name="id" value={i.id} />
            <select className="input" name="kind" aria-label="Entry type">{ENTRY_KINDS.map((k) => <option key={k} value={k}>{label(k)}</option>)}</select>
            <span />
            <textarea className="textarea sm:col-span-2" name="text" rows={3} required aria-label="What was done or found" />
            <label className="block"><span className="label">Assessment: likely to result in serious harm?</span><select className="input" name="likelyHarm" defaultValue=""><option value="">—</option><option value="YES">Yes</option><option value="NO">No</option><option value="UNDETERMINED">Not yet determined</option></select></label>
            <label className="block"><span className="label">Assessment: notification decision</span><select className="input" name="decision" defaultValue=""><option value="">—</option><option value="NOTIFY">Notify (eligible data breach)</option><option value="NOT_REQUIRED">Notification not required</option><option value="UNDETERMINED">Not yet determined</option></select></label>
            <label className="block"><span className="label">Notification: OAIC notified on</span><input className="input" type="date" name="oaicOn" /></label>
            <label className="block"><span className="label">Notification: individuals notified on</span><input className="input" type="date" name="individualsOn" /></label>
          </ActionForm>
        </section>
      )}
      {i.status !== "CLOSED" && i.status !== "CLOSURE_REQUESTED" && (
        <section className="card"><h2 className="section-title">Request closure</h2>
          <ActionForm action={incidentClosureAction} submit="Request closure" className="mt-2 space-y-2"><input type="hidden" name="id" value={i.id} /><input type="hidden" name="op" value="request" />
            <textarea className="textarea" name="summary" rows={2} required placeholder="Closing summary: cause, containment, lessons, changes made" aria-label="Closing summary" /></ActionForm></section>
      )}
      {i.status === "CLOSURE_REQUESTED" && (
        <section className="card" data-testid="approve-closure"><h2 className="section-title">Approve closure (a second person)</h2>
          <ActionForm action={incidentClosureAction} submit="Approve closure" className="mt-2"><input type="hidden" name="id" value={i.id} /><input type="hidden" name="op" value="approve" /></ActionForm></section>
      )}
    </div>
  );
}

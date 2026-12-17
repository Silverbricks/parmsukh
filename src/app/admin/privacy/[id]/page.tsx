import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { ActionForm } from "@/components/action-form";
import { PageHeader } from "@/components/ui";
import { fmtDateTime, label } from "@/lib/format";
import { CASE_STATUSES, INCIDENT_CATEGORIES, SEVERITIES, openCase } from "@/lib/privacy-cases";
import { addCaseNoteAction, escalateCase } from "@/app/actions/privacy";

export const dynamic = "force-dynamic";
export const metadata = { title: "Privacy case" };

/** One privacy case: contents (sealed, this view is audited), append-only notes, customer updates, escalation. */
export default async function PrivacyCase({ params }: { params: Promise<{ id: string }> }) {
  const s = await requirePermission("privacy:cases");
  const { id } = await params;
  const c = await openCase(id, s);
  if (!c) notFound();
  const users = new Map((await db.user.findMany({ where: { id: { in: c.notes.map((n) => n.userId).filter(Boolean) as string[] } }, select: { id: true, name: true } })).map((u) => [u.id, u.name]));
  return (
    <div className="space-y-6" data-testid="privacy-case-admin">
      <PageHeader title={`${c.ref} · ${label(c.kind)}`} sub={`${label(c.status)} · opened ${fmtDateTime(c.createdAt)}${c.dueAt ? ` · reply due ${fmtDateTime(c.dueAt)}` : ""}`} />
      <p className="text-sm"><Link href="/admin/privacy" className="underline">← Privacy Centre cases</Link></p>
      <section className="card text-sm">
        <dl className="grid gap-1 sm:grid-cols-2"><dt>Name</dt><dd>{c.body?.name}</dd><dt>Email</dt><dd>{c.body?.email}</dd><dt>Account</dt><dd>{c.userId ? "Signed-in member" : "Guest"}</dd>
          {c.storyId && <><dt>Story</dt><dd>{can(s.role, "stories:edit") || can(s.role, "stories:source") ? <Link className="underline" href={`/admin/stories/${c.storyId}`}>open story</Link> : c.storyId}</dd></>}</dl>
        <p className="mt-3 whitespace-pre-line" data-testid="case-details">{c.body?.details}</p>
        {c.attachmentList.length > 0 && <ul className="mt-2">{c.attachmentList.map((a, i) => <li key={i}><a className="underline" href={`/api/admin/stories/file?kind=case&id=${c.id}&n=${i}`} target="_blank" rel="noreferrer">Attachment {i + 1}</a></li>)}</ul>}
        <p className="mt-3 text-xs text-charcoal-500">Verify the person&apos;s identity before giving access to, correcting, exporting or deleting anyone&apos;s information. Keep records the law requires (for example invoices) and say what was kept and why.</p>
      </section>
      <section className="card">
        <h2 className="section-title">Notes (never edited or deleted)</h2>
        <ul className="mt-2 space-y-2 text-sm" data-testid="case-notes-admin">{c.notesOpen.map((n) => <li key={n.id} className="rounded-lg bg-ivory-100 p-2"><div className="text-xs text-charcoal-500">{fmtDateTime(n.createdAt)} · {users.get(n.userId ?? "") ?? "staff"} · {n.visibleToCustomer ? "sent to customer" : "internal"}{n.status ? ` · status → ${label(n.status)}` : ""}</div><p className="whitespace-pre-line">{n.text}</p></li>)}</ul>
        {c.status !== "CLOSED" && (
          <ActionForm action={addCaseNoteAction} submit="Add note" resetOnSuccess className="mt-3 space-y-2">
            <input type="hidden" name="id" value={c.id} />
            <textarea className="textarea" name="text" rows={3} maxLength={5000} aria-label="Note" />
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" name="visible" /> Send to the customer (they get an email with a link, never the text)</label>
              <label className="flex items-center gap-2">Status <select className="input w-auto" name="status" defaultValue={c.status}>{CASE_STATUSES.map((x) => <option key={x} value={x}>{label(x)}</option>)}</select></label>
            </div>
          </ActionForm>
        )}
      </section>
      {can(s.role, "privacy:incidents") && (
        <section className="card" data-testid="escalate">
          <h2 className="section-title">Escalate to a privacy incident</h2>
          <ActionForm action={escalateCase} submit="Open incident" className="mt-2 grid gap-2 sm:grid-cols-2">
            <input type="hidden" name="id" value={c.id} />
            <input className="input" name="title" placeholder="Short title" maxLength={160} aria-label="Title" />
            <input className="input" type="date" name="discoveredAt" aria-label="Discovered on" required />
            <select className="input" name="category" aria-label="Category">{INCIDENT_CATEGORIES.map((x) => <option key={x} value={x}>{label(x)}</option>)}</select>
            <select className="input" name="severity" aria-label="Severity">{SEVERITIES.map((x) => <option key={x} value={x}>{label(x)}</option>)}</select>
            <textarea className="textarea sm:col-span-2" name="description" rows={2} placeholder="What happened" aria-label="Description" />
            <input className="input sm:col-span-2" name="affected" placeholder="Who or what is affected (numbers, kinds of information)" aria-label="Affected" />
          </ActionForm>
        </section>
      )}
    </div>
  );
}

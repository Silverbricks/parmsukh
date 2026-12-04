import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { ActionForm } from "@/components/action-form";
import { Badge, Notice, PageHeader } from "@/components/ui";
import { LibraryForm } from "@/components/library-form";
import { LibraryEntryView } from "@/components/library-entry";
import { entryTransition } from "@/app/actions/library";
import { ENTRY_ACTIONS, ENTRY_NOTE_REQUIRED, ENTRY_STATUS_BADGE as STATUS_BADGE, ENTRY_STATUS_LABELS, entryProblems, type EntryAction } from "@/lib/library";
import { fmtDate, fmtDateTime } from "@/lib/format";


export default async function EntryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requirePermission("admin:access");
  if (!can(s.role, "content:edit") && !can(s.role, "content:review")) notFound();
  const e = await db.libraryEntry.findUnique({ where: { id } });
  if (!e) notFound();
  const people = await db.user.findMany({ where: { id: { in: [e.authorId, e.reviewerId].filter((x): x is string => !!x) } }, select: { id: true, name: true } });
  const nameOf = (uid: string | null) => people.find((u) => u.id === uid)?.name ?? "—";
  const problems = entryProblems(e);
  const allowed = (Object.keys(ENTRY_ACTIONS) as EntryAction[]).filter((a) => ENTRY_ACTIONS[a].from.includes(e.status) && can(s.role, ENTRY_ACTIONS[a].perm) && !(a === "APPROVE" && e.authorId === s.uid));
  const editable = e.status === "DRAFT" && can(s.role, "content:edit");
  return (
    <div className="space-y-6">
      <PageHeader title={e.title} sub={`Version ${e.version} · author ${nameOf(e.authorId)}${e.reviewerId ? ` · reviewer ${nameOf(e.reviewerId)}` : ""}`} />
      <div className="card space-y-3" data-testid="entry-workflow">
        <div className="flex flex-wrap items-center gap-3"><h2 className="section-title">Review</h2><Badge s={STATUS_BADGE[e.status] ?? "PENDING"} text={ENTRY_STATUS_LABELS[e.status] ?? e.status} />
          {e.publishedAt && <span className="text-xs text-charcoal-500">Published {fmtDateTime(e.publishedAt)} · review due {fmtDate(e.reviewDue)}</span>}</div>
        {e.reviewNote && <p className="text-sm text-charcoal-700">Reviewer note: {e.reviewNote}</p>}
        {problems.length > 0 && <Notice tone="warn"><b>Must be fixed before it can be submitted or approved:</b><ul className="mt-1 list-disc pl-5">{problems.map((x) => <li key={x}>{x}</li>)}</ul></Notice>}
        {e.status === "IN_REVIEW" && e.authorId === s.uid && <p className="text-sm text-charcoal-500">You wrote this entry, so another reviewer must approve it.</p>}
        <div className="flex flex-wrap gap-4">
          {allowed.map((a) => (
            <ActionForm key={a} action={entryTransition} submit={ENTRY_ACTIONS[a].label} submitClass={ENTRY_NOTE_REQUIRED.includes(a) ? "btn-outline text-red-700" : "btn-primary"} className="space-y-2 rounded-lg border border-ivory-200 p-3">
              <input type="hidden" name="id" value={e.id} /><input type="hidden" name="action" value={a} />
              {(ENTRY_NOTE_REQUIRED.includes(a) || a === "APPROVE" || a === "RESUME") && <textarea className="textarea text-sm" name="note" rows={2} required={ENTRY_NOTE_REQUIRED.includes(a)} placeholder={ENTRY_NOTE_REQUIRED.includes(a) ? "Reason (required)" : "Review note (optional)"} />}
            </ActionForm>
          ))}
        </div>
      </div>
      {editable ? <div className="card"><LibraryForm e={e} /></div> : <div className="card"><LibraryEntryView e={e} /></div>}
    </div>
  );
}

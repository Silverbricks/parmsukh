import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { ActionForm } from "@/components/action-form";
import { Badge, Notice, PageHeader } from "@/components/ui";
import { ConditionForm } from "@/components/condition-form";
import { ConditionView } from "@/components/condition-view";
import { conditionTransition } from "@/app/actions/conditions";
import { ENTRY_ACTIONS, ENTRY_NOTE_REQUIRED, ENTRY_STATUS_BADGE, ENTRY_STATUS_LABELS, type EntryAction } from "@/lib/library";
import { conditionProblems } from "@/lib/conditions";
import { fmtDate, fmtDateTime } from "@/lib/format";

export default async function ConditionAdmin({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requirePermission("admin:access");
  if (!can(s.role, "content:edit") && !can(s.role, "content:review")) notFound();
  const c = await db.healthCondition.findUnique({ where: { id } });
  if (!c) notFound();
  const people = await db.user.findMany({ where: { id: { in: [c.authorId, c.reviewerId].filter((x): x is string => !!x) } }, select: { id: true, name: true } });
  const nameOf = (uid: string | null) => people.find((u) => u.id === uid)?.name ?? "—";
  const problems = conditionProblems(c);
  const allowed = (Object.keys(ENTRY_ACTIONS) as EntryAction[]).filter((a) => ENTRY_ACTIONS[a].from.includes(c.status) && can(s.role, ENTRY_ACTIONS[a].perm) && !(a === "APPROVE" && c.authorId === s.uid));
  const editable = c.status === "DRAFT" && can(s.role, "content:edit");
  return (
    <div className="space-y-6">
      <PageHeader title={c.name} sub={`Version ${c.version} · author ${nameOf(c.authorId)}${c.reviewerId ? ` · reviewer ${nameOf(c.reviewerId)}` : ""}`}
        actions={c.status === "PUBLISHED" ? <Link href={`/conditions/${c.slug}`} className="btn-outline" target="_blank">View public page</Link> : undefined} />
      <div className="card space-y-3" data-testid="condition-workflow">
        <div className="flex flex-wrap items-center gap-3"><h2 className="section-title">Review</h2><Badge s={ENTRY_STATUS_BADGE[c.status] ?? "PENDING"} text={ENTRY_STATUS_LABELS[c.status] ?? c.status} />
          {c.publishedAt && <span className="text-xs text-charcoal-500">Published {fmtDateTime(c.publishedAt)} · review due {fmtDate(c.reviewDue)}</span>}</div>
        {c.reviewNote && <p className="text-sm text-charcoal-700">Reviewer note: {c.reviewNote}</p>}
        {problems.length > 0 && <Notice tone="warn"><b>Must be fixed before it can be submitted or approved:</b><ul className="mt-1 list-disc pl-5">{problems.map((x) => <li key={x}>{x}</li>)}</ul></Notice>}
        {c.status === "IN_REVIEW" && c.authorId === s.uid && <p className="text-sm text-charcoal-500">You wrote this page, so another reviewer must approve it.</p>}
        <div className="flex flex-wrap gap-4">
          {allowed.map((a) => (
            <ActionForm key={a} action={conditionTransition} submit={ENTRY_ACTIONS[a].label} submitClass={ENTRY_NOTE_REQUIRED.includes(a) ? "btn-outline text-red-700" : "btn-primary"} className="space-y-2 rounded-lg border border-ivory-200 p-3">
              <input type="hidden" name="id" value={c.id} /><input type="hidden" name="action" value={a} />
              {(ENTRY_NOTE_REQUIRED.includes(a) || a === "APPROVE" || a === "RESUME") && <textarea className="textarea text-sm" name="note" rows={2} required={ENTRY_NOTE_REQUIRED.includes(a)} placeholder={ENTRY_NOTE_REQUIRED.includes(a) ? "Reason (required)" : "Review note (optional)"} />}
            </ActionForm>
          ))}
        </div>
      </div>
      {editable ? <div className="card"><ConditionForm c={c} /></div> : <div className="card"><ConditionView c={c} /></div>}
    </div>
  );
}

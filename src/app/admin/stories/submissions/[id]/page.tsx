import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { ActionForm } from "@/components/action-form";
import { PageHeader } from "@/components/ui";
import { fmtDateTime, label } from "@/lib/format";
import { fullSourceFor } from "@/lib/stories";
import { createStory, declineSubmission } from "@/app/actions/admin-stories";

export const dynamic = "force-dynamic";
export const metadata = { title: "Story submission" };

/** The restricted source record (stories:source only; every opening is audited). Never shown to writers or marketing. */
export default async function Submission({ params }: { params: Promise<{ id: string }> }) {
  const s = await requirePermission("stories:source");
  const { id } = await params;
  const sub = await fullSourceFor(id, s);
  if (!sub) notFound();
  const consent = await db.storyConsent.findFirst({ where: { submissionId: sub.id }, orderBy: { createdAt: "desc" } });
  const files = JSON.parse(sub.attachments) as { mime: string }[];
  const o = sub.source ?? {};
  return (
    <div className="space-y-6" data-testid="submission">
      <PageHeader title={`Submission ${sub.ref}`} sub={`${label(sub.status)} · received ${fmtDateTime(sub.createdAt)} · restricted record (your view is logged)`} />
      <p className="text-sm"><Link href="/admin/stories?tab=submissions" className="underline">← Submissions</Link></p>
      <section className="card text-sm">
        <h2 className="section-title">Who (never published)</h2>
        <dl className="mt-2 grid grid-cols-2 gap-1"><dt>Name</dt><dd>{o.name}</dd><dt>Email</dt><dd>{o.email}</dd><dt>Mobile</dt><dd>{o.mobile || "—"}</dd><dt>Town</dt><dd>{o.place || "—"}</dd><dt>Wants to be named</dt><dd>{label(o.attribution ?? "")}</dd></dl>
      </section>
      <section className="card text-sm">
        <h2 className="section-title">Their account</h2>
        <dl className="mt-2 space-y-2"><dt className="font-semibold">Concern</dt><dd className="whitespace-pre-line">{o.concern}</dd><dt className="font-semibold">Symptoms and history</dt><dd className="whitespace-pre-line">{o.symptoms}</dd>
          <dt className="font-semibold">Treatment</dt><dd className="whitespace-pre-line">{o.treatment}</dd><dt className="font-semibold">Outcome</dt><dd className="whitespace-pre-line">{o.outcome}</dd></dl>
        {files.length > 0 && <ul className="mt-3">{files.map((f, i) => <li key={i}><a className="underline" href={`/api/admin/stories/file?kind=submission&id=${sub.id}&n=${i}`} target="_blank" rel="noreferrer">Attachment {i + 1} ({f.mime})</a></li>)}</ul>}
      </section>
      {consent && <p className="text-sm">Consent: <Link className="underline" href={`/admin/stories/consents?id=${consent.id}`}>{consent.ref}</Link> · {label(consent.status)} · identity {consent.identityVerified ? "verified" : "NOT verified"}</p>}
      <div className="flex flex-wrap gap-4">
        {can(s.role, "stories:edit") && sub.status !== "CONVERTED" && sub.status !== "DECLINED" && consent?.status === "ACTIVE" && (
          <ActionForm action={createStory} submit="Create story draft from this submission" className="flex flex-wrap items-end gap-2">
            <input type="hidden" name="sourceRef" value={sub.ref} />
            <input type="hidden" name="category" value={sub.category} />
            <label className="block"><span className="label">Working title (no names)</span><input className="input" name="title" required maxLength={160} /></label>
          </ActionForm>
        )}
        {sub.status === "NEW" && <ActionForm action={declineSubmission} submit="Decline" submitClass="btn-outline" className="flex items-end"><input type="hidden" name="id" value={sub.id} /></ActionForm>}
      </div>
    </div>
  );
}

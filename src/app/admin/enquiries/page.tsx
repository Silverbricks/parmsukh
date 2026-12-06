import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { deleteEnquiry, updateEnquiry } from "@/app/actions/enquiry";
import { ENQUIRY_STATUSES, ENQUIRY_TOPICS, type EnquiryTopic } from "@/lib/enquiries";
import { fmtDateTime } from "@/lib/format";

export const metadata = { title: "Enquiries" };
const TONE: Record<string, string> = { NEW: "PENDING", IN_PROGRESS: "PROCESSING", CLOSED: "CONFIRMED" };

export default async function Enquiries({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requirePermission("appointments:manage");
  const sp = await searchParams;
  const status = sp.status && sp.status in ENQUIRY_STATUSES ? sp.status : undefined;
  const rows = await db.enquiry.findMany({ where: status ? { status } : { status: { in: ["NEW", "IN_PROGRESS"] } }, orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <div className="space-y-6">
      <PageHeader title="Ask Parmsukh – enquiries" sub="Reply by email or phone. Do not give medical advice in replies; offer an appointment instead. Delete closed enquiries you no longer need." />
      <form className="card flex flex-wrap gap-2">
        <select className="input w-48" name="status" defaultValue={sp.status ?? ""}><option value="">Open (new and in progress)</option>{Object.entries(ENQUIRY_STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <button className="btn-primary">Show</button>
      </form>
      {rows.length === 0 ? <Empty>No enquiries.</Empty> : (
        <div className="space-y-3" data-testid="enquiry-list">
          {rows.map((e) => (
            <div key={e.id} className="card space-y-2" data-testid={`enquiry-${e.ref}`}>
              <div className="flex flex-wrap items-center gap-3">
                <b>{e.ref}</b><Badge s={TONE[e.status] ?? "PENDING"} text={ENQUIRY_STATUSES[e.status as keyof typeof ENQUIRY_STATUSES] ?? e.status} />
                <span className="text-sm">{ENQUIRY_TOPICS[e.topic as EnquiryTopic] ?? e.topic}</span>
                <span className="text-xs text-charcoal-500">{fmtDateTime(e.createdAt)}{e.patientId ? " · registered patient" : " · guest"}</span>
              </div>
              <div className="text-sm"><b>{e.name}</b> · <a className="underline" href={`mailto:${e.email}?subject=${encodeURIComponent(`Your enquiry ${e.ref}`)}`}>{e.email}</a>{e.mobile && <> · {e.mobile}</>}</div>
              <p className="whitespace-pre-wrap rounded-lg bg-ivory-100 p-3 text-sm">{e.message}</p>
              <ActionForm action={updateEnquiry} submit="Save" className="grid gap-2 md:grid-cols-[180px_1fr_auto] md:items-end">
                <input type="hidden" name="id" value={e.id} />
                <select className="input" name="status" defaultValue={e.status} aria-label="Status">{Object.entries(ENQUIRY_STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                <input className="input" name="staffNote" defaultValue={e.staffNote} placeholder="Internal note (not sent to the person)" aria-label="Internal note" />
              </ActionForm>
              {e.status === "CLOSED" && <ActionForm action={deleteEnquiry} submit="Delete" submitClass="btn-ghost btn-sm text-red-700"><input type="hidden" name="id" value={e.id} /></ActionForm>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

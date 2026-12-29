import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { deleteEnquiry, updateEnquiry } from "@/app/actions/enquiry";
import { ALL_ENQUIRY_TOPICS, ENQUIRY_STATUSES, ENQUIRY_SOURCES, topicLabelNs } from "@/lib/enquiries";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export async function generateMetadata() {
  return { title: (await getT())("admin.nav.enquiries") };
}
const TONE: Record<string, string> = { NEW: "PENDING", IN_PROGRESS: "PROCESSING", CLOSED: "CONFIRMED" };

export default async function Enquiries({ searchParams }: { searchParams: Promise<{ status?: string; source?: string }> }) {
  const s = await requirePermission("appointments:manage");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const sp = await searchParams;
  const status = sp.status && sp.status in ENQUIRY_STATUSES ? sp.status : undefined;
  const source = (ENQUIRY_SOURCES as readonly string[]).includes(sp.source ?? "") ? sp.source : undefined;
  const rows = await db.enquiry.findMany({ where: { ...(status ? { status } : { status: { in: ["NEW", "IN_PROGRESS"] } }), ...(source ? { source } : {}) }, orderBy: { createdAt: "desc" }, take: 200 });
  await audit(s, "ENQUIRY_LIST_VIEW", "Enquiry", undefined, { status: status ?? "open", source: source ?? "all", shown: rows.length });
  const exportHref = `/api/admin/enquiries/export?${new URLSearchParams({ ...(status ? { status } : {}), ...(source ? { source } : {}) })}`;
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.enquiries.title")} sub={t("admin.enquiries.sub")} />
      <form className="card flex flex-wrap gap-2">
        <select className="input w-48" name="status" defaultValue={sp.status ?? ""}><option value="">{t("admin.enquiries.open")}</option>{Object.entries(ENQUIRY_STATUSES).map(([k, v]) => <option key={k} value={k}>{t.label("labels.enquiryStatus", k, v)}</option>)}</select>
        <select className="input w-48" name="source" defaultValue={sp.source ?? ""}><option value="">{t("adminKnowledge.enquiries.source")}: —</option><option value="ask">{t("adminKnowledge.enquiries.ask")}</option><option value="knowledge">{t("adminKnowledge.enquiries.knowledge")}</option><option value="lifestyle">{t("adminKnowledge.enquiries.lifestyle")}</option><option value="contact">{t("adminKnowledge.enquiries.contact")}</option></select>
        <button className="btn-primary">{t("admin.enquiries.show")}</button>
        <a href={exportHref} className="btn-outline ml-auto" data-testid="enquiry-export">{t("adminKnowledge.enquiries.export")}</a>
      </form>
      {rows.length === 0 ? <Empty>{t("admin.enquiries.none")}</Empty> : (
        <div className="space-y-3" data-testid="enquiry-list">
          {rows.map((e) => (
            <div key={e.id} className="card space-y-2" data-testid={`enquiry-${e.ref}`}>
              <div className="flex flex-wrap items-center gap-3">
                <b>{e.ref}</b><Badge s={TONE[e.status] ?? "PENDING"} text={t.label("labels.enquiryStatus", e.status, ENQUIRY_STATUSES[e.status as keyof typeof ENQUIRY_STATUSES] ?? e.status)} />
                <span className="text-sm">{t.label(topicLabelNs(e.source), e.topic, ALL_ENQUIRY_TOPICS[e.topic as keyof typeof ALL_ENQUIRY_TOPICS] ?? e.topic)}</span>
                {e.source !== "ask" && <span className="badge bg-forest-50 text-forest-800">{t(`adminKnowledge.enquiries.${e.source === "lifestyle" || e.source === "contact" ? e.source : "knowledge"}`)}</span>}
                <span className="text-xs text-charcoal-500">{fmtDateTime(e.createdAt, intl)} · {e.patientId ? t("admin.enquiries.registered") : t("admin.enquiries.guest")}</span>
              </div>
              <div className="text-sm"><b>{e.name}</b> · <a className="underline" href={`mailto:${e.email}?subject=${encodeURIComponent(`Your enquiry ${e.ref}`)}`}>{e.email}</a>{e.mobile && <> · {e.mobile}</>}</div>
              {e.subject && <div className="text-sm font-medium" data-testid="enquiry-subject">{e.subject}</div>}
              {e.source !== "ask" && (
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-charcoal-600">
                  <span>{t("adminKnowledge.enquiries.country")}: {e.country}</span><span>{t("adminKnowledge.enquiries.language")}: {LOCALES[e.language as keyof typeof LOCALES]?.native ?? e.language}</span>
                  {e.medicineName && <span>{t("adminKnowledge.enquiries.medicine")}: {e.medicineName}</span>}
                  {e.labelFile && <a href={`/api/admin/enquiries/${e.id}/label`} target="_blank" rel="noopener" className="font-medium text-forest-700 underline">{t("adminKnowledge.enquiries.label")}: {t("adminKnowledge.enquiries.download")}</a>}
                </div>
              )}
              <p className="whitespace-pre-wrap rounded-lg bg-ivory-100 p-3 text-sm">{e.message}</p>
              <ActionForm action={updateEnquiry} submit={t("admin.enquiries.save")} className="grid gap-2 md:grid-cols-[180px_1fr_auto] md:items-end">
                <input type="hidden" name="id" value={e.id} />
                <select className="input" name="status" defaultValue={e.status} aria-label={t("admin.enquiries.status")}>{Object.entries(ENQUIRY_STATUSES).map(([k, v]) => <option key={k} value={k}>{t.label("labels.enquiryStatus", k, v)}</option>)}</select>
                <input className="input" name="staffNote" defaultValue={e.staffNote} placeholder={t("admin.enquiries.notePlaceholder")} aria-label={t("admin.enquiries.note")} />
                <label className="flex items-center gap-2 text-xs md:col-span-3"><input type="checkbox" name="notifyUser" /> {t("admin.enquiries.notifyUser")}</label>
              </ActionForm>
              {e.status === "CLOSED" && <ActionForm action={deleteEnquiry} submit={t("admin.enquiries.delete")} submitClass="btn-ghost btn-sm text-red-700"><input type="hidden" name="id" value={e.id} /></ActionForm>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

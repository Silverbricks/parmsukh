import type { T } from "@/i18n/format";
import { MESSAGE_KINDS, PRIVATE_STATUSES } from "@/lib/private-enquiries";
import { Badge } from "@/components/ui";
import { fmtDateTime } from "@/lib/format";
import type { OpenedEnquiry } from "@/lib/private-data";

const TONE: Record<string, string> = { SUBMITTED: "PENDING", UNDER_REVIEW: "PROCESSING", AWAITING_INFO: "PENDING", REFERRED: "PROCESSING", APPOINTMENT_OFFERED: "PROCESSING", RESPONDED: "CONFIRMED", CLOSED: "CONFIRMED" };

export function PrivateStatusBadge({ t, status }: { t: T; status: string }) {
  return <Badge s={TONE[status] ?? "PENDING"} text={t.label("mens.status", status, PRIVATE_STATUSES[status as keyof typeof PRIVATE_STATUSES] ?? status)} />;
}

/** The enquiry's own text and its message thread. Shared by the member, coordinator and practitioner views. */
export function PrivateThread({ t, e, intl, concernTitle }: { t: T; e: OpenedEnquiry; intl: string; concernTitle: string | null }) {
  if (e.erasedAt) return <p className="rounded-lg bg-ivory-100 p-3 text-sm italic" data-testid="private-erased">{t("mens.thread.erased", { date: fmtDateTime(e.erasedAt, intl) })}</p>;
  return (
    <div className="space-y-3" data-testid="private-thread">
      {e.unreadable && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{t("mens.thread.unreadable")}</p>}
      <div className="rounded-lg bg-ivory-100 p-3 text-sm">
        <p className="text-xs text-charcoal-600">{t("mens.thread.concern")}: <b>{concernTitle ?? t("mens.form.other")}</b> · {fmtDateTime(e.createdAt, intl)}</p>
        <p className="mt-2 whitespace-pre-wrap" data-testid="private-details">{e.details}</p>
      </div>
      {e.messages.map((m) => (
        <div key={m.id} className={`rounded-lg p-3 text-sm ${m.author === "MEMBER" ? "ml-8 bg-forest-50" : "mr-8 border border-stone-200 bg-white"}`} data-testid="private-message">
          <p className="text-xs text-charcoal-600"><b>{t(`mens.author.${m.author}`)}</b> · {t.label("mens.kind", m.kind, MESSAGE_KINDS[m.kind as keyof typeof MESSAGE_KINDS] ?? m.kind)} · {fmtDateTime(m.createdAt, intl)}</p>
          <p className="mt-1 whitespace-pre-wrap">{m.body}</p>
        </div>
      ))}
    </div>
  );
}

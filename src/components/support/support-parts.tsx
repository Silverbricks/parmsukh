import type { OpenedMessage } from "@/lib/support";
import type { T } from "@/i18n/format";
import { fmtDateTime } from "@/lib/format";
import { MAX_FILES } from "@/lib/support-rules";

const TONE: Record<string, string> = {
  OPEN: "bg-gold-100 text-gold-700", PENDING: "bg-blue-100 text-blue-800", IN_PROGRESS: "bg-indigo-100 text-indigo-800",
  RESOLVED: "bg-forest-100 text-forest-800", CLOSED: "bg-stone-200 text-stone-700",
};
export const SupportStatusBadge = ({ t, status }: { t: T; status: string }) => <span className={`badge ${TONE[status] ?? ""}`} data-testid="support-status">{t(`support.status.${status}`)}</span>;

/** AD-M7: shown before the first message on every support screen. */
export function SupportNotice({ t }: { t: T }) {
  return (
    <div role="note" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950" data-testid="support-notice">
      <p className="font-semibold">{t("support.notice.title")}</p>
      <p className="mt-1">{t("support.notice.body")}</p>
      <p className="mt-1">{t("support.notice.emergency")}</p>
    </div>
  );
}

export function AttachmentInput({ t }: { t: T }) {
  return (
    <label className="block text-sm">
      <span className="label">{t("support.f.files")}</span>
      <input className="input mt-1 w-full" type="file" name="files" multiple accept="image/jpeg,image/png,image/webp,application/pdf" data-testid="support-files" />
      <span className="text-xs text-charcoal-600">{t("support.f.filesHint", { n: MAX_FILES })}</span>
    </label>
  );
}

/** The thread. Staff see internal notes marked as such; members are never sent them (filtered on the server). */
export function SupportThread({ t, messages, staffView, names }: { t: T; messages: OpenedMessage[]; staffView: boolean; names?: Map<string, string> }) {
  return (
    <ol className="space-y-3" data-testid="support-thread">
      {messages.map((m) => (
        <li key={m.id} data-testid={m.internal ? "support-note" : "support-message"} data-author={m.author}
          className={`rounded-lg border p-3 text-sm ${m.internal ? "border-amber-300 bg-amber-50" : m.author === "STAFF" ? "border-forest-200 bg-forest-50" : "border-stone-200 bg-white"}`}>
          <div className="mb-1 flex flex-wrap gap-2 text-xs text-charcoal-600">
            <span className="font-medium">{m.author === "MEMBER" ? (staffView ? t("support.member") : t("support.you")) : staffView ? names?.get(m.authorUserId ?? "") ?? t("support.team") : t("support.team")}</span>
            <span>{fmtDateTime(m.createdAt)}</span>
            {m.internal && <span className="badge bg-amber-200 text-amber-900">{t("support.internal")}</span>}
          </div>
          <p className="whitespace-pre-line break-words">{m.body}</p>
          {m.attachments.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-2">
              {m.attachments.map((a) => <li key={a.id}><a className="text-forest-700 underline" href={`/api/support/attachments/${a.id}`} data-testid="support-attachment">{a.name}</a> <span className="text-xs text-charcoal-600">({Math.ceil(a.size / 1024)} KB)</span></li>)}
            </ul>
          )}
        </li>
      ))}
    </ol>
  );
}

"use client";
import { useActionState } from "react";
import { practitionerLinkAction } from "@/app/actions/admin-practitioners";
import { FormMessage, Submit } from "@/components/submit";
import { useT } from "@/i18n/client";

/** Invite / resend / revoke / reset, with the "copy link" result shown once (never stored readable). */
export function LinkForm({ doctorId, op, label, days, showCopy, danger }: { doctorId: string; op: "invite" | "revoke" | "reset"; label: string; days?: { value: number; label: string }[]; showCopy?: boolean; danger?: boolean }) {
  const t = useT();
  const [state, action] = useActionState(practitionerLinkAction, null);
  return (
    <form action={action} className="space-y-2 rounded-lg border border-ivory-200 p-3" data-testid={`link-${op}`}>
      <input type="hidden" name="doctorId" value={doctorId} />
      <input type="hidden" name="op" value={op} />
      {days && (
        <label className="block text-sm"><span className="label">{t("practMgmt.account.expiry")}</span>
          <select name="inviteDays" className="input" defaultValue="7">{days.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}</select></label>
      )}
      {showCopy && <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="showLink" /> {t("practMgmt.account.showLink")}</label>}
      <FormMessage state={state} />
      {state && "link" in state && state.link && (
        <div className="space-y-1">
          <input className="input font-mono text-xs" readOnly value={state.link} onFocus={(e) => e.currentTarget.select()} data-testid="invite-link" aria-label={t("practMgmt.account.copyLink")} />
          <button type="button" className="btn-ghost btn-sm" onClick={() => navigator.clipboard?.writeText(state.link!)}>{t("practMgmt.account.copyLink")}</button>
          <p className="text-xs text-charcoal-500">{t("practMgmt.account.linkOnce")}</p>
        </div>
      )}
      <Submit className={danger ? "btn-outline text-red-700" : "btn-primary"} pendingText={t("common.saving")}>{label}</Submit>
    </form>
  );
}

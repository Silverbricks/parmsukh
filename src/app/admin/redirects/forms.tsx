"use client";
import { ActionForm } from "@/components/action-form";
import { saveRedirect, toggleRedirect } from "@/app/actions/urls";
import { useT } from "@/i18n/client";

type R = { id: string; fromPath: string; toPath: string; note: string; active: boolean };

/** Add a redirect, or edit one (Super Admin). */
export function RedirectForm({ r }: { r?: R }) {
  const t = useT();
  return (
    <ActionForm action={saveRedirect} submit={r ? t("common.save") : t("adminUrls.add")} resetOnSuccess={!r} className="grid gap-3 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
      {r && <input type="hidden" name="id" value={r.id} />}
      <label className="block"><span className="label">{t("adminUrls.from")}</span><input className="input" name="fromPath" defaultValue={r?.fromPath} required maxLength={200} placeholder="/old-address" /></label>
      <label className="block"><span className="label">{t("adminUrls.to")}</span><input className="input" name="toPath" defaultValue={r?.toPath} required maxLength={200} placeholder="/new-address" /></label>
      <label className="block"><span className="label">{t("adminUrls.note")}</span><input className="input" name="note" defaultValue={r?.note} maxLength={300} /></label>
    </ActionForm>
  );
}

export function ToggleRedirect({ r }: { r: R }) {
  const t = useT();
  return (
    <ActionForm action={toggleRedirect} submit={r.active ? t("adminUrls.switchOff") : t("adminUrls.switchOn")} submitClass="btn-outline btn-sm" className="inline">
      <input type="hidden" name="id" value={r.id} />
    </ActionForm>
  );
}

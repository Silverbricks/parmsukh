import { ActionForm } from "@/components/action-form";
import { Area, Field, Select } from "@/components/ui";
import { saveAnnouncement } from "@/app/actions/announcements";
import { DEVICES, FREQUENCIES, GROUP_ROLES, LEVELS, parseTexts, type ShownStatus } from "@/lib/announcement-rules";
import { LOCALES, LOCALE_CODES } from "@/i18n/config";
import type { T } from "@/i18n/format";

export const toLocalInput = (d: Date | null) => (d ? new Date(d.getTime() + 330 * 60000).toISOString().slice(0, 16) : "");

export const STATUS_TONE: Record<ShownStatus, string> = {
  DRAFT: "bg-ivory-200 text-charcoal-700", IN_REVIEW: "bg-gold-100 text-gold-700", SCHEDULED: "bg-blue-100 text-blue-800",
  LIVE: "bg-forest-100 text-forest-800", EXPIRED: "bg-stone-200 text-stone-700", WITHDRAWN: "bg-red-100 text-red-800",
};

export type AnnouncementRow = {
  id: string; textsJson: string; health: boolean; device: string; frequency: string; href: string; linkLabel: string; startsAt: Date | null; endsAt: Date | null; inApp: boolean;
  audience: { level: string; language: string | null; country: string | null; premium: boolean; role: string | null } | null;
};

/** The announcement form: wording per language, audience, dates, device, how often, link, in-app notification. */
export function AnnouncementForm({ t, a }: { t: T; a?: AnnouncementRow }) {
  const texts = a ? parseTexts(a.textsJson) : {};
  const aud = a?.audience;
  const opts = (prefix: string, list: readonly string[]) => list.map((k) => [k, t(`announcements.${prefix}.${k}`)] as [string, string]);
  return (
    <ActionForm action={saveAnnouncement} submit={a ? t("announcements.save") : t("announcements.create")} className="space-y-4">
      {a && <input type="hidden" name="id" value={a.id} />}
      {LOCALE_CODES.map((l) => (
        <fieldset key={l} className="rounded-lg border border-stone-200 p-3" data-testid={`texts-${l}`}>
          <legend className="px-1 text-sm font-medium">{LOCALES[l].native}{l === "en" ? ` · ${t("announcements.f.required")}` : ` · ${t("announcements.f.optional")}`}</legend>
          <div className="grid gap-3">
            <Field label={t("announcements.f.heading")} name={`heading_${l}`} maxLength={120} required={l === "en"} defaultValue={texts[l]?.heading} />
            <Area label={t("announcements.f.body")} name={`body_${l}`} rows={2} defaultValue={texts[l]?.body} />
          </div>
        </fieldset>
      ))}
      <div className="grid gap-3 md:grid-cols-3">
        <Select label={t("announcements.f.level")} name="level" options={opts("level", LEVELS)} defaultValue={aud?.level ?? "EVERYONE"} />
        <Select label={t("announcements.f.device")} name="device" options={opts("device", DEVICES)} defaultValue={a?.device ?? "BOTH"} />
        <Select label={t("announcements.f.frequency")} name="frequency" options={opts("frequency", FREQUENCIES)} defaultValue={a?.frequency ?? "ALWAYS"} />
      </div>
      <fieldset className="rounded-lg border border-stone-200 p-3" data-testid="group-rules">
        <legend className="px-1 text-sm font-medium">{t("announcements.f.group")}</legend>
        <p className="mb-2 text-xs text-charcoal-600">{t("announcements.f.groupHelp")}</p>
        <div className="grid gap-3 md:grid-cols-4">
          <Select label={t("announcements.f.language")} name="language" options={[["", t("announcements.f.any")], ...LOCALE_CODES.map((l) => [l, LOCALES[l].native] as [string, string])]} defaultValue={aud?.language ?? ""} />
          <Field label={t("announcements.f.country")} name="country" maxLength={2} placeholder="IN" defaultValue={aud?.country ?? ""} hint={t("announcements.f.countryHint")} />
          <Select label={t("announcements.f.role")} name="role" options={[["", t("announcements.role.PATIENT")], ...GROUP_ROLES.filter((r) => r !== "PATIENT").map((r) => [r, t(`announcements.role.${r}`)] as [string, string])]} defaultValue={aud?.role ?? ""} />
          <label className="flex items-center gap-2 pt-6 text-sm"><input type="checkbox" name="premium" defaultChecked={aud?.premium ?? false} /> {t("announcements.f.premium")}</label>
        </div>
      </fieldset>
      <div className="grid gap-3 md:grid-cols-3">
        <Field label={t("announcements.f.startsAt")} name="startsAt" type="datetime-local" defaultValue={toLocalInput(a?.startsAt ?? null)} />
        <Field label={t("announcements.f.endsAt")} name="endsAt" type="datetime-local" defaultValue={toLocalInput(a?.endsAt ?? null)} />
        <span />
        <Field label={t("announcements.f.href")} name="href" placeholder="/health-library" defaultValue={a?.href} hint={t("announcements.f.hrefHint")} className="md:col-span-2" />
        <Field label={t("announcements.f.linkLabel")} name="linkLabel" maxLength={40} defaultValue={a?.linkLabel} />
      </div>
      <div className="space-y-1 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="inApp" defaultChecked={a?.inApp ?? false} /> {t("announcements.f.inApp")}</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="health" defaultChecked={a?.health ?? false} /> {t("announcements.f.health")}</label>
      </div>
    </ActionForm>
  );
}

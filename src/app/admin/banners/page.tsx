import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Area, Field, Notice, PageHeader, Select } from "@/components/ui";
import { deleteBanner, saveBanner } from "@/app/actions/banners";
import { BANNER_PLACEMENTS, bannerLive, isPlacement } from "@/lib/banners";
import { LOCALES, LOCALE_CODES } from "@/i18n/config";
import { getT } from "@/i18n/server";
import type { T } from "@/i18n/format";

export const dynamic = "force-dynamic";
const toLocalInput = (d: Date | null) => (d ? new Date(d.getTime() + 330 * 60000).toISOString().slice(0, 16) : "");

type B = { id: string; placement: string; locale: string; heading: string; description: string; buttonLabel: string; href: string; imageFile: string | null; imageAlt: string; sort: number; startsAt: Date | null; endsAt: Date | null; active: boolean; device: string };

function BannerForm({ t, b, placement }: { t: T; b?: B; placement: string }) {
  const placements = Object.entries(BANNER_PLACEMENTS).map(([k, v]) => [k, t.label("adminBanners.placement", k, v)] as [string, string]);
  const langs: [string, string][] = [["", t("adminBanners.allLanguages")], ...LOCALE_CODES.map((l) => [l, LOCALES[l].native] as [string, string])];
  return (
    <ActionForm action={saveBanner} encType="multipart/form-data" submit={b ? t("adminBanners.save") : t("adminBanners.create")} resetOnSuccess={!b}>
      {b && <input type="hidden" name="id" value={b.id} />}
      <div className="grid gap-3 md:grid-cols-3">
        <Select label={t("adminBanners.f.placement")} name="placement" required options={placements} defaultValue={b?.placement ?? placement} />
        <Select label={t("adminBanners.f.language")} name="locale" options={langs} defaultValue={b?.locale ?? ""} />
        <Field label={t("adminBanners.f.sort")} name="sort" type="number" min={0} max={999} defaultValue={b?.sort ?? 0} />
        <Field label={t("adminBanners.f.heading")} name="heading" required maxLength={120} defaultValue={b?.heading} className="md:col-span-3" />
        <Area label={t("adminBanners.f.description")} name="description" rows={2} defaultValue={b?.description} className="md:col-span-3" />
        <Field label={t("adminBanners.f.buttonLabel")} name="buttonLabel" maxLength={40} defaultValue={b?.buttonLabel} />
        <Field label={t("adminBanners.f.href")} name="href" placeholder="/wellness/sleep" defaultValue={b?.href} hint={t("adminBanners.f.hrefHint")} className="md:col-span-2" />
        <label className="block text-sm"><span className="label">{t("adminBanners.f.image")}</span><input className="input mt-1 w-full" type="file" name="image" accept="image/jpeg,image/png,image/webp" /></label>
        <Field label={t("adminBanners.f.imageAlt")} name="imageAlt" maxLength={200} defaultValue={b?.imageAlt} className="md:col-span-2" />
        <Field label={t("adminBanners.f.startsAt")} name="startsAt" type="datetime-local" defaultValue={toLocalInput(b?.startsAt ?? null)} />
        <Field label={t("adminBanners.f.endsAt")} name="endsAt" type="datetime-local" defaultValue={toLocalInput(b?.endsAt ?? null)} />
        <Select label={t("adminBanners.f.device")} name="device" options={[["BOTH", t("adminBanners.device.BOTH")], ["DESKTOP", t("adminBanners.device.DESKTOP")], ["MOBILE", t("adminBanners.device.MOBILE")]]} defaultValue={b?.device ?? "BOTH"} />
        <label className="flex items-center gap-2 pt-6 text-sm"><input type="checkbox" name="active" defaultChecked={b?.active ?? true} /> {t("adminBanners.f.active")}</label>
        <label className="flex items-start gap-2 text-sm md:col-span-2" data-testid="banner-claims-checked"><input type="checkbox" name="claimsChecked" className="mt-1" /> <span>{t("growth.promo.claimsChecked")}</span></label>
      </div>
    </ActionForm>
  );
}

/** Admin → Banners & posters (Lifestyle SRS §18.2): image, heading, text, button, link, order, language, dates, on/off. */
export default async function AdminBanners({ searchParams }: { searchParams: Promise<{ placement?: string }> }) {
  await requirePermission("site:manage");
  const sp = await searchParams;
  const placement = isPlacement(sp.placement) ? sp.placement : "lifestyle";
  const [t, rows] = await Promise.all([getT(), db.banner.findMany({ where: { placement }, orderBy: [{ sort: "asc" }, { createdAt: "desc" }] })]);
  return (
    <div className="space-y-6" data-testid="admin-banners">
      <PageHeader title={t("adminBanners.title")} sub={t("adminBanners.sub")} />
      <Notice tone="info">{t("adminBanners.note")}</Notice>
      <nav className="flex flex-wrap gap-2" aria-label={t("adminBanners.f.placement")}>
        {Object.entries(BANNER_PLACEMENTS).map(([k, v]) => (
          <a key={k} href={`/admin/banners?placement=${k}`} aria-current={k === placement ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 text-sm ${k === placement ? "bg-forest-700 text-white" : "bg-ivory-200 hover:bg-forest-50"}`}>{t.label("adminBanners.placement", k, v)}</a>
        ))}
      </nav>
      {rows.map((b) => (
        <div key={b.id} className="card space-y-3" data-testid="admin-banner">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <b>{b.heading}</b>
            <span className={`badge ${bannerLive(b, b.locale || "en") ? "bg-forest-100 text-forest-800" : "bg-stone-200 text-stone-700"}`}>{bannerLive(b, b.locale || "en") ? t("adminBanners.live") : t("adminBanners.notLive")}</span>
            {/* Uploaded banner pictures come from an API route, not the image optimiser. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {b.imageFile && <img src={`/api/banners/${b.id}`} alt={b.imageAlt} className="h-12 rounded object-cover" />}
          </div>
          <BannerForm t={t} b={b} placement={placement} />
          <ActionForm action={deleteBanner} submit={t("adminBanners.delete")} submitClass="btn-ghost btn-sm text-red-700"><input type="hidden" name="id" value={b.id} /></ActionForm>
        </div>
      ))}
      {rows.length === 0 && <p className="text-sm text-charcoal-600">{t("adminBanners.none")}</p>}
      <div className="card" data-testid="banner-new"><h2 className="section-title mb-3">{t("adminBanners.new")}</h2><BannerForm t={t} placement={placement} /></div>
    </div>
  );
}

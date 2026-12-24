import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Field, Notice, PageHeader } from "@/components/ui";
import { deleteMedia, replaceMedia, updateMedia } from "@/app/actions/media";
import { mediaUsage } from "@/lib/media";
import { humanSize, mediaPath, tagList } from "@/lib/media-rules";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

/** One picture: preview, details, its public address, where it is used, edit, replace, delete (only when unused). */
export default async function MediaAssetPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("media:manage");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const { id } = await params;
  const a = await db.mediaAsset.findUnique({ where: { id } });
  if (!a) notFound();
  const [uses, people] = await Promise.all([
    mediaUsage(id),
    db.user.findMany({ where: { id: { in: [a.uploadedById, a.updatedById ?? ""] } }, select: { id: true, name: true } }),
  ]);
  const who = (uid: string | null) => people.find((p) => p.id === uid)?.name ?? "—";
  const saved = a.originalSize > a.size ? Math.round((1 - a.size / a.originalSize) * 100) : 0;
  return (
    <div className="space-y-6">
      <PageHeader title={a.title} sub={t("media.detailSub")} actions={<Link href="/admin/media" className="btn-ghost">{t("media.back")}</Link>} />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          {a.kind === "DOCUMENT"
            ? <a href={mediaPath(a.id)} className="flex h-40 items-center justify-center rounded bg-ivory-100 font-medium text-forest-700 underline" data-testid="media-preview">{t("media.pdfDownload")}</a>
            : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`${mediaPath(a.id)}?v=${a.version}`} alt={a.alt} className="w-full rounded object-contain" data-testid="media-preview" />
            )}
        </div>
        <div className="card text-sm" data-testid="media-details">
          <table className="table"><tbody>
            <tr><th className="text-left">{t("media.f.address")}</th><td><input className="input font-mono text-xs" readOnly value={mediaPath(a.id)} aria-label={t("media.f.address")} data-testid="media-address" /></td></tr>
            <tr><th className="text-left">{t("media.f.type")}</th><td>{a.mime}</td></tr>
            {a.kind === "IMAGE" && <tr><th className="text-left">{t("media.f.dimensions")}</th><td>{a.width}×{a.height}</td></tr>}
            <tr><th className="text-left">{t("media.f.size")}</th><td data-testid="media-size">{humanSize(a.size)}{saved > 0 && ` (${t("media.smaller", { pct: saved, before: humanSize(a.originalSize) })})`}</td></tr>
            <tr><th className="text-left">{t("media.f.original")}</th><td>{a.originalName || "—"}</td></tr>
            <tr><th className="text-left">{t("media.f.version")}</th><td>{a.version}</td></tr>
            <tr><th className="text-left">{t("media.f.uploaded")}</th><td>{fmtDateTime(a.createdAt, intl)} · {who(a.uploadedById)}</td></tr>
            {a.updatedById && <tr><th className="text-left">{t("media.f.updated")}</th><td>{fmtDateTime(a.updatedAt, intl)} · {who(a.updatedById)}</td></tr>}
          </tbody></table>
        </div>
      </div>
      <div className="card" data-testid="media-usage">
        <h2 className="section-title">{t("media.usage")}</h2>
        {uses.length ? (
          <ul className="mt-2 space-y-1 text-sm">{uses.map((u, i) => (
            <li key={i}>{t(`media.use.${u.kind}`)}: {u.href ? <Link className="text-forest-700 hover:underline" href={u.href}>{u.label}</Link> : u.label}</li>
          ))}</ul>
        ) : <p className="mt-2 text-sm text-charcoal-600">{t("media.unused")}</p>}
      </div>
      <div className="card" data-testid="media-edit">
        <h2 className="section-title">{t("media.edit")}</h2>
        <ActionForm action={updateMedia} submit={t("media.save")} className="mt-3 grid gap-3 md:grid-cols-2">
          <input type="hidden" name="id" value={a.id} />
          <Field label={t("media.f.title")} name="title" required maxLength={120} defaultValue={a.title} />
          <Field label={t("media.f.tags")} name="tags" maxLength={300} defaultValue={tagList(a.tags).join(", ")} hint={t("media.f.tagsHint")} />
          <Field label={t("media.f.alt")} name="alt" required maxLength={250} defaultValue={a.alt} hint={t("media.f.altHint")} className="md:col-span-2" />
        </ActionForm>
      </div>
      <div className="card" data-testid="media-replace">
        <h2 className="section-title">{t("media.replace")}</h2>
        <p className="mt-1 text-xs text-charcoal-600">{t("media.replaceHelp")}</p>
        <ActionForm action={replaceMedia} encType="multipart/form-data" submit={t("media.replaceButton")} resetOnSuccess className="mt-3 space-y-3">
          <input type="hidden" name="id" value={a.id} />
          <label className="block"><span className="label">{a.kind === "DOCUMENT" ? t("media.kind.DOCUMENT") : t("media.f.file")} <span className="text-red-600">*</span></span>
            <input className="input" type="file" name="file" required accept={a.kind === "DOCUMENT" ? "application/pdf" : "image/jpeg,image/png,image/webp"} /></label>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="rights" required className="mt-1" /> {t("media.f.rights")}</label>
        </ActionForm>
      </div>
      <div className="card" data-testid="media-delete">
        <h2 className="section-title">{t("media.delete")}</h2>
        {uses.length ? <Notice tone="info">{t("media.deleteInUse", { n: uses.length })}</Notice> : (
          <ActionForm action={deleteMedia} submit={t("media.deleteButton")} submitClass="btn-ghost" className="mt-3 space-y-2">
            <input type="hidden" name="id" value={a.id} />
            <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirm" className="mt-1" /> {t("media.deleteConfirm")}</label>
          </ActionForm>
        )}
      </div>
    </div>
  );
}

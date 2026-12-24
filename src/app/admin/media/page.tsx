import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Field, PageHeader } from "@/components/ui";
import { uploadMedia } from "@/app/actions/media";
import { MEDIA_MAX_EDGE, humanSize, mediaPath, normaliseTags, tagList } from "@/lib/media-rules";
import { getT } from "@/i18n/server";

const PER_PAGE = 48;

/** Media library (master command phase 4): public website pictures, searchable by words and tags; upload. */
export default async function MediaLibrary({ searchParams }: { searchParams: Promise<{ q?: string; tag?: string; page?: string; type?: string }> }) {
  await requirePermission("media:manage");
  const t = await getT();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const tag = normaliseTags(sp.tag ?? "").split(",").filter(Boolean)[0] ?? "";
  const page = Math.max(1, Math.min(500, Number(sp.page) || 1));
  const type = sp.type === "IMAGE" || sp.type === "DOCUMENT" ? sp.type : "";
  const where = {
    ...(q ? { OR: [{ title: { contains: q } }, { alt: { contains: q } }, { originalName: { contains: q } }, { tags: { contains: q.toLowerCase() } }] } : {}),
    ...(tag ? { tags: { contains: `,${tag},` } } : {}),
    ...(type ? { kind: type } : {}),
  };
  const [items, total, all] = await Promise.all([
    db.mediaAsset.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE }),
    db.mediaAsset.count({ where }),
    db.mediaAsset.findMany({ select: { tags: true } }),
  ]);
  const tags = [...new Set(all.flatMap((a) => tagList(a.tags)))].sort();
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const link = (p: number) => `/admin/media?${new URLSearchParams({ ...(q ? { q } : {}), ...(tag ? { tag } : {}), ...(type ? { type } : {}), page: String(p) })}`;
  return (
    <div className="space-y-6">
      <PageHeader title={t("media.title")} sub={t("media.sub")} />
      <div className="card" data-testid="media-upload">
        <h2 className="section-title">{t("media.upload")}</h2>
        <p className="mt-1 text-xs text-charcoal-600">{t("media.uploadHelp", { edge: MEDIA_MAX_EDGE })}</p>
        <ActionForm action={uploadMedia} encType="multipart/form-data" submit={t("media.uploadButton")} className="mt-3 grid gap-3 md:grid-cols-2">
          <label className="block md:col-span-2"><span className="label">{t("media.f.file")} <span className="text-red-600">*</span></span>
            <input className="input" type="file" name="file" required accept="image/jpeg,image/png,image/webp,application/pdf" /></label>
          <p className="text-xs text-charcoal-600 md:col-span-2">{t("media.pdfHelp")}</p>
          <Field label={t("media.f.title")} name="title" required maxLength={120} />
          <Field label={t("media.f.tags")} name="tags" maxLength={300} hint={t("media.f.tagsHint")} />
          <Field label={t("media.f.alt")} name="alt" required maxLength={250} hint={t("media.f.altHint")} className="md:col-span-2" />
          <label className="flex items-start gap-2 text-sm md:col-span-2"><input type="checkbox" name="rights" required className="mt-1" /> {t("media.f.rights")}</label>
        </ActionForm>
      </div>
      <form className="card flex flex-wrap items-end gap-3" data-testid="media-search">
        <Field label={t("media.search")} name="q" defaultValue={q} className="min-w-60 flex-1" />
        <label className="block"><span className="label">{t("media.f.tag")}</span>
          <select className="input" name="tag" defaultValue={tag}><option value="">{t("media.allTags")}</option>{tags.map((x) => <option key={x} value={x}>{x}</option>)}</select></label>
        <label className="block"><span className="label">{t("media.f.kind")}</span>
          <select className="input" name="type" defaultValue={type}><option value="">{t("media.kind.ALL")}</option><option value="IMAGE">{t("media.kind.IMAGE")}</option><option value="DOCUMENT">{t("media.kind.DOCUMENT")}</option></select></label>
        <button className="btn-primary" type="submit">{t("media.searchButton")}</button>
      </form>
      <p className="text-sm text-charcoal-600">{t("media.count", { n: total })}</p>
      {items.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="media-grid">
          {items.map((a) => (
            <li key={a.id} className="card p-2" data-testid={`media-${a.id}`}>
              <Link href={`/admin/media/${a.id}`} className="block">
                {a.kind === "DOCUMENT"
                  ? <span className="flex h-40 w-full items-center justify-center rounded bg-ivory-100 text-lg font-semibold text-forest-700" data-testid="media-doc">PDF</span>
                  : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`${mediaPath(a.id)}?v=${a.version}`} alt={a.alt} className="h-40 w-full rounded object-cover" loading="lazy" />
            )}
                <span className="mt-2 block truncate text-sm font-medium">{a.title}</span>
              </Link>
              <span className="block text-xs text-charcoal-500">{a.kind === "DOCUMENT" ? t("media.kind.DOCUMENT") : `${a.width}×${a.height}`} · {humanSize(a.size)}</span>
              {a.tags && <span className="block truncate text-xs text-charcoal-500">{tagList(a.tags).join(", ")}</span>}
            </li>
          ))}
        </ul>
      ) : <p className="card text-sm text-charcoal-600">{t("media.empty")}</p>}
      {pages > 1 && (
        <nav className="flex gap-3 text-sm" aria-label={t("media.pages")}>
          {page > 1 && <Link className="btn-ghost" href={link(page - 1)}>{t("media.prev")}</Link>}
          <span className="self-center">{t("media.pageOf", { page, pages })}</span>
          {page < pages && <Link className="btn-ghost" href={link(page + 1)}>{t("media.next")}</Link>}
        </nav>
      )}
    </div>
  );
}

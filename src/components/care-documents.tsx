import { ActionForm } from "@/components/action-form";
import { Badge, Empty, Field, Select } from "@/components/ui";
import { uploadCareDocument } from "@/app/actions/care-documents";
import { CARE_DOC_CATEGORIES } from "@/lib/clinical-rules";
import { fmtDateTime } from "@/lib/format";
import type { T } from "@/i18n/format";

export type CareDocRow = { id: string; category: string; title: string; version: number; replaced: boolean; createdAt: Date; byPatient: boolean; by: string; sizeBytes: number };

/** Encrypted patient documents: list (newest first, replaced versions marked) and, when allowed, the upload form. */
export function CareDocuments({ docs, t, intl, upload, patientId }: { docs: CareDocRow[]; t: T; intl: string; upload: boolean; patientId?: string }) {
  const cat = (c: string) => t.label("clinical.docs.category", c, c);
  return (
    <div className="space-y-4">
      {upload && (
        <div className="card" data-testid="upload-document">
          <h2 className="section-title">{t("clinical.docs.upload")}</h2>
          <p className="mt-1 text-xs text-charcoal-500">{t("clinical.docs.uploadNote")}</p>
          <ActionForm action={uploadCareDocument} submit={t("clinical.docs.upload")} resetOnSuccess encType="multipart/form-data" className="mt-3 grid gap-3 md:grid-cols-2">
            {patientId && <input type="hidden" name="patientId" value={patientId} />}
            <Field label={t("clinical.docs.title")} name="title" required maxLength={200} />
            <Select label={t("clinical.docs.categoryLabel")} name="category" required defaultValue="LAB_REPORT" options={CARE_DOC_CATEGORIES.map((c) => [c, cat(c)] as [string, string])} />
            <Select label={t("clinical.docs.replaces")} name="previousId" options={docs.filter((d) => !d.replaced).map((d) => [d.id, `${d.title} (v${d.version})`] as [string, string])} />
            <label className="block"><span className="label">{t("clinical.docs.file")}</span><input type="file" name="file" required accept="application/pdf,image/jpeg,image/png,image/webp" className="input" /></label>
          </ActionForm>
        </div>
      )}
      {docs.length ? (
        <div className="card overflow-x-auto">
          <table className="table" data-testid="care-documents">
            <thead><tr><th>{t("clinical.docs.title")}</th><th>{t("clinical.docs.categoryLabel")}</th><th>{t("clinical.docs.uploaded")}</th><th /></tr></thead>
            <tbody>{docs.map((d) => (
              <tr key={d.id} className={d.replaced ? "opacity-60" : ""}>
                <td>{d.title} <span className="text-xs text-charcoal-500">v{d.version}</span> {d.replaced && <Badge s="GUEST" text={t("clinical.docs.replaced")} />}</td>
                <td>{cat(d.category)}</td>
                <td className="text-xs">{fmtDateTime(d.createdAt, intl)} · {d.byPatient ? t("clinical.docs.byPatient") : d.by} · {Math.max(1, Math.round(d.sizeBytes / 1024))} KB</td>
                <td><a className="text-forest-700 underline" href={`/api/care-documents/${d.id}`} target="_blank" rel="noreferrer">{t("clinical.docs.open")}</a></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : <Empty>{t("clinical.docs.none")}</Empty>}
    </div>
  );
}

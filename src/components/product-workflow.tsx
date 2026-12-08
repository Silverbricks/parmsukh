import { ActionForm } from "./action-form";
import { Badge, Notice } from "./ui";
import { productTransition } from "@/app/actions/admin";
import { PRODUCT_ACTIONS, type ProductAction } from "@/lib/catalog";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

const NEEDS_NOTE: ProductAction[] = ["REJECT", "PAUSE", "RECALL"];

/** Approval panel on the admin product page: status, blocking problems and the actions this user may take. */
export async function ProductWorkflow({ p, problems, allowed, submitter, reviewer }: {
  p: { id: string; status: string; submittedAt: Date | null; reviewedAt: Date | null; reviewNote: string };
  problems: string[]; allowed: ProductAction[]; submitter?: string | null; reviewer?: string | null;
}) {
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  return (
    <div className="card space-y-4" data-testid="product-workflow">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="section-title">{t("adminContent.product.approval")}</h2>
        <Badge s={p.status === "PUBLISHED" ? "CONFIRMED" : ["REJECTED", "RECALLED"].includes(p.status) ? "NO_SHOW" : "PENDING"} text={t.label("adminContent.productStatus", p.status, p.status.replace("_", " "))} />
        {p.status === "PUBLISHED" ? <span className="text-sm text-forest-700">{t("adminContent.product.onSale")}</span> : <span className="text-sm text-charcoal-500">{t("adminContent.product.notOnSale")}</span>}
      </div>
      <div className="text-xs text-charcoal-500">
        {p.submittedAt && <div>{submitter ? t("adminContent.product.submittedBy", { date: fmtDateTime(p.submittedAt, intl), name: submitter }) : t("adminContent.product.submitted", { date: fmtDateTime(p.submittedAt, intl) })}</div>}
        {p.reviewedAt && <div>{reviewer ? t("adminContent.product.reviewedBy", { date: fmtDateTime(p.reviewedAt, intl), name: reviewer }) : t("adminContent.product.reviewed", { date: fmtDateTime(p.reviewedAt, intl) })}</div>}
        {p.reviewNote && <div className="mt-1 text-charcoal-700">{t("adminContent.product.note", { note: p.reviewNote })}</div>}
      </div>
      {problems.length > 0 && (
        <Notice tone="warn"><b>{t("adminContent.product.mustFix")}</b><ul className="mt-1 list-disc pl-5">{problems.map((x) => <li key={x}>{x}</li>)}</ul></Notice>
      )}
      <div className="flex flex-wrap gap-4">
        {allowed.map((a) => (
          <ActionForm key={a} action={productTransition} submit={t.label("adminContent.productAction", a, PRODUCT_ACTIONS[a].label)} submitClass={a === "REJECT" || a === "RECALL" ? "btn-outline text-red-700" : "btn-primary"} className="space-y-2 rounded-lg border border-ivory-200 p-3">
            <input type="hidden" name="id" value={p.id} />
            <input type="hidden" name="action" value={a} />
            {(NEEDS_NOTE.includes(a) || a === "APPROVE") && <textarea className="textarea text-sm" name="note" rows={2} placeholder={a === "APPROVE" ? t("adminContent.common.reviewNoteOptional") : t("adminContent.common.reasonRequired")} required={NEEDS_NOTE.includes(a)} />}
            {a === "APPROVE" && <label className="flex items-start gap-2 text-xs"><input type="checkbox" name="checked" required className="mt-0.5" /> {t("adminContent.product.approveCheck")}</label>}
          </ActionForm>
        ))}
        {allowed.length === 0 && <p className="text-sm text-charcoal-500">{t("adminContent.product.noAction")}</p>}
      </div>
    </div>
  );
}

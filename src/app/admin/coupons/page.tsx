import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Badge, Field, PageHeader, Select } from "@/components/ui";
import { createCoupon, toggleCoupon } from "@/app/actions/admin";
import { fmtDate, inr, label } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export default async function Coupons() {
  await requirePermission("products:manage");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const coupons = await db.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.coupons.title")} />
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>{t("admin.coupons.code")}</th><th>{t("admin.coupons.discount")}</th><th>{t("admin.coupons.max")}</th><th>{t("admin.coupons.appliesTo")}</th><th>{t("admin.coupons.expires")}</th><th>{t("admin.coupons.status")}</th><th /></tr></thead>
          <tbody>{coupons.map((c) => (
            <tr key={c.id}><td className="font-mono">{c.code}</td><td>{c.percentOff}%</td><td>{c.maxOff ? inr(c.maxOff) : "—"}</td><td>{t.label("admin.coupons.scope", c.appliesTo, label(c.appliesTo))}</td><td>{fmtDate(c.expiresAt, intl)}</td>
              <td>{c.active ? <Badge s="CONFIRMED" text={t("admin.coupons.active")} /> : <Badge s="CANCELLED" text={t("admin.coupons.disabled")} />}</td>
              <td><form action={toggleCoupon}><input type="hidden" name="id" value={c.id} /><button className="btn-ghost btn-sm">{c.active ? t("admin.coupons.disable") : t("admin.coupons.enable")}</button></form></td></tr>
          ))}</tbody>
        </table>
      </div>
      <div className="card max-w-2xl">
        <h2 className="section-title">{t("admin.coupons.newCoupon")}</h2>
        <ActionForm action={createCoupon} submit={t("admin.coupons.create")} resetOnSuccess className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label={t("admin.coupons.code")} name="code" required />
          <Field label={t("admin.coupons.percentOff")} name="percentOff" type="number" required min={1} max={90} />
          <Field label={t("admin.coupons.maxOff")} name="maxOff" type="number" />
          <Select label={t("admin.coupons.appliesTo")} name="appliesTo" required options={["ALL", "STORE", "CONSULTATION"]} />
          <Field label={t("admin.coupons.expiresOn")} name="expiresAt" type="date" />
        </ActionForm>
      </div>
    </div>
  );
}

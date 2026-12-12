import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can } from "@/lib/rbac";
import { Badge, Notice } from "@/components/ui";
import { PrintButton } from "@/components/print-button";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { displayName } from "@/lib/registry-rules";
import { loadRegistration } from "@/lib/registry";
import { RegistryNav } from "./registry-nav";

type Row = [string, React.ReactNode];
function Table({ title, rows, testid }: { title: string; rows: Row[]; testid?: string }) {
  return (
    <section className="card break-inside-avoid" data-testid={testid}>
      <h2 className="section-title mb-2">{title}</h2>
      <table className="table"><tbody>{rows.map(([k, v]) => <tr key={k}><th className="w-1/3 text-left font-medium">{k}</th><td>{v || "—"}</td></tr>)}</tbody></table>
    </section>
  );
}

// Registration Preview: read-only, print-friendly. Shows what the patient submitted and later admin changes separately.
// Never shows clinical information (case studies, diagnoses, prescriptions or treatment notes are not loaded).
export default async function RegistrationPreview({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const { created } = await searchParams;
  const s = await requirePermission("patients:read");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const r = await loadRegistration(id);
  if (!r) notFound();
  await audit(s, "PATIENT_REGISTRATION_PREVIEW", "Patient", id);
  const { patient: p, original: o, status } = r;
  const tl = (c: string) => t(`registry.title.${c}`);
  const g = (c?: string | null) => (c ? t(`registry.gender.${c}`) : "");
  const concernsShown = r.originalConcerns ?? r.concerns;
  const yes = (b: boolean) => (b ? t("common.yes") : t("common.no"));
  const consent = (type: string) => p.consents.filter((c) => c.type === type).at(-1);
  const terms = consent("TERMS"), privacy = consent("PRIVACY_POLICY");
  const method = o?.method ?? p.registrationMethod;
  return (
    <div className="space-y-6" data-testid="registration-preview">
      <RegistryNav id={id} active="preview" t={t} canEdit={can(s.role, "patients:create")} />
      {created && <Notice tone="ok">{t("registry.msg.created")}</Notice>}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-forest-700">{t("registry.preview.heading")}</p>
          <h1 className="text-3xl font-semibold">{displayName(p, tl)}</h1>
          <p className="mt-1 text-sm">{t("admin.patients.patientId")}: <span className="font-mono">{p.patientCode}</span> · <Badge s={status} text={t(`registry.status.${status}`)} /></p>
        </div>
        <PrintButton label={t("registry.preview.print")} />
      </div>

      <h2 className="text-xl font-semibold">{t("registry.preview.submitted")}</h2>
      {!o && <Notice tone="info">{t("registry.preview.noOriginal")}</Notice>}
      {o && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Table testid="preview-personal" title={t("registry.form.personal")} rows={[
            [t("registry.form.title"), o.title ? tl(o.title) : ""], [t("auth.form.firstName"), o.firstName], [t("registry.form.middleName"), o.middleName],
            [t("registry.form.lastName"), o.lastName], [t("registry.form.gender"), g(o.gender)], [t("registry.form.dobOptional"), o.dob ? fmtDate(o.dob, intl) : ""],
          ]} />
          <Table testid="preview-contact" title={t("registry.form.contact")} rows={[
            [t("admin.patients.emailCol"), o.email], [t("admin.patients.mobile"), o.mobile],
            [t("registry.preview.address"), o.address ? [o.address.city, o.address.region, o.address.country].filter(Boolean).join(", ") : t("registry.preview.noAddress")],
          ]} />
        </div>
      )}
      <section className="card" data-testid="preview-concerns">
        <h2 className="section-title mb-2">{t("registry.preview.concerns")}</h2>
        {concernsShown?.concerns.length ? (
          <ul className="list-disc pl-5 text-sm">{concernsShown.concerns.filter((c) => c !== "OTHER").map((c) => <li key={c}>{t(`registry.concern.${c}`)}</li>)}</ul>
        ) : <p className="text-sm text-charcoal-600">{t("registry.preview.noneSelected")}</p>}
        <h3 className="mt-3 font-semibold">{t("registry.preview.other")}</h3>
        <p className="text-sm">{concernsShown?.other || t("registry.preview.noneSpecified")}</p>
        <h3 className="mt-3 font-semibold">{t("registry.preview.comments")}</h3>
        <p className="whitespace-pre-line text-sm">{concernsShown?.comments || t("registry.preview.noneSpecified")}</p>
        <p className="mt-3 text-xs text-charcoal-500">{t("registry.form.notDiagnosis")}</p>
      </section>
      <Table testid="preview-consent" title={t("registry.preview.consent")} rows={[
        [t("registry.preview.method"), method ? t(`registry.method.${method}`) : t("registry.preview.notRecorded")],
        [t("registry.preview.accountType"), p.userId ? t("registry.preview.registered") : t("registry.status.GUEST")],
        [t("registry.preview.terms"), terms ? `${yes(terms.granted)} · ${fmtDateTime(terms.createdAt, intl)}${terms.version ? ` · ${t("registry.preview.version", { version: terms.version })}` : ""}` : t("registry.preview.notRecorded")],
        [t("registry.preview.privacy"), privacy ? `${yes(privacy.granted)} · ${fmtDateTime(privacy.createdAt, intl)}${privacy.version ? ` · ${t("registry.preview.version", { version: privacy.version })}` : ""}` : t("registry.preview.notRecorded")],
        [t("registry.preview.registeredAt"), fmtDateTime(p.createdAt, intl)],
        [t("registry.preview.emailVerification"), p.user?.emailVerifiedAt ? `${t("registry.admin.yesVerified")} · ${fmtDateTime(p.user.emailVerifiedAt, intl)}` : t("registry.preview.pending")],
        [t("registry.preview.identity"), p.identityCheckedAt ? `${t(`registry.identity.${p.identityMethod ?? "IN_PERSON"}`)} · ${fmtDateTime(p.identityCheckedAt, intl)}${p.identityCheckedById ? ` · ${r.staff[p.identityCheckedById] ?? ""}` : ""}` : t("registry.preview.notChecked")],
      ]} />

      <h2 className="text-xl font-semibold">{t("registry.preview.current")}</h2>
      <Table testid="preview-current" title={t("registry.preview.currentDetails")} rows={[
        [t("admin.patients.name"), displayName(p, tl)], [t("registry.form.gender"), g(p.gender)], [t("registry.form.dobOptional"), p.dob ? fmtDate(p.dob, intl) : ""],
        [t("admin.patients.emailCol"), p.email], [t("admin.patients.mobile"), p.mobile], [t("registry.form.whatsapp"), p.whatsapp],
        [t("registry.preview.address"), r.address ? [r.address.city, r.address.region, r.address.country].filter(Boolean).join(", ") : [p.city, p.state, p.country].filter(Boolean).join(", ")],
      ]} />
      <section className="card" data-testid="preview-changes">
        <h2 className="section-title mb-2">{t("registry.preview.changes")}</h2>
        {r.changes.length ? (
          <table className="table">
            <thead><tr><th>{t("registry.preview.when")}</th><th>{t("registry.preview.by")}</th><th>{t("registry.preview.change")}</th><th>{t("registry.preview.reason")}</th></tr></thead>
            <tbody>{r.changes.map((c) => (
              <tr key={c.id}>
                <td>{fmtDateTime(c.at, intl)}</td><td>{r.staff[c.by] ?? "—"}</td>
                <td><ul className="text-xs">{c.diff.map((d) => <li key={d.field}><b>{t.label("registry.field", d.field, d.field)}</b>: {d.from || "—"} → {d.to || "—"}</li>)}</ul></td>
                <td className="text-xs">{c.reason}</td>
              </tr>
            ))}</tbody>
          </table>
        ) : <p className="text-sm text-charcoal-600">{t("registry.preview.noChanges")}</p>}
      </section>
      <Notice tone="info">{t("registry.preview.adminOnly")}</Notice>
    </div>
  );
}

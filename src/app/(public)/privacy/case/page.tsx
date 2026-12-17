import { notFound } from "next/navigation";
import { caseForCustomer } from "@/lib/privacy-cases";
import { caseTokenOk } from "@/lib/stories";
import { getSession } from "@/lib/auth";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return { title: (await getT())("privacy.request.title"), robots: { index: false, follow: false } };
}
type P = { searchParams: Promise<{ ref?: string; t?: string }> };

/** A customer follows their privacy case: by the signed link in their email, or signed in as its owner. */
export default async function PrivacyCasePage({ searchParams }: P) {
  const [{ ref, t: token }, s] = await Promise.all([searchParams, getSession()]);
  if (!ref || !/^PRV-[A-Z0-9]{6}$/.test(ref)) notFound();
  const c = await caseForCustomer(ref);
  if (!c) notFound();
  const mine = s?.role === "PATIENT" && c.userId === s.uid;
  if (!mine && !(token && caseTokenOk(ref, token))) notFound();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  return (
    <div className="container-p max-w-2xl py-10" data-testid="privacy-case">
      <h1 className="text-3xl font-semibold">{t("privacy.case.title", { ref: c.ref })}</h1>
      <dl className="card mt-6 grid grid-cols-2 gap-2 text-sm">
        <dt className="text-charcoal-500">{t("privacy.request.kind")}</dt><dd>{t(`privacy.request.k.${c.kind}`)}</dd>
        <dt className="text-charcoal-500">{t("privacy.case.status")}</dt><dd data-testid="case-status">{t(`privacy.case.st.${c.status}`)}</dd>
        <dt className="text-charcoal-500">{t("privacy.case.opened")}</dt><dd>{fmtDateTime(c.createdAt, intl)}</dd>
        <dt className="text-charcoal-500">{t("privacy.case.updated")}</dt><dd>{fmtDateTime(c.updatedAt, intl)}</dd>
      </dl>
      <h2 className="mt-8 text-xl font-semibold">{t("privacy.case.updates")}</h2>
      <ul className="mt-3 space-y-3" data-testid="case-notes">
        {c.notes.map((n, i) => <li key={i} className="card text-sm"><div className="text-xs text-charcoal-500">{fmtDateTime(n.at, intl)}</div><p className="mt-1 whitespace-pre-line">{n.text}</p></li>)}
        {!c.notes.length && <li className="text-sm text-charcoal-600">{t("privacy.case.none")}</li>}
      </ul>
    </div>
  );
}

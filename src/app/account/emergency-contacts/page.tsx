import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { getT } from "@/i18n/server";
import { openText } from "@/lib/secure-data";
import { emergencyCountries } from "@/lib/emergency";
import { loadAddress } from "@/lib/user-address";
import { deleteEmergencyContact, saveEmergencyContact } from "@/app/actions/emergency-account";
import { PhoneField } from "@/components/emergency/client";

export async function generateMetadata() {
  return { title: (await getT())("emergency.contacts.title") };
}

const RELATIONSHIPS = ["partner", "parent", "child", "sibling", "relative", "friend", "carer", "other"] as const;

/** /account/emergency-contacts (SRS §9.1): trusted people, never contacted or sent anything automatically. */
export default async function EmergencyContactsPage() {
  const { session } = await requirePatient();
  const [t, rows, countries, addr] = await Promise.all([getT(), db.emergencyContact.findMany({ where: { userId: session.uid }, orderBy: { createdAt: "asc" } }), emergencyCountries(), loadAddress(session.uid)]);
  const contacts = rows.map((c) => ({ id: c.id, name: openText(c.nameEnc) ?? "", phone: openText(c.phoneEnc) ?? "", email: openText(c.emailEnc) ?? "", relationship: c.relationship }));
  const form = (c?: (typeof contacts)[number]) => (
    <ActionForm action={saveEmergencyContact} resetOnSuccess={!c}>
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block"><span className="label">{t("emergency.contacts.name")}</span><input className="input" name="name" required maxLength={80} defaultValue={c?.name} /></label>
        <label className="block"><span className="label">{t("emergency.contacts.relationship")}</span>
          <select className="input" name="relationship" required defaultValue={c?.relationship ?? ""}>
            <option value="">{t("emergency.choose.pick")}</option>
            {RELATIONSHIPS.map((r) => <option key={r} value={r}>{t(`emergency.contacts.rel.${r}`)}</option>)}
          </select></label>
        <div className="sm:col-span-2"><PhoneField dialCodes={countries} country={addr?.country ?? ""} name="phone" label={t("emergency.contacts.phone")} defaultValue={c?.phone.startsWith("+") ? c.phone : ""} defaultDial={c?.phone.startsWith("+") ? "" : undefined} /></div>
        <label className="block sm:col-span-2"><span className="label">{t("emergency.contacts.email")}</span><input className="input" type="email" name="email" maxLength={120} defaultValue={c?.email} /></label>
      </div>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="permission" required className="mt-1" defaultChecked={!!c} /> {t("emergency.contacts.permission")}</label>
    </ActionForm>
  );
  return (
    <div className="space-y-6">
      <PageHeader title={t("emergency.contacts.title")} sub={t("emergency.contacts.sub")} />
      <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-950">{t("emergency.contacts.never")}</p>
      <ul className="space-y-3" data-testid="contact-list">
        {contacts.map((c) => (
          <li key={c.id} className="card space-y-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div><b>{c.name}</b> · {t(`emergency.contacts.rel.${c.relationship}`)}<div className="text-sm text-charcoal-700">{c.phone}{c.email ? ` · ${c.email}` : ""}</div></div>
              <form action={deleteEmergencyContact}><input type="hidden" name="id" value={c.id} /><button className="text-sm text-red-700 hover:underline">{t("emergency.contacts.remove")}</button></form>
            </div>
            <details><summary className="cursor-pointer text-sm text-forest-700 underline">{t("emergency.contacts.edit")}</summary><div className="mt-2">{form(c)}</div></details>
          </li>
        ))}
      </ul>
      <section className="card space-y-3">
        <h2 className="section-title">{t("emergency.contacts.add")}</h2>
        {form()}
      </section>
    </div>
  );
}

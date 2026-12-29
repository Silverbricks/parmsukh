import Link from "next/link";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { contactDetails } from "@/lib/contact-details";
import { getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";
import { ManagedPageBody } from "@/components/cms/managed-page-body";
import { ContactForm } from "./contact-form";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("contact.title"), description: t("contact.metaDescription") };
}

/**
 * Contact Us (SRS-PAR-BOOK-001 §5, owner text 29 Dec 2026). No street address is shown: visitors write through the
 * form, and an approved in-person appointment's location is shared privately with that patient only.
 */
export default async function Contact() {
  const [t, contact, s] = await Promise.all([getT(), contactDetails(), getSession()]);
  const user = s?.role === "PATIENT" ? await db.user.findUnique({ where: { id: s.uid }, select: { name: true, email: true } }) : null;
  return (
    <div className="container-p max-w-3xl space-y-8 py-12">
      <header>
        <h1 className="text-4xl font-semibold">{t("contact.heading")}</h1>
        <p className="mt-2 text-lg text-forest-800">{t("contact.sub")}</p>
        <p className="mt-3 text-charcoal-700">{t("contact.intro")}</p>
      </header>
      <ManagedPageBody pageKey="CONTACT" />
      <section className="card space-y-3 text-sm" data-testid="contact-details">
        <div><b>{t("contact.emailLabel")}</b> <a className="text-forest-700 underline" href={`mailto:${contact.email}`} data-testid="contact-email">{contact.email}</a></div>
        <div>
          <b>{t("contact.hoursLabel")}</b>
          <p className="mt-1 whitespace-pre-line" data-testid="contact-hours">{contact.hours || t("contact.hoursDefault")}</p>
        </div>
      </section>
      <section className="card space-y-4">
        <div>
          <h2 className="section-title">{t("contact.formTitle")}</h2>
          <p className="mt-1 text-sm text-charcoal-700">{t("contact.formIntro")}</p>
        </div>
        {/* The time the page was opened: a form sent faster than a person could fill it is ignored. */}
        <ContactForm startedAt={Date.now()} name={user?.name} email={user?.email ?? undefined} />
      </section>
      <section className="rounded-xl border border-forest-200 bg-forest-50 p-5 text-sm text-forest-900" data-testid="contact-privacy">
        <h2 className="font-semibold">{t("contact.privacy.title")}</h2>
        <p className="mt-2">{t("contact.privacy.p1")}</p>
        <p className="mt-2">{t("contact.privacy.p2")}</p>
        <p className="mt-2">{t("contact.privacy.p3")}</p>
        <p className="mt-2">{t("contact.privacy.p4")}</p>
        <p className="mt-2"><Rich text={t("contact.privacy.more")} tags={{ policy: (c) => <Link href="/privacy/policy" className="font-medium underline">{c}</Link>, centre: (c) => <Link href="/privacy" className="font-medium underline">{c}</Link> }} /></p>
      </section>
      <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" data-testid="contact-emergency">{t("contact.emergencyNotice")}</p>
    </div>
  );
}

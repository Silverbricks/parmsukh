import Link from "next/link";
import { CalendarCheck, ChevronDown, Clock, Leaf, Mail, MessagesSquare, Package, ShieldCheck, Stethoscope, UserRound, UserRoundCog, UsersRound } from "lucide-react";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { contactDetails } from "@/lib/contact-details";
import { CONTACT_TOPICS } from "@/lib/enquiries";
import { isGenuine, publicStories } from "@/lib/stories";
import { getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";
import { ManagedPageBody } from "@/components/cms/managed-page-body";
import { ContactForm } from "./contact-form";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: { absolute: t("contact.metaTitle") }, description: t("contact.metaDescription") };
}

// Support services in the information panel, each linking to an existing page.
const SERVICES = [
  ["appointments", CalendarCheck, "/appointments/book"], ["practitioners", Stethoscope, "/find-care/practitioners"],
  ["wellness", Leaf, "/treatments"], ["orders", Package, "/shop"], ["account", UserRoundCog, "/account"],
  ["joining", UsersRound, "/practitioners/join"],
] as const;
const TRUST = [["privacy", ShieldCheck], ["personal", UserRound], ["clear", MessagesSquare]] as const;
const STEPS = [1, 2, 3] as const;
const FAQ = [1, 2, 3, 4, 5, 6, 7] as const;

/**
 * Contact Us (SRS-PAR-BOOK-001 §5, owner text 29 Dec 2026; redesign PBS-SRS-CONTACT-001, 30 Dec 2026). One enquiry
 * form with guidance for every field, and an information panel beside it from 1024 px wide (on tablets and phones the
 * panel follows the form). Below: trust cards, "Your experience matters", a short FAQ, the privacy promise and the
 * emergency notice. No street address or telephone number is shown: visitors write through the form, and an approved
 * in-person appointment's location is shared privately with that patient only. The experience cards show only genuine
 * Health Stories that pass every consent and review rule at the moment of reading, and only while the Super Admin has
 * switched Health Stories on; otherwise a short support message is shown. Nothing is seeded or invented.
 */
export default async function Contact() {
  const [t, contact, s, stories] = await Promise.all([getT(), contactDetails(), getSession(), publicStories().catch(() => [])]);
  const user = s?.role === "PATIENT" ? await db.user.findUnique({ where: { id: s.uid }, select: { name: true, email: true } }) : null;
  // publicStories already applies every rule for the website (channel requested and consented, reviews, consent valid).
  const experiences = stories.filter((x) => isGenuine(x.classification)).slice(0, 3);
  const topic = (k: keyof typeof CONTACT_TOPICS) => t.label("labels.contactTopic", k, CONTACT_TOPICS[k]);
  const faqVars = { appointment: topic("CONTACT_APPOINTMENT"), practitioner: topic("CONTACT_PRACTITIONER"), traditional: topic("CONTACT_TRADITIONAL"), physio: topic("CONTACT_PHYSIO"), orders: topic("CONTACT_ORDERS") };
  return (
    <div className="container-p max-w-6xl space-y-12 py-12">
      <header className="max-w-3xl">
        <h1 className="text-4xl font-semibold">{t("contact.heading")}</h1>
        <p className="mt-2 text-lg text-forest-800">{t("contact.sub")}</p>
        <p className="mt-3 text-charcoal-700">{t("contact.intro")}</p>
      </header>
      <ManagedPageBody pageKey="CONTACT" />

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className="card space-y-4" aria-labelledby="contact-form-title">
          <div>
            <h2 id="contact-form-title" className="section-title">{t("contact.formTitle")}</h2>
            <p className="mt-1 text-sm text-charcoal-700">{t("contact.formIntro")}</p>
          </div>
          {/* The time the page was opened: a form sent faster than a person could fill it is ignored. */}
          <ContactForm startedAt={Date.now()} name={user?.name} email={user?.email ?? undefined} />
        </section>

        <aside className="space-y-6 rounded-2xl border border-forest-200 bg-forest-50 p-6" aria-labelledby="contact-help-title" data-testid="contact-panel">
          <div>
            <h2 id="contact-help-title" className="text-2xl font-semibold text-forest-900">{t("contact.panel.title")}</h2>
            <p className="mt-2 text-sm text-charcoal-700">{t("contact.panel.intro")}</p>
          </div>
          <section aria-labelledby="contact-services-title">
            <h3 id="contact-services-title" className="font-semibold text-forest-900">{t("contact.panel.servicesTitle")}</h3>
            <ul className="mt-3 grid gap-3 text-sm md:grid-cols-2 lg:grid-cols-1" data-testid="contact-services">
              {SERVICES.map(([k, Icon, href]) => (
                <li key={k} className="flex items-start gap-3" data-testid={`contact-service-${k}`}>
                  <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-forest-600" />
                  <div>
                    <Link href={href} className="font-medium text-forest-800 underline-offset-2 hover:underline">{t(`contact.panel.services.${k}.title`)}</Link>
                    <p className="text-charcoal-700">{t(`contact.panel.services.${k}.text`)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="contact-next-title">
            <h3 id="contact-next-title" className="font-semibold text-forest-900">{t("contact.panel.nextTitle")}</h3>
            <ol className="mt-3 space-y-3 text-sm" data-testid="contact-steps">
              {STEPS.map((n) => (
                <li key={n} className="flex items-start gap-3">
                  <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest-700 text-xs font-semibold text-ivory-50">{n}</span>
                  <div><b className="text-forest-900">{t(`contact.panel.step${n}.title`)}</b> <span className="text-charcoal-700">{t(`contact.panel.step${n}.text`)}</span></div>
                </li>
              ))}
            </ol>
          </section>
          <section className="space-y-3 border-t border-forest-200 pt-5 text-sm" aria-labelledby="contact-info-title" data-testid="contact-details">
            <h3 id="contact-info-title" className="font-semibold text-forest-900">{t("contact.panel.infoTitle")}</h3>
            <div className="flex items-start gap-2">
              <Mail aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" />
              <div><b>{t("contact.emailLabel")}</b> <a className="text-forest-700 underline" href={`mailto:${contact.email}`} data-testid="contact-email">{contact.email}</a></div>
            </div>
            <div className="flex items-start gap-2">
              <Clock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" />
              <div>
                <b>{t("contact.hoursLabel")}</b>
                <p className="mt-1 whitespace-pre-line" data-testid="contact-hours">{contact.hours || t("contact.hoursDefault")}</p>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <section aria-labelledby="contact-trust-title" data-testid="contact-trust">
        <h2 id="contact-trust-title" className="sr-only">{t("contact.trust.title")}</h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {TRUST.map(([k, Icon]) => (
            <li key={k} className="card flex items-start gap-3" data-testid={`contact-trust-${k}`}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest-100"><Icon aria-hidden="true" className="h-5 w-5 text-forest-700" /></span>
              <div>
                <h3 className="font-semibold text-forest-900">{t(`contact.trust.${k}.title`)}</h3>
                <p className="mt-1 text-sm text-charcoal-700">{t(`contact.trust.${k}.text`)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4" aria-labelledby="contact-experience-title" data-testid="contact-experience-section">
        <div className="max-w-3xl">
          <h2 id="contact-experience-title" className="text-2xl font-semibold">{t("contact.experience.title")}</h2>
          <p className="mt-2 text-charcoal-700">{t("contact.experience.intro")}</p>
        </div>
        {experiences.length > 0 ? (
          <div data-testid="contact-experiences">
            <ul className="grid gap-4 md:grid-cols-3">
              {experiences.map((x) => (
                <li key={x.slug} className="card flex flex-col" data-testid="contact-experience">
                  <h3 className="font-serif text-lg font-semibold text-forest-900"><Link href={`/health-stories/${x.slug}`} className="hover:underline">{x.title}</Link></h3>
                  {x.summary && <p className="mt-2 text-sm text-charcoal-700">{x.summary}</p>}
                  <p className="mt-auto pt-3 text-xs text-charcoal-600">
                    {x.classification === "GENUINE_REAL_NAME" && x.displayName ? t("stories.detail.real", { name: x.displayName })
                      : x.classification === "GENUINE_FICTIONAL_NAME" ? t("stories.detail.fictional", { name: x.displayName, place: x.displayPlace })
                      : t("stories.detail.anonymous")}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-charcoal-600">{t("stories.detail.disclaimer")} <Link href="/health-stories" className="font-medium text-forest-700 underline">{t("contact.experience.all")}</Link></p>
          </div>
        ) : (
          <p className="max-w-3xl rounded-xl border border-forest-200 bg-ivory-50 p-4 text-sm text-charcoal-700" data-testid="contact-experience-support">{t("contact.experience.support", { other: topic("CONTACT_OTHER") })}</p>
        )}
      </section>

      <section className="max-w-3xl" aria-labelledby="contact-faq-title" data-testid="contact-faq">
        <h2 id="contact-faq-title" className="text-2xl font-semibold">{t("contact.faq.title")}</h2>
        <div className="mt-4 divide-y divide-forest-100 rounded-xl border border-forest-200 bg-white">
          {FAQ.map((n) => (
            <details key={n} className="group" data-testid={`contact-faq-${n}`}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-medium text-forest-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest-600 [&::-webkit-details-marker]:hidden">
                <h3 className="text-base font-medium">{t(`contact.faq.q${n}`)}</h3>
                <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 transition group-open:rotate-180" />
              </summary>
              <p className="px-4 pb-4 text-sm text-charcoal-700">
                <Rich text={t(`contact.faq.a${n}`, faqVars)} tags={{ find: (c) => <Link href="/find-care/practitioners" className="text-forest-700 underline">{c}</Link> }} />
              </p>
            </details>
          ))}
        </div>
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

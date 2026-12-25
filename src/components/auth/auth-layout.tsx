import Link from "next/link";
import { getT } from "@/i18n/server";
import { LanguageChoices } from "@/components/language-switcher";
import { HopePanel } from "./hope-panel";
import { PrivacyPromise } from "@/components/privacy-note";

/**
 * AuthLayout (authentication redesign, 24 Dec 2026). Desktop: the form column (about 45%) beside the HopePanel (55%).
 * Below the large breakpoint (tablets and phones): the form first, full width, then a compact HopePanel, with no
 * horizontal scrolling. `portal` shows the patient / Doctor & staff switch (two links to the existing sign-in pages).
 */
export async function AuthLayout({ children, variant = "patient", portal, wide = false }:
  { children: React.ReactNode; variant?: "patient" | "professional"; portal?: "patient" | "staff"; wide?: boolean }) {
  const t = await getT();
  const pro = variant === "professional";
  return (
    <div className="grid min-h-screen bg-ivory-50 lg:grid-cols-[45fr_55fr]" data-testid="auth-layout">
      <div className="flex min-w-0 flex-col px-5 py-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="group rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest-700" data-testid="auth-logo">
            <span className="block font-serif text-2xl font-semibold tracking-[0.18em] text-forest-800">PARMSUKH</span>
            <span className="block text-[0.7rem] font-medium uppercase tracking-[0.22em] text-charcoal-600">{pro ? t("auth.ui.professional") : t("auth.ui.centre")}</span>
          </Link>
          <LanguageChoices compact testid="auth-language" />
        </div>
        <div className={`mx-auto flex w-full flex-1 flex-col justify-center py-10 ${wide ? "max-w-2xl" : "max-w-md"}`} id="auth-form">
          {portal && <PortalSwitch current={portal} label={t("auth.ui.portal.label")} patient={t("auth.ui.portal.patient")} staff={t("auth.ui.portal.staff")} />}
          {children}
        </div>
        <footer className="mx-auto w-full max-w-2xl text-center text-xs text-charcoal-600 lg:text-left" data-testid="auth-footer">
          {/* The approved short Privacy Promise (Privacy P1, 9a002cf), as the site footer shows it. */}
          <PrivacyPromise compact />
          <span className="mt-2 block"><Link href="/terms" className="underline hover:text-forest-700">{t("auth.ui.terms")}</Link> · <Link href="/contact" className="underline hover:text-forest-700">{t("auth.ui.help")}</Link></span>
        </footer>
      </div>
      <div className="hidden lg:block"><div className="sticky top-0 h-screen"><HopePanel variant={variant} /></div></div>
      <div className="px-5 pb-8 sm:px-10 lg:hidden"><HopePanel variant={variant} compact /></div>
    </div>
  );
}

/** Patient / Doctor & staff: two real links (each to its own sign-in page), shown as a segmented control. */
function PortalSwitch({ current, label, patient, staff }: { current: "patient" | "staff"; label: string; patient: string; staff: string }) {
  const item = (href: string, on: boolean, text: string, id: string) => (
    <Link href={href} aria-current={on ? "page" : undefined} data-testid={`portal-${id}`}
      className={`flex min-h-11 flex-1 items-center justify-center rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest-700 ${on ? "bg-white text-forest-800 shadow-sm" : "text-charcoal-700 hover:text-forest-800"}`}>
      {text}
    </Link>
  );
  return (
    <nav aria-label={label} className="mb-8 flex gap-1 rounded-xl bg-ivory-200 p-1" data-testid="portal-switch">
      {item("/login", current === "patient", patient, "patient")}
      {item("/staff-login", current === "staff", staff, "staff")}
    </nav>
  );
}

/** AuthForm: the heading, a short description, an optional notice, then the form itself. */
export function AuthForm({ title, intro, notice, children, testid }: { title: string; intro?: React.ReactNode; notice?: React.ReactNode; children: React.ReactNode; testid?: string }) {
  return (
    <div className="space-y-6" data-testid={testid}>
      <div>
        <h1 className="font-serif text-4xl font-semibold leading-tight text-forest-800">{title}</h1>
        {intro && <p className="mt-2 text-charcoal-600">{intro}</p>}
      </div>
      {notice && <p className="rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800" role="status">{notice}</p>}
      {children}
    </div>
  );
}

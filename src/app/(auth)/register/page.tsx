import Link from "next/link";
import { RegisterForm } from "@/components/account-forms";
import { AuthForm, AuthLayout } from "@/components/auth/auth-layout";
import { getT } from "@/i18n/server";
import { addressCountries, regionsByCountry } from "@/lib/address-countries";
import { PrivacyPromise } from "@/components/privacy-note";
import { publicRegistrationOpen } from "@/lib/registration";

export async function generateMetadata() {
  return { title: (await getT())("auth.register.title") };
}

// Authentication redesign (24 Dec 2026): new layout and the three-step indicator. The form, its checks, the emailed
// code, the Patient ID and the linking of earlier guest bookings are unchanged (RegisterForm / registerPatient).
export default async function Register() {
  // Owner decision R-D6 (31 Dec 2026): while registration is closed the page explains invitations and shows no form.
  if (!publicRegistrationOpen()) return <RegistrationClosed />;
  const [t, countries, regions] = await Promise.all([getT(), addressCountries(), regionsByCountry()]);
  return (
    <AuthLayout wide>
      {/* Patient Registry SRS: three ways in – Register Now (this page), Log In, Continue as Guest. */}
      <nav aria-label={t("registry.access.label")} className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm" data-testid="access-options">
        <a href="#register" aria-current="page" className="rounded-full bg-forest-700 px-3 py-1.5 font-medium text-white">{t("registry.access.register")}</a>
        <Link href="/login" className="inline-flex min-h-11 items-center text-forest-700 underline">{t("auth.ui.reg.already")}</Link>
        <a href="#guest" className="inline-flex min-h-11 items-center text-forest-700 underline">{t("registry.access.guest")}</a>
      </nav>
      <div id="register">
        <AuthForm title={t("auth.ui.reg.heading")} intro={t("auth.ui.reg.intro")} testid="register-page">
          <PrivacyPromise />
          <RegisterForm countries={countries} regions={regions} />
        </AuthForm>
      </div>
      <div className="mt-8 border-t border-ivory-200 pt-5" id="guest" data-testid="guest-options">
        <p className="text-sm text-charcoal-700">{t("registry.access.guestLong")}</p>
        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm font-medium">
          <Link href="/appointments/book" className="inline-flex min-h-11 items-center text-forest-700 underline">{t("auth.login.bookAppointment")}</Link>
          <Link href="/contact" className="inline-flex min-h-11 items-center text-forest-700 underline">{t("registry.access.enquiry")}</Link>
          <Link href="/shop" className="inline-flex min-h-11 items-center text-forest-700 underline">{t("auth.login.shopGuest")}</Link>
          <Link href="/knowledge" className="inline-flex min-h-11 items-center text-forest-700 underline">{t("registry.access.browse")}</Link>
        </div>
        <p className="mt-2 text-xs text-charcoal-600">{t("auth.ui.reg.professional")} <Link href="/staff-login" className="underline">{t("auth.ui.reg.professionalLink")}</Link></p>
      </div>
    </AuthLayout>
  );
}

async function RegistrationClosed() {
  const t = await getT();
  return (
    <AuthLayout>
      <AuthForm title={t("auth.closed.title")} intro={t("auth.closed.text")} testid="registration-closed">
        <p className="text-sm text-charcoal-700">{t("auth.closed.invited")}</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/login" className="btn-primary min-h-11 justify-center">{t("auth.closed.login")}</Link>
          <Link href="/contact" className="btn-outline min-h-11 justify-center">{t("auth.closed.enquiry")}</Link>
        </div>
        <p className="text-xs text-charcoal-600">{t("auth.ui.reg.professional")} <Link href="/staff-login" className="underline">{t("auth.ui.reg.professionalLink")}</Link></p>
      </AuthForm>
    </AuthLayout>
  );
}

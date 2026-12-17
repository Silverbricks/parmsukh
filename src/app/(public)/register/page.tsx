import Link from "next/link";
import { RegisterForm } from "@/components/account-forms";
import { LanguageChoices } from "@/components/language-switcher";
import { getT } from "@/i18n/server";
import { addressCountries, regionsByCountry } from "@/lib/address-countries";
import { Rich } from "@/i18n/rich";
import { PrivacyPromise } from "@/components/privacy-note";

export async function generateMetadata() {
  return { title: (await getT())("auth.register.title") };
}

export default async function Register() {
  const [t, countries, regions] = await Promise.all([getT(), addressCountries(), regionsByCountry()]);
  return (
    <div className="container-p max-w-3xl py-12">
      {/* Patient Registry SRS: three ways in – Register Now (recommended), Log In, Continue as Guest. */}
      <nav aria-label={t("registry.access.label")} className="mb-6 grid gap-3 sm:grid-cols-3" data-testid="access-options">
        <a href="#register" className="card border-2 border-forest-600" aria-current="page">
          <div className="font-semibold text-forest-800">{t("registry.access.register")}</div>
          <p className="mt-1 text-xs text-charcoal-600">{t("registry.access.registerText")}</p>
        </a>
        <Link href="/login" className="card hover:shadow-md">
          <div className="font-semibold">{t("registry.access.login")}</div>
          <p className="mt-1 text-xs text-charcoal-600">{t("registry.access.loginText")}</p>
        </Link>
        <Link href="#guest" className="card hover:shadow-md">
          <div className="font-semibold">{t("registry.access.guest")}</div>
          <p className="mt-1 text-xs text-charcoal-600">{t("registry.access.guestText")}</p>
        </Link>
      </nav>
      <div className="card" id="register">
        <p className="text-xs font-semibold uppercase tracking-wide text-forest-700">{t("registry.form.secure")}</p>
        <h1 className="text-3xl font-semibold">{t("registry.form.heading")}</h1>
        <p className="mt-1 text-sm text-charcoal-500">{t("auth.register.intro")}</p>
        <div className="mt-4"><LanguageChoices testid="register-language" /></div>
        <div className="mt-4"><PrivacyPromise /></div>
        <div className="mt-6"><RegisterForm countries={countries} regions={regions} /></div>
        <p className="mt-6 text-sm"><Rich text={t("auth.register.already")} tags={{ link: (s) => <Link href="/login" className="font-medium text-forest-700 hover:underline">{s}</Link> }} /></p>
      </div>
      <div className="card mt-6 bg-ivory-100" id="guest" data-testid="guest-options">
        <h2 className="text-2xl font-semibold">{t("auth.login.guestTitle")}</h2>
        <p className="mt-1 text-sm text-charcoal-700">{t("registry.access.guestLong")}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/appointments/book" className="btn-primary">{t("auth.login.bookAppointment")}</Link>
          <Link href="/contact" className="btn-outline">{t("registry.access.enquiry")}</Link>
          <Link href="/shop" className="btn-outline">{t("auth.login.shopGuest")}</Link>
          <Link href="/knowledge" className="btn-ghost">{t("registry.access.browse")}</Link>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import { LoginForm } from "@/components/account-forms";
import { LanguageChoices } from "@/components/language-switcher";
import { getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";

export async function generateMetadata() {
  return { title: (await getT())("auth.login.title") };
}

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; verified?: string; reset?: string; confirm?: string; emailChanged?: string; activated?: string; method?: string }> }) {
  const { next, verified, reset, confirm, emailChanged, activated, method } = await searchParams;
  const t = await getT();
  const notice = activated ? t("users.link.activatedDone") : verified ? t("auth.login.verified")
    : reset ? (confirm ? t("auth.login.resetConfirm") : t("auth.login.reset"))
    : emailChanged ? t("auth.login.emailChanged") : null;
  return (
    <div className="container-p grid max-w-5xl gap-8 py-12 md:grid-cols-2">
      <div className="card">
        <h1 className="text-3xl font-semibold">{t("auth.login.heading")}</h1>
        <p className="mt-1 text-sm text-charcoal-500">{t("auth.login.intro")}</p>
        {notice && <p className="mt-4 rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800">{notice}</p>}
        <div className="mt-6"><LoginForm next={next ?? ""} method={method === "code" ? "code" : "password"} /></div>
        <p className="mt-6 text-sm"><Rich text={t("auth.login.newHere")} tags={{ link: (s) => <Link href="/register" className="font-medium text-forest-700 hover:underline">{s}</Link> }} /></p>
        <p className="mt-2 text-xs text-charcoal-500"><Rich text={t("auth.login.waiting")} tags={{ link: (s) => <Link href="/verify-email" className="underline">{s}</Link> }} /></p>
        <p className="mt-1 text-xs text-charcoal-500"><Rich text={t("auth.signin.contact")} tags={{ link: (s) => <Link href="/contact" className="underline">{s}</Link> }} /></p>
        <div className="mt-6 border-t border-ivory-200 pt-4"><LanguageChoices testid="login-language" /></div>
      </div>
      <div className="card bg-ivory-100">
        <h2 className="text-2xl font-semibold">{t("auth.login.guestTitle")}</h2>
        <p className="mt-1 text-sm text-charcoal-700">{t("auth.login.guestText")}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/appointments/book" className="btn-primary">{t("auth.login.bookAppointment")}</Link>
          <Link href="/shop" className="btn-outline">{t("auth.login.shopGuest")}</Link>
          <Link href="/orders/track" className="btn-ghost">{t("auth.login.trackOrder")}</Link>
        </div>
        <p className="mt-6 text-xs text-charcoal-500"><Rich text={t("auth.login.staff")} tags={{ link: (s) => <Link href="/staff-login" className="underline">{s}</Link> }} /></p>
      </div>
    </div>
  );
}

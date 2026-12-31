import Link from "next/link";
import { LoginForm } from "@/components/account-forms";
import { AuthForm, AuthLayout } from "@/components/auth/auth-layout";
import { getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";
import { publicRegistrationOpen } from "@/lib/registration";

export async function generateMetadata() {
  return { title: (await getT())("auth.login.title") };
}

// Authentication redesign (24 Dec 2026): new layout only. The sign-in itself (LoginForm: password or emailed code,
// remembered email, show/hide password) and every server action behind it are unchanged.
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; verified?: string; reset?: string; confirm?: string; emailChanged?: string; activated?: string; method?: string }> }) {
  const { next, verified, reset, confirm, emailChanged, activated, method } = await searchParams;
  const t = await getT();
  const notice = activated ? t("users.link.activatedDone") : verified ? t("auth.login.verified")
    : reset ? (confirm ? t("auth.login.resetConfirm") : t("auth.login.reset"))
    : emailChanged ? t("auth.login.emailChanged") : null;
  return (
    <AuthLayout portal="patient">
      <AuthForm title={t("auth.ui.login.heading")} intro={t("auth.ui.login.intro")} notice={notice} testid="login-page">
        <LoginForm next={next ?? ""} method={method === "code" ? "code" : "password"} />
        {publicRegistrationOpen() ? <div className="flex flex-col gap-3 rounded-xl border border-forest-100 bg-forest-50 p-5 sm:flex-row sm:items-center sm:justify-between" data-testid="create-account">
          <div>
            <p className="font-semibold text-forest-800">{t("auth.ui.login.newTitle")}</p>
            <p className="text-sm text-charcoal-600">{t("auth.ui.login.newText")}</p>
          </div>
          <Link href="/register" className="btn-outline min-h-11 shrink-0 justify-center">{t("auth.ui.login.create")}</Link>
        </div> : <p className="text-sm text-charcoal-700" data-testid="create-account-closed">{t("auth.closed.invited")}</p>}
        <p className="text-xs text-charcoal-600"><Rich text={t("auth.login.waiting")} tags={{ link: (s) => <Link href="/verify-email" className="underline">{s}</Link> }} /></p>
        <div className="border-t border-ivory-200 pt-5" data-testid="guest-options">
          <p className="text-sm text-charcoal-700">{t("auth.ui.login.guest")}</p>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm font-medium">
            <Link href="/appointments/book" className="inline-flex min-h-11 items-center text-forest-700 underline hover:text-forest-900">{t("auth.login.bookAppointment")}</Link>
            <Link href="/shop" className="inline-flex min-h-11 items-center text-forest-700 underline hover:text-forest-900">{t("auth.login.shopGuest")}</Link>
            <Link href="/orders/track" className="inline-flex min-h-11 items-center text-forest-700 underline hover:text-forest-900">{t("auth.login.trackOrder")}</Link>
          </div>
          <p className="mt-2 text-xs text-charcoal-600"><Rich text={t("auth.signin.contact")} tags={{ link: (s) => <Link href="/contact" className="underline">{s}</Link> }} /></p>
        </div>
      </AuthForm>
    </AuthLayout>
  );
}

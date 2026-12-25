import Link from "next/link";
import { AuthForm, AuthLayout } from "@/components/auth/auth-layout";
import { ForgotPasswordForm } from "@/components/account-forms";
import { getT } from "@/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("auth.forgot.title") };
}

export default async function Page() {
  const t = await getT();
  return (
    <AuthLayout>
      <AuthForm title={t("auth.forgot.heading")} intro={t("auth.forgot.intro")} testid="forgot-page">
        <ForgotPasswordForm />
        <p className="text-sm"><Link href="/login" className="inline-flex min-h-11 items-center text-forest-700 underline">{t("auth.backToLogin")}</Link></p>
      </AuthForm>
    </AuthLayout>
  );
}

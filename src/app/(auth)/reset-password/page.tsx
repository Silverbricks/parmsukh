import Link from "next/link";
import { AuthForm, AuthLayout } from "@/components/auth/auth-layout";
import { ResetPasswordForm } from "@/components/account-forms";
import { getT } from "@/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("auth.reset.title"), robots: { index: false, follow: false } };
}

/** Where the reset email's button leads: email, the 6-digit code and the new password. */
export default async function Page() {
  const t = await getT();
  return (
    <AuthLayout>
      <AuthForm title={t("auth.reset.title")} intro={t("auth.reset.codeIntro")} testid="reset-page">
        <ResetPasswordForm />
        <p className="text-sm"><Link href="/forgot-password" className="inline-flex min-h-11 items-center font-medium text-forest-700 underline">{t("auth.reset.newCode")}</Link></p>
      </AuthForm>
    </AuthLayout>
  );
}

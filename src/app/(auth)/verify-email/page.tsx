import Link from "next/link";
import { AuthForm, AuthLayout } from "@/components/auth/auth-layout";
import { ResendVerificationForm, VerifyCodeForm } from "@/components/account-forms";
import { getT } from "@/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("auth.verify.heading"), robots: { index: false, follow: false } };
}

/** Where the confirmation email's button leads: type in the email and the 6-digit code, or ask for a new code. */
export default async function Page({ searchParams }: { searchParams: Promise<{ practitioner?: string }> }) {
  const practitioner = (await searchParams).practitioner === "1";
  const t = await getT();
  return (
    <AuthLayout variant={practitioner ? "professional" : "patient"}>
      <AuthForm title={t("auth.verify.heading")} intro={t("auth.verify.codeIntro")} testid="verify-page">
        <VerifyCodeForm practitioner={practitioner} />
        <div className="space-y-2 border-t border-ivory-200 pt-4">
          <p className="text-sm text-charcoal-700">{t("auth.verify.resendIntro")}</p>
          <ResendVerificationForm practitioner={practitioner} />
        </div>
        <p className="text-sm"><Link href={practitioner ? "/staff-login" : "/login"} className="inline-flex min-h-11 items-center text-forest-700 underline">{t("auth.backToLogin")}</Link></p>
      </AuthForm>
    </AuthLayout>
  );
}

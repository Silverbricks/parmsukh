import Link from "next/link";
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
    <div className="container-p max-w-md py-12">
      <div className="card space-y-4">
        <h1 className="text-3xl font-semibold">{t("auth.verify.heading")}</h1>
        <p className="text-sm text-charcoal-700">{t("auth.verify.codeIntro")}</p>
        <VerifyCodeForm practitioner={practitioner} />
        <div className="space-y-2 border-t border-ivory-200 pt-4">
          <p className="text-sm text-charcoal-700">{t("auth.verify.resendIntro")}</p>
          <ResendVerificationForm practitioner={practitioner} />
        </div>
        <p className="text-sm"><Link href={practitioner ? "/staff-login" : "/login"} className="hover:underline">{t("auth.backToLogin")}</Link></p>
      </div>
    </div>
  );
}

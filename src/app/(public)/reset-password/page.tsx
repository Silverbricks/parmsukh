import Link from "next/link";
import { ResetPasswordForm } from "@/components/account-forms";
import { getT } from "@/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("auth.reset.title"), robots: { index: false, follow: false } };
}

/** Where the reset email's button leads: email, the 6-digit code and the new password. */
export default async function Page() {
  const t = await getT();
  return (
    <div className="container-p max-w-md py-12">
      <div className="card space-y-4">
        <h1 className="text-3xl font-semibold">{t("auth.reset.title")}</h1>
        <p className="text-sm text-charcoal-700">{t("auth.reset.codeIntro")}</p>
        <ResetPasswordForm />
        <p className="text-sm"><Link href="/forgot-password" className="font-medium text-forest-700 hover:underline">{t("auth.reset.newCode")}</Link></p>
      </div>
    </div>
  );
}

import Link from "next/link";
import { ForgotPasswordForm } from "@/components/account-forms";
import { getT } from "@/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("auth.forgot.title") };
}

export default async function Page() {
  const t = await getT();
  return (
    <div className="container-p max-w-md py-12">
      <div className="card space-y-4">
        <h1 className="text-3xl font-semibold">{t("auth.forgot.heading")}</h1>
        <p className="text-sm text-charcoal-700">{t("auth.forgot.intro")}</p>
        <ForgotPasswordForm />
        <p className="text-sm"><Link href="/login" className="hover:underline">{t("auth.backToLogin")}</Link></p>
      </div>
    </div>
  );
}

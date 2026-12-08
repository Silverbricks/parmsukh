import Link from "next/link";
import { ResendVerificationForm } from "@/components/account-forms";
import { getT } from "@/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("auth.verify.resendTitle") };
}

export default async function Page() {
  const t = await getT();
  return (
    <div className="container-p max-w-md py-12">
      <div className="card space-y-4">
        <h1 className="text-3xl font-semibold">{t("auth.verify.heading")}</h1>
        <p className="text-sm text-charcoal-700">{t("auth.verify.resendIntro")}</p>
        <ResendVerificationForm />
        <p className="text-sm"><Link href="/login" className="hover:underline">{t("auth.backToLogin")}</Link></p>
      </div>
    </div>
  );
}

import Link from "next/link";
import { checkToken, TOKEN_TTL_MIN } from "@/lib/tokens";
import { ConfirmLinkForm, ExpiredVerificationForm } from "@/components/account-forms";
import { getT } from "@/i18n/server";

// The token is in the URL: never send it to other sites as a referrer, never index the page.
export async function generateMetadata() {
  return { title: (await getT())("auth.verify.heading"), referrer: "no-referrer" as const, robots: { index: false, follow: false } };
}
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await getT();
  const c = await checkToken(token, "VERIFY_EMAIL");
  return (
    <div className="container-p max-w-md py-12">
      <div className="card space-y-4">
        <h1 className="text-3xl font-semibold">{t("auth.verify.heading")}</h1>
        {c.ok ? (
          <>
            <p className="text-sm text-charcoal-700">{t("auth.verify.intro")}</p>
            <ConfirmLinkForm token={token} kind="verify" />
          </>
        ) : (
          <>
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{t(`auth.tokenError.${c.reason}`, { minutes: TOKEN_TTL_MIN })}</p>
            {c.reason !== "invalid" && <ExpiredVerificationForm token={token} />}
            <p className="text-sm"><Link href="/verify-email" className="font-medium text-forest-700 hover:underline">{t("auth.verify.sendNew")}</Link> · <Link href="/login" className="hover:underline">{t("auth.logIn")}</Link></p>
          </>
        )}
      </div>
    </div>
  );
}

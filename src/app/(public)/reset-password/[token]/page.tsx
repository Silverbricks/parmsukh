import Link from "next/link";
import { checkToken, TOKEN_TTL_MIN } from "@/lib/tokens";
import { ResetPasswordForm } from "@/components/account-forms";
import { getT } from "@/i18n/server";

// The token is in the URL: never send it to other sites as a referrer, never index the page.
export async function generateMetadata() {
  return { title: (await getT())("auth.reset.title"), referrer: "no-referrer" as const, robots: { index: false, follow: false } };
}
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await getT();
  const c = await checkToken(token, "RESET_PASSWORD");
  return (
    <div className="container-p max-w-md py-12">
      <div className="card space-y-4">
        <h1 className="text-3xl font-semibold">{t("auth.reset.title")}</h1>
        {c.ok ? (
          <>
            <p className="text-sm text-charcoal-700">{t("auth.reset.intro", { email: c.token.email })}</p>
            <ResetPasswordForm token={token} />
          </>
        ) : (
          <>
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{t(`auth.tokenError.${c.reason}`, { minutes: TOKEN_TTL_MIN })}</p>
            <p className="text-sm"><Link href="/forgot-password" className="font-medium text-forest-700 hover:underline">{t("auth.reset.newLink")}</Link></p>
          </>
        )}
      </div>
    </div>
  );
}

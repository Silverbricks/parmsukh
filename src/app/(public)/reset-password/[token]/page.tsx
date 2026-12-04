import Link from "next/link";
import { checkToken, TOKEN_ERRORS } from "@/lib/tokens";
import { ResetPasswordForm } from "@/components/account-forms";

// The token is in the URL: never send it to other sites as a referrer, never index the page.
export const metadata = { title: "Choose a new password", referrer: "no-referrer", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const c = await checkToken(token, "RESET_PASSWORD");
  return (
    <div className="container-p max-w-md py-12">
      <div className="card space-y-4">
        <h1 className="text-3xl font-semibold">Choose a new password</h1>
        {c.ok ? (
          <>
            <p className="text-sm text-charcoal-700">Choose a new password for {c.token.email}. All devices will be signed out.</p>
            <ResetPasswordForm token={token} />
          </>
        ) : (
          <>
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{TOKEN_ERRORS[c.reason]}</p>
            <p className="text-sm"><Link href="/forgot-password" className="font-medium text-forest-700 hover:underline">Request a new reset link</Link></p>
          </>
        )}
      </div>
    </div>
  );
}

import Link from "next/link";
import { checkToken, TOKEN_ERRORS } from "@/lib/tokens";
import { ConfirmLinkForm, ExpiredVerificationForm } from "@/components/account-forms";

// The token is in the URL: never send it to other sites as a referrer, never index the page.
export const metadata = { title: "Confirm your email", referrer: "no-referrer", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const c = await checkToken(token, "VERIFY_EMAIL");
  return (
    <div className="container-p max-w-md py-12">
      <div className="card space-y-4">
        <h1 className="text-3xl font-semibold">Confirm your email</h1>
        {c.ok ? (
          <>
            <p className="text-sm text-charcoal-700">Confirm this email address to activate your PARMSUKH patient account.</p>
            <ConfirmLinkForm token={token} kind="verify" />
          </>
        ) : (
          <>
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{TOKEN_ERRORS[c.reason]}</p>
            {c.reason !== "invalid" && <ExpiredVerificationForm token={token} />}
            <p className="text-sm"><Link href="/verify-email" className="font-medium text-forest-700 hover:underline">Send a new confirmation link</Link> · <Link href="/login" className="hover:underline">Log in</Link></p>
          </>
        )}
      </div>
    </div>
  );
}

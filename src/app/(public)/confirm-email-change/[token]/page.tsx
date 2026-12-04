import Link from "next/link";
import { checkToken, TOKEN_ERRORS } from "@/lib/tokens";
import { ConfirmLinkForm } from "@/components/account-forms";

// The token is in the URL: never send it to other sites as a referrer, never index the page.
export const metadata = { title: "Confirm new email", referrer: "no-referrer", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const c = await checkToken(token, "CHANGE_EMAIL");
  return (
    <div className="container-p max-w-md py-12">
      <div className="card space-y-4">
        <h1 className="text-3xl font-semibold">Confirm new email</h1>
        {c.ok ? (
          <>
            <p className="text-sm text-charcoal-700">Use {c.token.email} as the email address for your PARMSUKH patient account?</p>
            <ConfirmLinkForm token={token} kind="email-change" />
          </>
        ) : (
          <>
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{TOKEN_ERRORS[c.reason]}</p>
            <p className="text-sm">You can request a new link from <Link href="/dashboard/profile" className="font-medium text-forest-700 hover:underline">your profile</Link>.</p>
          </>
        )}
      </div>
    </div>
  );
}

import Link from "next/link";
import { ForgotPasswordForm } from "@/components/account-forms";

export const metadata = { title: "Forgot password" };

export default function Page() {
  return (
    <div className="container-p max-w-md py-12">
      <div className="card space-y-4">
        <h1 className="text-3xl font-semibold">Forgot your password?</h1>
        <p className="text-sm text-charcoal-700">Enter your account&apos;s email address. We&apos;ll send a link to choose a new password; it works once and expires after 30 minutes.</p>
        <ForgotPasswordForm />
        <p className="text-sm"><Link href="/login" className="hover:underline">Back to login</Link></p>
      </div>
    </div>
  );
}

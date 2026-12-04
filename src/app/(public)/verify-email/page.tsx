import Link from "next/link";
import { ResendVerificationForm } from "@/components/account-forms";

export const metadata = { title: "Resend confirmation email" };

export default function Page() {
  return (
    <div className="container-p max-w-md py-12">
      <div className="card space-y-4">
        <h1 className="text-3xl font-semibold">Confirm your email</h1>
        <p className="text-sm text-charcoal-700">Enter the email address you registered with and we&apos;ll send a new confirmation link. Links work once and expire after 30 minutes.</p>
        <ResendVerificationForm />
        <p className="text-sm"><Link href="/login" className="hover:underline">Back to login</Link></p>
      </div>
    </div>
  );
}

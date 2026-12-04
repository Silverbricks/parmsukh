import Link from "next/link";
import { LoginForm } from "@/components/account-forms";

export const metadata = { title: "Patient Login" };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; verified?: string; reset?: string; confirm?: string; emailChanged?: string }> }) {
  const { next, verified, reset, confirm, emailChanged } = await searchParams;
  const notice = verified ? "Your email address is confirmed. You can now log in."
    : reset ? (confirm ? "Your password has been changed. Please confirm your email address using the link we sent when you registered (or resend it below) before logging in." : "Your password has been changed and all devices were signed out. Please log in with your new password.")
    : emailChanged ? "Your email address has been changed. Please log in with your new email address." : null;
  return (
    <div className="container-p grid max-w-5xl gap-8 py-12 md:grid-cols-2">
      <div className="card">
        <h1 className="text-3xl font-semibold">Patient login</h1>
        <p className="mt-1 text-sm text-charcoal-500">Log in with your email address and password.</p>
        {notice && <p className="mt-4 rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800">{notice}</p>}
        <div className="mt-6"><LoginForm next={next ?? ""} /></div>
        <p className="mt-6 text-sm">New to PARMSUKH? <Link href="/register" className="font-medium text-forest-700 hover:underline">Create a patient account</Link></p>
        <p className="mt-2 text-xs text-charcoal-500">Used to log in with a code? Use <Link href="/forgot-password" className="underline">Forgot password</Link> to set a password – your records stay as they are.</p>
        <p className="mt-1 text-xs text-charcoal-500">Waiting for a confirmation email? <Link href="/verify-email" className="underline">Resend it</Link>.</p>
      </div>
      <div className="card bg-ivory-100">
        <h2 className="text-2xl font-semibold">Continue as guest</h2>
        <p className="mt-1 text-sm text-charcoal-700">You don't need an account to book a consultation or buy products. You can create an account later with the same email address and your bookings and orders will be linked automatically.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/book-consultation" className="btn-primary">Book consultation</Link>
          <Link href="/store" className="btn-outline">Shop as guest</Link>
          <Link href="/track-order" className="btn-ghost">Track an order</Link>
        </div>
        <p className="mt-6 text-xs text-charcoal-500">Doctor or staff member? <Link href="/staff-login" className="underline">Staff login</Link></p>
      </div>
    </div>
  );
}

import Link from "next/link";

export const metadata = { title: "Physiotherapy appointments" };

/** SRS v1.3 §2: physiotherapy is appointment booking only. */
export default function Physiotherapy() {
  return (
    <div className="container-p max-w-3xl py-12">
      <h1 className="text-4xl font-semibold">Physiotherapy appointments</h1>
      <p className="mt-4 text-charcoal-700">Find a physiotherapist whose qualifications and professional registration PARMSUKH has checked, see where and when they work, and book an appointment online. You can reschedule or cancel from your dashboard and we email you a reminder the day before.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/practitioners?type=PHYSIOTHERAPY" className="btn-primary">Find a physiotherapist</Link>
        <Link href="/book?system=PHYSIOTHERAPY" className="btn-outline">Book an appointment</Link>
      </div>
      <div className="mt-8 rounded-xl bg-ivory-100 p-5 text-sm text-charcoal-700">
        <h2 className="font-semibold">What PARMSUKH does and does not do</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>We connect you with verified physiotherapists and manage the booking.</li>
          <li>We do not assess, diagnose or recommend treatment or exercises, and we keep no treatment records. That happens between you and your physiotherapist.</li>
          <li>For sudden severe pain, an injury after a fall or accident, numbness, or loss of bladder or bowel control, get urgent medical help. In an emergency call 112.</li>
        </ul>
      </div>
      <p className="mt-8 text-sm">Are you a physiotherapist? <Link href="/practitioner-signup?type=PHYSIOTHERAPY" className="text-forest-700 underline">Register to offer appointments</Link>.</p>
    </div>
  );
}

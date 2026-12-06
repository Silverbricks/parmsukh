import Link from "next/link";
import { CircleHelp } from "lucide-react";

export const metadata = {
  title: "Frequently asked questions",
  description: "Answers about PARMSUKH: what we offer, booking appointments, health information, orders, accounts and privacy.",
};

const FAQS: { q: string; a: React.ReactNode }[] = [
  { q: "What is PARMSUKH?", a: <>A natural healthcare and wellness platform: reviewed health information, appointments with verified Homoeopathy, Ayurveda and natural wellness practitioners and physiotherapists, and a store for approved natural products and everyday non-prescription equipment.</> },
  { q: "Can PARMSUKH diagnose me or prescribe medicine?", a: <>No. PARMSUKH does not diagnose, prescribe or sell prescription medicines. Our health information is general education. If you are unwell, see a doctor; in an emergency call <b>112</b>.</> },
  { q: "Should I stop my current treatment?", a: <>No. Keep taking anything your doctor has prescribed. Complementary therapies must not replace or delay necessary medical treatment – tell your doctor about any natural products you use.</> },
  { q: "How do I book an appointment?", a: <>Choose a practitioner on <Link href="/practitioners" className="underline">Find a practitioner</Link> or go straight to <Link href="/book" className="underline">Book Appointment</Link>. You can book for yourself or a family member in your account.</> },
  { q: "How are practitioners checked?", a: <>Our team checks each practitioner&apos;s qualification and registration documents before they can be booked. See our <Link href="/about#practitioners" className="underline">practitioner standards</Link>.</> },
  { q: "What do the evidence labels mean?", a: <>They tell you whether a use is supported by good studies, has limited evidence, or is based on traditional use only. See <Link href="/about#evidence" className="underline">evidence labels explained</Link>.</> },
  { q: "Do I need an account to read health information?", a: <>No. You can read health condition pages and the library, and use health guidance, without signing in. An account is needed to book appointments and see your orders.</> },
  { q: "How do I track my order?", a: <>Use <Link href="/track-order" className="underline">Track an order</Link> with your order number, or sign in and open My Orders.</> },
  { q: "Who can see my information?", a: <>Only the staff who need it to help you, and the practitioner you book (for that booking only). We do not sell your information or use advertising trackers. Read the <Link href="/privacy-centre" className="underline">Privacy Centre</Link>.</> },
  { q: "How do I ask a question?", a: <>Use <Link href="/ask" className="underline">Ask PARMSUKH</Link> for questions about bookings, orders and accounts. Please don&apos;t include medical details.</> },
];

export default function Faqs() {
  return (
    <div className="container-p max-w-3xl py-12">
      <h1 className="flex items-center gap-3 text-4xl font-semibold"><CircleHelp size={34} aria-hidden="true" className="text-forest-600" />Frequently asked questions</h1>
      <div className="mt-8 space-y-3" data-testid="faq-list">
        {FAQS.map((f) => (
          <details key={f.q} className="card group">
            <summary className="cursor-pointer list-none font-semibold text-forest-800 [&::-webkit-details-marker]:hidden">{f.q}</summary>
            <div className="mt-2 text-sm leading-relaxed text-charcoal-700">{f.a}</div>
          </details>
        ))}
      </div>
    </div>
  );
}

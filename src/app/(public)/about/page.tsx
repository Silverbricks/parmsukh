import Link from "next/link";
import { BadgeCheck, Scale, ShieldCheck } from "lucide-react";
import { CLINIC } from "@/lib/constants";
import { EVIDENCE_LABELS } from "@/lib/library";

export const metadata = {
  title: "About PARMSUKH",
  description: "Who we are, how we review health information and label the evidence, and the standards practitioners must meet before they can be booked.",
};

export default function About() {
  return (
    <div className="container-p max-w-3xl py-12">
      <h1 className="text-4xl font-semibold">About PARMSUKH</h1>
      <p className="mt-4 text-charcoal-700">
        PARMSUKH is a natural healthcare and wellness platform based on {CLINIC.address}. It brings together Homoeopathy, Ayurveda, herbal and natural wellness
        education, a store for approved natural products and everyday non-prescription equipment, and appointment booking with verified natural healthcare practitioners and physiotherapists.
      </p>

      <h2 id="our-approach" className="mt-10 flex scroll-mt-40 items-center gap-2 text-2xl font-semibold"><ShieldCheck className="text-forest-600" aria-hidden="true" />Our approach</h2>
      <ul className="mt-3 list-disc space-y-2 pl-6 text-charcoal-700">
        <li>Every practitioner's qualifications and registration are checked before they can be booked.</li>
        <li>Library articles and health condition pages carry an evidence label and are approved by a second person before publication. Condition pages are reviewed again at least every 24 months.</li>
        <li>Health information never names a remedy or dose for you, never claims a cure, and condition pages do not link to products.</li>
        <li>Every product is reviewed before sale; prescription-only products are never sold.</li>
        <li>Health guidance screens for emergencies first and never diagnoses or prescribes.</li>
      </ul>

      <h2 id="evidence" className="mt-10 flex scroll-mt-40 items-center gap-2 text-2xl font-semibold"><Scale className="text-forest-600" aria-hidden="true" />Treatment information and evidence</h2>
      <p className="mt-3 text-charcoal-700">Traditional use is not the same as scientific evidence. Every article and condition page tells you which of these applies:</p>
      <dl className="mt-4 space-y-3" data-testid="evidence-labels">
        {Object.values(EVIDENCE_LABELS).map((e) => (
          <div key={e.title} className="rounded-lg border border-ivory-200 bg-white p-4">
            <dt className="font-semibold text-forest-800">{e.title}</dt>
            <dd className="mt-1 text-sm text-charcoal-700">{e.text}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-charcoal-600">Complementary therapies must not replace or delay necessary medical treatment. Keep taking anything your doctor has prescribed, and tell your doctor about any natural products you use.</p>

      <h2 id="practitioners" className="mt-10 flex scroll-mt-40 items-center gap-2 text-2xl font-semibold"><BadgeCheck className="text-forest-600" aria-hidden="true" />Practitioner standards</h2>
      <ul className="mt-3 list-disc space-y-2 pl-6 text-charcoal-700">
        <li>Practitioners register as natural healthcare practitioners (Homoeopathy, Ayurveda, herbal or natural wellness) or physiotherapists.</li>
        <li>Our team checks their qualification and professional registration documents. Nobody can be booked until this is done, and an approval can be withdrawn.</li>
        <li>PARMSUKH arranges appointments only. Practitioners see the bookings made with them – who is attending, when and where, and your booking note – and nothing else about you.</li>
        <li>Practitioners do not prescribe or sell prescription medicines through PARMSUKH.</li>
      </ul>
      <Link href="/practitioner-signup" className="mt-3 inline-block text-sm text-forest-700 underline">Join as a practitioner</Link>

      <p className="mt-10 rounded-lg bg-ivory-100 p-4 text-sm text-charcoal-700">
        PARMSUKH is not a modern medicine or prescription service. It does not diagnose, prescribe or guarantee outcomes. Please continue any treatment prescribed by your doctor and seek medical assessment where appropriate.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/book" className="btn-primary">Book an appointment</Link>
        <Link href="/privacy-centre" className="btn-outline"><ShieldCheck size={18} aria-hidden="true" />Privacy Centre</Link>
      </div>
    </div>
  );
}

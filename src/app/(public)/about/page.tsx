import Link from "next/link";
import { CLINIC } from "@/lib/constants";

export const metadata = { title: "About PARMSUKH" };

export default function About() {
  return (
    <div className="container-p max-w-3xl py-12">
      <h1 className="text-4xl font-semibold">About PARMSUKH</h1>
      <p className="mt-4 text-charcoal-700">
        PARMSUKH is a natural healthcare and wellness platform based on {CLINIC.address}. It brings together Homoeopathy, Ayurveda, herbal and natural wellness
        education, a store for approved natural products and everyday non-prescription equipment, and appointment booking with verified natural healthcare practitioners and physiotherapists.
      </p>
      <h2 className="mt-8 text-2xl font-semibold">Our approach</h2>
      <ul className="mt-3 list-disc space-y-2 pl-6 text-charcoal-700">
        <li>Every practitioner's qualifications and registration are checked before they can be booked.</li>
        <li>Library content carries an evidence label and is reviewed by a second person before publication.</li>
        <li>Every product is reviewed before sale; prescription-only products are never sold.</li>
        <li>Health guidance screens for emergencies first and never diagnoses or prescribes.</li>
      </ul>
      <p className="mt-8 rounded-lg bg-ivory-100 p-4 text-sm text-charcoal-700">
        PARMSUKH is not a modern medicine or prescription service. It does not diagnose, prescribe or guarantee outcomes. Please continue any treatment prescribed by your doctor and seek medical assessment where appropriate.
      </p>
      <Link href="/book" className="btn-primary mt-8">Book an appointment</Link>
    </div>
  );
}

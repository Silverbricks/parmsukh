import { PractitionerSignupForm } from "./form";

export const metadata = { title: "Register as a practitioner" };

export default async function PractitionerSignup({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  return (
    <div className="container-p max-w-2xl py-12">
      <h1 className="text-4xl font-semibold">Register as a practitioner</h1>
      <p className="mt-2 text-sm text-charcoal-700">For Homoeopathy, Ayurveda, herbal and natural wellness practitioners, and physiotherapists. After you confirm your email you complete your profile, add your clinic locations and availability, and upload your qualification and registration certificates. Patients can book you once PARMSUKH has verified them.</p>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-charcoal-700">
        <li>PARMSUKH is a booking platform. It keeps no clinical records and does not handle prescriptions.</li>
        <li>Physiotherapy on PARMSUKH is appointment booking only.</li>
        <li>Modern / conventional medicine services are not offered on PARMSUKH.</li>
      </ul>
      <div className="card mt-6"><PractitionerSignupForm type={type === "PHYSIOTHERAPY" ? "PHYSIOTHERAPY" : type === "NATURAL" ? "NATURAL" : ""} /></div>
    </div>
  );
}

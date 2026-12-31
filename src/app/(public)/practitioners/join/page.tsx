import { PractitionerSignupForm } from "./form";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { publicRegistrationOpen } from "@/lib/registration";

export async function generateMetadata() {
  return { title: (await getT())("signup.title") };
}

export default async function PractitionerSignup({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const t = await getT();
  // Owner decision R-D6 (31 Dec 2026): no public practitioner sign-up or document upload while registration is closed.
  if (!publicRegistrationOpen()) {
    return (
      <div className="container-p max-w-2xl py-12" data-testid="practitioner-signup-closed">
        <h1 className="text-4xl font-semibold">{t("auth.closed.pracTitle")}</h1>
        <p className="mt-3 text-charcoal-700">{t("auth.closed.pracText")}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/contact" className="btn-primary min-h-11 justify-center">{t("auth.closed.pracEnquiry")}</Link>
          <Link href="/staff-login" className="btn-outline min-h-11 justify-center">{t("auth.ui.reg.professionalLink")}</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="container-p max-w-2xl py-12">
      <h1 className="text-4xl font-semibold">{t("signup.title")}</h1>
      <p className="mt-2 text-sm text-charcoal-700">{t("signup.intro")}</p>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-charcoal-700">
        <li>{t("signup.point1")}</li>
        <li>{t("signup.point2")}</li>
        <li>{t("signup.point3")}</li>
      </ul>
      <div className="card mt-6"><PractitionerSignupForm type={type === "PHYSIOTHERAPY" ? "PHYSIOTHERAPY" : type === "NATURAL" ? "NATURAL" : ""} /></div>
    </div>
  );
}

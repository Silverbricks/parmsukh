import { PractitionerSignupForm } from "./form";
import { getT } from "@/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("signup.title") };
}

export default async function PractitionerSignup({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const t = await getT();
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

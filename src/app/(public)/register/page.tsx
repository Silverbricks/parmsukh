import Link from "next/link";
import { RegisterForm } from "@/components/account-forms";
import { LanguageChoices } from "@/components/language-switcher";
import { getT } from "@/i18n/server";
import { emergencyCountries } from "@/lib/emergency";
import { regionsByCountry } from "@/components/emergency/card";
import { Rich } from "@/i18n/rich";

export async function generateMetadata() {
  return { title: (await getT())("auth.register.title") };
}

export default async function Register() {
  const [t, countries, regions] = await Promise.all([getT(), emergencyCountries(), regionsByCountry()]);
  return (
    <div className="container-p max-w-2xl py-12">
      <div className="card">
        <h1 className="text-3xl font-semibold">{t("auth.register.heading")}</h1>
        <p className="mt-1 text-sm text-charcoal-500">{t("auth.register.intro")}</p>
        <div className="mt-4"><LanguageChoices testid="register-language" /></div>
        <div className="mt-6"><RegisterForm countries={countries} regions={regions} /></div>
        <p className="mt-6 text-sm"><Rich text={t("auth.register.already")} tags={{ link: (s) => <Link href="/login" className="font-medium text-forest-700 hover:underline">{s}</Link> }} /></p>
      </div>
    </div>
  );
}

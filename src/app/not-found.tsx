import Link from "next/link";
import { getT } from "@/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("common.notFoundTitle"), robots: { index: false } };
}

export default async function NotFound() {
  const t = await getT();
  return (
    <div className="container-p max-w-2xl py-20 text-center" data-testid="not-found">
      <h1 className="text-4xl font-semibold">{t("common.notFoundTitle")}</h1>
      <p className="mt-3 text-charcoal-600">{t("common.notFoundText")}</p>
      <Link href="/" className="btn-primary mt-6 inline-block">{t("common.goHome")}</Link>
    </div>
  );
}

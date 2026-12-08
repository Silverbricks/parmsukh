import Link from "next/link";
import { getT } from "@/i18n/server";

/** Shown when a country switch turns a public module off (SRS v1.3 §12). Callers pass a translated title and "what". */
export async function FeatureOff({ title, what }: { title: string; what: string }) {
  const t = await getT();
  return (
    <div className="container-p max-w-2xl py-16 text-center" data-testid="feature-off">
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="mt-3 text-charcoal-600">{t("home.featureOff.unavailable", { what })}</p>
      <Link href="/" className="btn-outline mt-6 inline-block">{t("home.featureOff.back")}</Link>
    </div>
  );
}

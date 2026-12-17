import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { CheckoutForm } from "./form";
import { getT } from "@/i18n/server";
import { codRules } from "@/lib/payment-options";
import { publishedPolicies } from "@/lib/policies";
import { onlineProviderFor } from "@/lib/payments/service";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return { title: (await getT())("cart.checkout") };
}

export default async function Checkout({ searchParams }: { searchParams: Promise<{ coupon?: string }> }) {
  const { coupon } = await searchParams;
  const t = await getT();
  const s = await getSession();
  let profile = null;
  if (s?.role === "PATIENT") {
    const p = await db.patient.findUnique({ where: { userId: s.uid } });
    const addr = await db.address.findFirst({ where: { userId: s.uid }, orderBy: { isDefault: "desc" } });
    if (p) profile = {
      name: addr?.name ?? `${p.firstName} ${p.lastName}`.trim(), mobile: addr?.mobile ?? p.mobile, email: p.email ?? "",
      line1: addr?.line1 ?? p.address ?? "", line2: addr?.line2 ?? "", city: addr?.city ?? p.city ?? "", state: addr?.state ?? p.state ?? "", pinCode: addr?.pinCode ?? p.pinCode ?? "",
    };
  }
  const [cod, policies, provider] = await Promise.all([codRules(), publishedPolicies(), onlineProviderFor()]);
  const online = provider ? { test: provider.mode === "TEST" } : null;
  return (
    <div className="container-p max-w-5xl py-10">
      <h1 className="text-4xl font-semibold">{t("cart.checkout")}</h1>
      <p className="mt-1 text-sm text-charcoal-500">{profile ? t("cart.signedIn") : t("cart.guest")}</p>
      <div className="mt-6"><CheckoutForm profile={profile} coupon={coupon ?? ""} cod={cod} policies={policies} online={online} /></div>
    </div>
  );
}

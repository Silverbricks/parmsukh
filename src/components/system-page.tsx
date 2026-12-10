import Link from "next/link";
import { listProducts } from "@/lib/store";
import { getT } from "@/i18n/server";
import { ProductCard } from "./product-card";

/** Shared page for a treatment system. All text comes from systems.<SYSTEM>.* and systems.disclaimer. */
export async function SystemPage({ system, children }: { system: "AYURVEDA" | "HOMOEOPATHY"; children?: React.ReactNode }) {
  const [t, products] = await Promise.all([getT(), listProducts({ system }).then((p) => p.slice(0, 4))]);
  const k = (key: string) => t(`systems.${system}.${key}`);
  const points = [k("p1"), k("p2"), k("p3")];
  return (
    <div className="container-p py-12">
      <h1 className="text-4xl font-semibold">{k("title")}</h1>
      <p className="mt-4 max-w-3xl text-charcoal-700">{k("intro")}</p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {points.map((p) => <div key={p} className="card text-sm text-charcoal-700">{p}</div>)}
      </div>
      <div className="mt-8 flex gap-3">
        <Link href={`/book?system=${system}`} className="btn-primary">{k("book")}</Link>
        <Link href={`/library?system=${system}`} className="btn-outline">{k("library")}</Link>
        <Link href={`/store?system=${system}`} className="btn-outline">{k("browse")}</Link>
      </div>
      <p className="mt-6 max-w-3xl text-xs text-charcoal-500">{t("systems.disclaimer")}</p>
      {children}
      {products.length > 0 && (
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} p={p} inStock={p.stock > 0} />)}
        </div>
      )}
    </div>
  );
}

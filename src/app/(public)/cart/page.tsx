"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart";
import { quoteCart } from "@/app/actions/store";
import { useT } from "@/i18n/client";

type Quote = Awaited<ReturnType<typeof quoteCart>>;
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export default function CartPage() {
  const t = useT();
  const cart = useCart();
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState("");
  const [q, setQ] = useState<Quote | null>(null);

  useEffect(() => {
    let live = true;
    quoteCart(cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity })), applied).then((r) => live && setQ(r));
    return () => { live = false; };
  }, [cart.items, applied]);

  if (!cart.items.length) {
    return (
      <div className="container-p max-w-3xl py-16 text-center">
        <h1 className="text-4xl font-semibold">{t("cart.empty")}</h1>
        <Link href="/shop" className="btn-primary mt-6">{t("cart.browse")}</Link>
      </div>
    );
  }
  return (
    <div className="container-p grid gap-8 py-10 lg:grid-cols-[1fr_360px]">
      <div>
        <h1 className="text-4xl font-semibold">{t("cart.title")}</h1>
        <div className="card mt-6 divide-y divide-ivory-200 p-0">
          {cart.items.map((i) => {
            const live = q?.items.find((x) => x.productId === i.productId);
            return (
              <div key={i.productId} className="flex flex-wrap items-center gap-4 p-4">
                <div className="flex-1">
                  <Link href={`/shop/products/${i.slug}`} className="font-medium hover:text-forest-700">{live?.name ?? i.name}</Link>
                  <div className="text-sm"><b>{inr(live?.price ?? i.price)}</b> <span className="text-xs text-charcoal-500 line-through">{inr(live?.mrp ?? i.mrp)}</span></div>
                  {q && !live && <div className="text-xs text-red-700">{t("cart.unavailable")}</div>}
                  {live && live.quantity > live.stock && <div className="text-xs text-red-700">{t("cart.onlyInStock", { count: live.stock })}</div>}
                </div>
                <div className="flex items-center rounded-lg border border-stone-300">
                  <button className="px-3 py-1" aria-label={t("cart.decrease")} onClick={() => cart.setQty(i.productId, i.quantity - 1)}>−</button>
                  <span className="w-8 text-center text-sm">{i.quantity}</span>
                  <button className="px-3 py-1" aria-label={t("cart.increase")} onClick={() => cart.setQty(i.productId, i.quantity + 1)}>+</button>
                </div>
                <div className="w-20 text-right font-medium">{inr((live?.price ?? i.price) * i.quantity)}</div>
                <button className="text-xs text-red-700 hover:underline" onClick={() => cart.remove(i.productId)}>{t("cart.remove")}</button>
              </div>
            );
          })}
        </div>
      </div>
      <aside className="card h-fit space-y-3 text-sm lg:mt-16">
        <div className="flex gap-2">
          <input className="input" placeholder={t("cart.coupon")} aria-label={t("cart.coupon")} value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} />
          <button className="btn-outline" onClick={() => setApplied(coupon)}>{t("cart.apply")}</button>
        </div>
        {applied && q && !q.coupon && <p className="text-xs text-red-700">{t("cart.couponInvalid")}</p>}
        {q && (
          <>
            <div className="flex justify-between"><span>{t("cart.mrpTotal")}</span><span>{inr(q.mrpTotal)}</span></div>
            <div className="flex justify-between"><span>{t("cart.subtotal")}</span><span>{inr(q.subtotal)}</span></div>
            {q.discount > 0 && <div className="flex justify-between text-forest-700"><span>{t("cart.couponApplied", { code: q.coupon ?? "" })}</span><span>−{inr(q.discount)}</span></div>}
            <div className="flex justify-between"><span>{t("cart.delivery")}</span><span>{q.shipping ? inr(q.shipping) : t("cart.free")}</span></div>
            <div className="flex justify-between text-xs text-charcoal-500"><span>{t("cart.includesGst")}</span><span>{inr(q.tax)}</span></div>
            <div className="flex justify-between border-t border-ivory-200 pt-3 text-base font-semibold"><span>{t("cart.totalPayable")}</span><span>{inr(q.total)}</span></div>
            {q.savings > 0 && <div className="rounded bg-forest-50 px-3 py-2 text-forest-800">{t("cart.youSave", { amount: inr(q.savings) })}</div>}
            {q.hasRestricted && !q.loggedIn && (
              <p className="rounded bg-red-50 px-3 py-2 text-xs text-red-800">{t("cart.restricted")}</p>
            )}
          </>
        )}
        <Link href={`/checkout${applied ? `?coupon=${encodeURIComponent(applied)}` : ""}`} className="btn-primary w-full">{t("cart.checkout")}</Link>
        <Link href="/shop" className="btn-ghost w-full">{t("cart.continue")}</Link>
      </aside>
    </div>
  );
}

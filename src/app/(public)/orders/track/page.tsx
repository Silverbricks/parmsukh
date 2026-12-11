"use client";
import { useState, useTransition } from "react";
import { requestTrackOtp, trackOrder } from "@/app/actions/store";
import { Badge } from "@/components/ui";
import { useLocale, useT } from "@/i18n/client";
import { LOCALES } from "@/i18n/config";

type Result = Awaited<ReturnType<typeof trackOrder>>;

export default function TrackOrder() {
  const t = useT();
  const intl = LOCALES[useLocale()].intl;
  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const [err, setErr] = useState<string>();
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [devOtp, setDevOtp] = useState<string>();
  const [res, setRes] = useState<Result | null>(null);
  const [pending, start] = useTransition();

  return (
    <div className="container-p max-w-xl py-12">
      <h1 className="text-4xl font-semibold">{t("cart.track.title")}</h1>
      <p className="mt-1 text-sm text-charcoal-500">{t("cart.track.intro")}</p>
      <div className="card mt-6 space-y-4">
        <label className="block"><span className="label">{t("cart.track.number")}</span><input className="input" value={number} onChange={(e) => setNumber(e.target.value)} aria-describedby="track-hint" /><span id="track-hint" className="mt-1 block text-xs text-charcoal-500">{t("cart.track.numberHint")}</span></label>
        <label className="block"><span className="label">{t("cart.track.email")}</span><input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        {!sent ? (
          <button className="btn-primary" disabled={pending || !number || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())}
            onClick={() => start(async () => { const r = await requestTrackOtp(number, email); if (r.ok) { setErr(undefined); setSent(true); setDevOtp(r.devOtp); } else setErr(r.error); })}>{t("cart.track.sendCode")}</button>
        ) : (
          <>
            <p className="text-xs text-charcoal-500">{t("cart.track.sent")}</p>
            {devOtp && <p className="rounded bg-amber-50 px-2 py-1 text-xs text-amber-800">{t("cart.track.devCode")} <b>{devOtp}</b></p>}
            <label className="block"><span className="label">{t("cart.track.code")}</span><input className="input" value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={6} inputMode="numeric" /></label>
            <button className="btn-primary" disabled={pending || otp.length !== 6} onClick={() => start(async () => setRes(await trackOrder(number, email, otp)))}>{t("cart.track.track")}</button>
          </>
        )}
        {err && <p className="text-sm text-red-700">{err}</p>}
        {res && "error" in res && <p className="text-sm text-red-700">{res.error}</p>}
      </div>
      {res && "order" in res && res.order && (
        <div className="card mt-6">
          <div className="flex items-center justify-between"><h2 className="section-title">{res.order.number}</h2><Badge s={res.order.status} /></div>
          <ul className="mt-3 text-sm">{res.order.items.map((i, k) => <li key={k}>{i.name} × {i.quantity}</li>)}</ul>
          {res.order.trackingNo && <p className="mt-2 text-sm">{t("cart.track.courier", { courier: res.order.courier ?? "", tracking: res.order.trackingNo })}</p>}
          <ol className="mt-4 space-y-2 border-l-2 border-forest-200 pl-4 text-sm">
            {res.order.events.map((e, k) => <li key={k}><b>{t.maybe(`cart.orderStatus.${e.status}`) ?? e.status.replace(/_/g, " ")}</b> – {new Date(e.at).toLocaleString(intl)}{e.note ? ` · ${e.note}` : ""}</li>)}
          </ol>
        </div>
      )}
    </div>
  );
}

"use client";
import { useState, useTransition } from "react";
import { requestOtp } from "@/app/actions/auth";
import { Rich, useT } from "@/i18n/client";

/** Email + "Send code" + code entry. Renders inputs named `email` and `otp`. */
export function OtpField({ purpose, defaultEmail = "", label }: { purpose: string; defaultEmail?: string; label?: string }) {
  const t = useT();
  const [email, setEmail] = useState(defaultEmail);
  const [sent, setSent] = useState(false);
  const [msg, setMsg] = useState<{ t: "ok" | "err"; s: string } | null>(null);
  const [devOtp, setDevOtp] = useState<string | undefined>();
  const [pending, start] = useTransition();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const send = () => start(async () => {
    const r = await requestOtp(email, purpose);
    if (r.ok) { setSent(true); setDevOtp(r.devOtp); setMsg({ t: "ok", s: t("auth.otp.codeSent", { email: email.trim() }) }); }
    else setMsg({ t: "err", s: r.error ?? t("auth.otp.couldNotSend") });
  });

  return (
    <div className="space-y-3">
      <div>
        <span className="label">{label ?? t("auth.form.email")} <span className="text-red-600">*</span></span>
        <div className="flex gap-2">
          <input className="input" name="email" type="email" autoComplete="email" required value={email}
            onChange={(e) => { setEmail(e.target.value); setSent(false); setDevOtp(undefined); }} placeholder="you@example.com" />
          <button type="button" className="btn-outline shrink-0" onClick={send} disabled={pending || !valid}>
            {pending ? t("auth.form.sending") : sent ? t("auth.otp.resend") : t("auth.otp.sendCode")}
          </button>
        </div>
      </div>
      {sent && (
        <label className="block">
          <span className="label">{t("auth.otp.code")} <span className="text-red-600">*</span></span>
          <input className="input tracking-[0.5em]" name="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required placeholder="••••••" />
        </label>
      )}
      {msg && <p className={`text-xs ${msg.t === "ok" ? "text-forest-700" : "text-red-700"}`}>{msg.s}</p>}
      {devOtp && <p className="rounded bg-amber-50 px-2 py-1 text-xs text-amber-800"><Rich text={t("auth.otp.devCode", { code: devOtp })} tags={{ b: (s) => <b>{s}</b> }} /></p>}
    </div>
  );
}

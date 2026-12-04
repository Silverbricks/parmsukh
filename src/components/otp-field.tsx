"use client";
import { useState, useTransition } from "react";
import { requestOtp } from "@/app/actions/auth";

/** Email + "Send code" + code entry. Renders inputs named `email` and `otp`. */
export function OtpField({ purpose, defaultEmail = "", label = "Email" }: { purpose: string; defaultEmail?: string; label?: string }) {
  const [email, setEmail] = useState(defaultEmail);
  const [sent, setSent] = useState(false);
  const [msg, setMsg] = useState<{ t: "ok" | "err"; s: string } | null>(null);
  const [devOtp, setDevOtp] = useState<string | undefined>();
  const [pending, start] = useTransition();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const send = () => start(async () => {
    const r = await requestOtp(email, purpose);
    if (r.ok) { setSent(true); setDevOtp(r.devOtp); setMsg({ t: "ok", s: `Code sent to ${email.trim()}. It is valid for 10 minutes – check your spam folder if you don't see it.` }); }
    else setMsg({ t: "err", s: r.error ?? "Could not send the code." });
  });

  return (
    <div className="space-y-3">
      <div>
        <span className="label">{label} <span className="text-red-600">*</span></span>
        <div className="flex gap-2">
          <input className="input" name="email" type="email" autoComplete="email" required value={email}
            onChange={(e) => { setEmail(e.target.value); setSent(false); setDevOtp(undefined); }} placeholder="you@example.com" />
          <button type="button" className="btn-outline shrink-0" onClick={send} disabled={pending || !valid}>
            {pending ? "Sending…" : sent ? "Resend" : "Send code"}
          </button>
        </div>
      </div>
      {sent && (
        <label className="block">
          <span className="label">Verification code <span className="text-red-600">*</span></span>
          <input className="input tracking-[0.5em]" name="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required placeholder="••••••" />
        </label>
      )}
      {msg && <p className={`text-xs ${msg.t === "ok" ? "text-forest-700" : "text-red-700"}`}>{msg.s}</p>}
      {devOtp && <p className="rounded bg-amber-50 px-2 py-1 text-xs text-amber-800">Development mode – your code is <b>{devOtp}</b></p>}
    </div>
  );
}

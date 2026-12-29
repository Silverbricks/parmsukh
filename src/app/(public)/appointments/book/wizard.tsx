"use client";
import { feeFor } from "@/lib/practitioner-rules";
import Link from "next/link";
import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import { bookAppointment, getSlots, previewCoupon } from "@/app/actions/booking";
import { OtpField } from "@/components/otp-field";
import { FormMessage, Submit } from "@/components/submit";
import { SafetyAlerts } from "@/components/ui";
import { MODES, SERVICES, SYSTEMS } from "@/lib/constants";
import { useLocale, useT } from "@/i18n/client";
import { LOCALES } from "@/i18n/config";

type Doc = { id: string; name: string; systems: string[]; fee: number; onlineFee: number; followUpFee: number; modes: string[]; specialisations: string; practiceType: string; requests: boolean; locations: { id: string; label: string }[] };
type Member = { id: string; name: string; minor: boolean };

const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
// Weekday names come from the translation files: browsers do not all carry short weekday names for Punjabi.
function nextDays(n: number, intl: string, weekdayName: (day: number) => string) {
  const out: { v: string; d: string; w: string }[] = [];
  const now = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const v = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    out.push({ v, d: d.toLocaleDateString(intl, { day: "numeric", month: "short" }), w: weekdayName(d.getDay()) });
  }
  return out;
}

function Step({ n, title, done, children }: { n: number; title: string; done?: boolean; children: React.ReactNode }) {
  return (
    <section className="card">
      <h2 className="flex items-center gap-3 font-serif text-xl font-semibold">
        <span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm ${done ? "bg-forest-700 text-white" : "bg-ivory-200 text-charcoal-700"}`}>{done ? "✓" : n}</span>
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Choice({ active, onClick, children, disabled }: { active: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick}
      className={`rounded-lg border px-4 py-3 text-left text-sm transition disabled:opacity-40 ${active ? "border-forest-700 bg-forest-50 ring-2 ring-forest-200" : "border-stone-300 bg-white hover:border-forest-500"}`}>
      {children}
    </button>
  );
}

export function BookingWizard({ doctors, loggedIn, family, initial }: { doctors: Doc[]; loggedIn: boolean; family: Member[]; initial: { doctorId?: string; system?: string; service?: string } }) {
  const t = useT();
  const locale = useLocale();
  const intl = LOCALES[locale].intl;
  const [system, setSystem] = useState(initial.system && initial.system in SYSTEMS ? initial.system : "");
  const [doctorId, setDoctorId] = useState(initial.doctorId ?? (doctors.length === 1 ? doctors[0].id : ""));
  const [service, setService] = useState(initial.service && initial.service in SERVICES ? initial.service : "INITIAL");
  const [mode, setMode] = useState("");
  const [locationId, setLocationId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [slots, setSlots] = useState<string[] | null>(null);
  const [loadingSlots, startSlots] = useTransition();
  const [coupon, setCoupon] = useState("");
  const [couponOff, setCouponOff] = useState<number | null>(null);
  const [state, action] = useActionState(bookAppointment, null);

  const offered = useMemo(() => Object.entries(SYSTEMS).filter(([k]) => doctors.some((d) => d.systems.includes(k))), [doctors]);
  const eligible = useMemo(() => doctors.filter((d) => !system || d.systems.includes(system)), [doctors, system]);
  const doctor = doctors.find((d) => d.id === doctorId);
  const fee = doctor ? feeFor(doctor, mode, service) : 0;
  const days = useMemo(() => nextDays(14, intl, (d) => t(`booking.weekdayShort.${d}`)), [intl, t]);

  useEffect(() => {
    setTime(""); setSlots(null);
    if (doctorId && date) startSlots(async () => setSlots(await getSlots(doctorId, date)));
  }, [doctorId, date]);

  if (state && "ok" in state) {
    return (
      <div className="space-y-4">
        <SafetyAlerts rules={state.safety} t={t} />
        <div className="card text-center">
          <div className="text-sm uppercase tracking-wide text-gold-700" data-testid="booking-status">{state.requested ? t("booking.requested") : t("booking.confirmed")}</div>
          <div className="mt-2 font-serif text-4xl font-semibold text-forest-800">{state.ref}</div>
          <p className="mt-3 text-charcoal-700">{state.doctor} · {state.place}<br />{t("booking.dateAt", { date: locale === "en" ? new Date(state.date + "T00:00:00").toDateString() : `${t(`booking.weekdayShort.${new Date(state.date + "T00:00:00").getDay()}`)}, ${new Date(state.date + "T00:00:00").toLocaleDateString(intl, { day: "numeric", month: "short", year: "numeric" })}`, time: state.time })}</p>
          <p className="mt-2 text-sm">{t("booking.feePay", { fee: inr(state.total) })}</p>
          {state.requested && <p className="mt-2 text-sm text-charcoal-700">{t("booking.requestNote")}</p>}
          <p className="mt-2 text-xs text-charcoal-500">{t("booking.emailed")}</p>
          {state.guest ? (
            <div className="mt-6 rounded-lg bg-ivory-100 p-4 text-sm">
              {t("booking.createAccountNote")}
              <div className="mt-3"><Link href="/register" className="btn-primary">{t("booking.createAccount")}</Link></div>
            </div>
          ) : <Link href="/account/appointments" className="btn-primary mt-6">{t("booking.myAppointments")}</Link>}
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      {["system", "doctorId", "service", "mode", "date", "time", "locationId"].map((k) => (
        <input key={k} type="hidden" name={k} value={{ system, doctorId, service, mode, date, time, locationId }[k]} />
      ))}

      <Step n={1} title={t("booking.step1")} done={!!system}>
        <div className="grid gap-3 sm:grid-cols-3">
          {offered.length === 0 && <p className="text-sm text-charcoal-500">{t("booking.noneTaking")}</p>}
          {offered.map(([k, v]) => (
            <Choice key={k} active={system === k} onClick={() => { setSystem(k); if (doctor && !doctor.systems.includes(k)) setDoctorId(""); }}>
              <div className="font-medium">{t.label("labels.system", k, v)}</div>
              {k === "PHYSIOTHERAPY" && <div className="text-xs text-charcoal-500">{t("booking.physioNote")}</div>}
            </Choice>
          ))}
        </div>
      </Step>

      <Step n={2} title={t("booking.step2")} done={!!doctorId && !!mode && (mode !== "IN_PERSON" || !!locationId)}>
        <div className="grid gap-3 sm:grid-cols-2">
          {eligible.map((d) => (
            <Choice key={d.id} active={doctorId === d.id} onClick={() => { setDoctorId(d.id); setLocationId(d.locations.length === 1 ? d.locations[0].id : ""); if (!d.modes.includes(mode)) setMode(""); }}>
              <div className="font-medium">{d.name}</div>
              <div className="text-xs text-charcoal-500">{d.specialisations.split(",").slice(0, 3).join(" · ")}</div>
              <div className="mt-1 text-xs">{t("booking.fee", { fee: inr(d.fee) })}{d.requests ? t("booking.confirmsEach") : t("booking.instant")}</div>
            </Choice>
          ))}
          {!eligible.length && <p className="text-sm text-charcoal-500">{t("booking.noneOffer")}</p>}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="label">{t("booking.service")}</span>
            <select className="input" value={service} onChange={(e) => setService(e.target.value)}>
              {Object.entries(SERVICES).map(([k, v]) => <option key={k} value={k}>{t.label("labels.service", k, v)}</option>)}
            </select>
          </label>
          <div><span className="label">{t("booking.type")}</span>
            <div className="flex flex-wrap gap-2">
              {Object.entries(MODES).map(([k, v]) => (
                <Choice key={k} active={mode === k} disabled={!doctor?.modes.includes(k)} onClick={() => setMode(k)}>{t.label("labels.mode", k, v)}</Choice>
              ))}
            </div>
          </div>
          {mode === "IN_PERSON" && <p className="text-xs text-charcoal-600" data-testid="in-person-approval">{t("booking.inPersonApproval")}</p>}
          {mode === "IN_PERSON" && doctor && doctor.locations.length > 0 && (
            <label className="block sm:col-span-2"><span className="label">{t("booking.location")}</span>
              <select className="input" value={locationId} onChange={(e) => setLocationId(e.target.value)} aria-label={t("booking.location")}>
                <option value="">{t("booking.choose")}</option>
                {doctor.locations.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
              </select>
            </label>
          )}
        </div>
      </Step>

      <Step n={3} title={t("booking.step3")} done={!!time}>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {days.map((d) => (
            <button type="button" key={d.v} onClick={() => setDate(d.v)} disabled={!doctorId}
              className={`min-w-[68px] rounded-lg border px-3 py-2 text-center text-xs disabled:opacity-40 ${date === d.v ? "border-forest-700 bg-forest-700 text-white" : "border-stone-300 bg-white hover:border-forest-500"}`}>
              <div>{d.w}</div><div className="text-sm font-semibold">{d.d}</div>
            </button>
          ))}
        </div>
        <div className="mt-3">
          {!doctorId ? <p className="text-sm text-charcoal-500">{t("booking.selectPractitioner")}</p>
            : !date ? <p className="text-sm text-charcoal-500">{t("booking.selectDate")}</p>
            : loadingSlots || slots === null ? <p className="text-sm text-charcoal-500">{t("booking.checking")}</p>
            : slots.length === 0 ? <p className="text-sm text-charcoal-500">{t("booking.noSlots")}</p>
            : (
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                {slots.map((slot) => (
                  <button type="button" key={slot} onClick={() => setTime(slot)}
                    className={`rounded-md border px-2 py-1.5 text-sm ${time === slot ? "border-forest-700 bg-forest-700 text-white" : "border-stone-300 bg-white hover:border-forest-500"}`}>{slot}</button>
                ))}
              </div>
            )}
        </div>
      </Step>

      <Step n={4} title={t("booking.step4")}>
        <div className="space-y-4">
          {!loggedIn && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="label">{t("booking.fullName")} <span className="text-red-600">*</span></span><input className="input" name="name" required autoComplete="name" /></label>
              <label className="block"><span className="label">{t("booking.mobile")} <span className="text-red-600">*</span></span><input className="input" name="mobile" required inputMode="numeric" maxLength={10} autoComplete="tel-national" placeholder={t("booking.mobilePlaceholder")} /></label>
              <div className="sm:col-span-2"><OtpField purpose="GUEST_BOOKING" /></div>
            </div>
          )}
          {loggedIn && family.length > 0 && (
            <label className="block"><span className="label">{t("booking.forWhom")}</span>
              <select className="input" name="familyMemberId" defaultValue="">
                <option value="">{t("booking.myself")}</option>
                {family.map((f) => <option key={f.id} value={f.id}>{f.name}{f.minor ? t("booking.minor") : ""}</option>)}
              </select>
            </label>
          )}
          <label className="block">
            <span className="label">{t("booking.concern")}</span>
            <textarea className="textarea" name="concern" rows={2} maxLength={500} placeholder={t("booking.concernPlaceholder")} />
            <span className="mt-1 block text-xs text-charcoal-500">{t("booking.concernNote")}</span>
          </label>
          {mode && mode !== "IN_PERSON" && (
            <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="teleconsent" required className="mt-1" /> {t("booking.teleconsent")}</label>
          )}
        </div>
      </Step>

      <Step n={5} title={t("booking.step5")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <p className="text-sm">{t("booking.payment")}</p>
            <div className="flex gap-2 pt-2">
              <input className="input" name="coupon" placeholder={t("cart.coupon")} aria-label={t("cart.coupon")} value={coupon} onChange={(e) => { setCoupon(e.target.value.toUpperCase()); setCouponOff(null); }} />
              <button type="button" className="btn-outline" disabled={!coupon || !fee}
                onClick={async () => { const r = await previewCoupon(coupon, fee); setCouponOff(r.ok ? r.discount : -1); }}>{t("cart.apply")}</button>
            </div>
            {couponOff === -1 && <p className="text-xs text-red-700">{t("booking.couponInvalid")}</p>}
          </div>
          <div className="rounded-lg bg-ivory-100 p-4 text-sm">
            <div className="flex justify-between"><span>{t("booking.apptFee")}</span><span>{fee ? inr(fee) : "—"}</span></div>
            {couponOff && couponOff > 0 ? <div className="flex justify-between text-forest-700"><span>{t("booking.discount")}</span><span>−{inr(couponOff)}</span></div> : null}
            <div className="mt-2 flex justify-between border-t border-ivory-200 pt-2 font-semibold"><span>{t("cart.total")}</span><span>{fee ? inr(fee - (couponOff && couponOff > 0 ? couponOff : 0)) : "—"}</span></div>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          <FormMessage state={state && "error" in state ? state : null} />
          <Submit className="btn-primary w-full py-3" pendingText={t("booking.booking")}>{doctor?.requests || mode === "IN_PERSON" ? t("booking.sendRequest") : t("booking.confirm")}</Submit>
          {(!system || !doctorId || !mode || !time) && <p className="text-center text-xs text-charcoal-500">{t("booking.completeSteps")}</p>}
        </div>
      </Step>
    </form>
  );
}

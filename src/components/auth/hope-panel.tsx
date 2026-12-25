"use client";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/i18n/client";

/**
 * HopePanel (authentication redesign, 24 Dec 2026): the nature visual beside the sign-in forms. A sunrise over hills
 * with drifting leaves, and short messages that crossfade every 7 seconds. Pure CSS and inline SVG: no images to load.
 * - A Pause/Play button stops the rotation (WCAG 2.2.2), and it also pauses while the pointer or keyboard focus is in it.
 * - With "reduce motion" set, nothing moves: no rotation, zoom or drifting (the dots still change the message).
 * - Messages are encouragement only: no promise of a cure or recovery.
 * `variant="professional"` is the care-team version for the Doctor & staff login (one message and three assurances).
 */
export const HOPE_SLIDES = ["healthier", "hope", "nature"] as const;
const INTERVAL_MS = 7000;

export function HopePanel({ variant = "patient", compact = false }: { variant?: "patient" | "professional"; compact?: boolean }) {
  const t = useT();
  const pro = variant === "professional";
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [reduced, setReduced] = useState(false);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => {
    if (pro || paused || hover || reduced) return;
    const id = setTimeout(() => setI((n) => (n + 1) % HOPE_SLIDES.length), INTERVAL_MS);
    return () => clearTimeout(id);
  }, [i, pro, paused, hover, reduced]);

  const k = HOPE_SLIDES[i];
  return (
    <section ref={root} aria-roledescription={pro ? undefined : "carousel"} aria-label={t("auth.ui.hope.label")}
      className={`hope-panel relative isolate flex h-full flex-col overflow-hidden text-ivory-50 ${pro ? "bg-forest-900" : "bg-forest-800"} ${compact ? "min-h-[15rem] rounded-2xl" : "min-h-[34rem]"}`}
      data-testid="hope-panel" data-variant={variant} data-slide={pro ? "pro" : k} data-paused={paused || reduced ? "true" : "false"} data-reduced={reduced ? "true" : "false"}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)} onBlur={(e) => { if (!root.current?.contains(e.relatedTarget as Node)) setHover(false); }}>
      <Scenery pro={pro} />

      <div className={`relative z-10 flex flex-1 flex-col ${compact ? "p-6" : "p-10 lg:p-14"}`}>
        {pro ? (
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">{t("auth.ui.pro.kicker")}</p>
            <h2 className={`hope-rise mt-4 font-serif leading-tight text-ivory-50 ${compact ? "text-2xl" : "text-4xl lg:text-5xl"}`}>{t("auth.ui.pro.heading")}</h2>
            {!compact && <p className="mt-4 text-lg text-ivory-100/90">{t("auth.ui.pro.text")}</p>}
            {!compact && (
              <ul className="mt-8 space-y-3 text-ivory-100" data-testid="pro-assurances">
                {(["role", "notes", "logged"] as const).map((x) => <li key={x} className="flex items-start gap-3"><span aria-hidden className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gold-300" />{t(`auth.ui.pro.${x}`)}</li>)}
              </ul>
            )}
          </div>
        ) : (
          <div className="relative max-w-xl" aria-live={paused || reduced ? "polite" : "off"}>
            {/* Every message is in the page (for the crossfade); only the current one is visible and announced. */}
            {HOPE_SLIDES.map((s, n) => (
              <div key={s} role="group" aria-roledescription="slide" aria-label={t("auth.ui.hope.slideOf", { n: n + 1, total: HOPE_SLIDES.length })}
                aria-hidden={n !== i} className={`transition-opacity duration-1000 ease-in-out ${n === i ? "relative opacity-100" : "pointer-events-none absolute inset-x-0 top-0 opacity-0"}`}
                data-testid={`hope-slide-${s}`}>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">{t(`auth.ui.hope.${s}.kicker`)}</p>
                <h2 key={n === i ? `on-${i}` : "off"} className={`hope-rise mt-4 font-serif leading-tight text-ivory-50 ${compact ? "text-2xl" : "text-4xl lg:text-5xl"}`}>{t(`auth.ui.hope.${s}.heading`)}</h2>
                <p className={`mt-4 text-ivory-100/90 ${compact ? "text-sm" : "text-lg"}`}>{t(`auth.ui.hope.${s}.text`)}</p>
              </div>
            ))}
            <div className="mt-8 flex items-center gap-3">
              {HOPE_SLIDES.map((s, n) => (
                <button key={s} type="button" onClick={() => setI(n)} aria-label={t("auth.ui.hope.show", { n: n + 1 })} aria-current={n === i ? "true" : undefined}
                  className="group flex h-11 items-center" data-testid={`hope-dot-${n}`}>
                  <span className={`block h-1 rounded-full transition-all ${n === i ? "w-10 bg-gold-300" : "w-7 bg-ivory-50/40 group-hover:bg-ivory-50/70"}`} />
                </button>
              ))}
              {!reduced && (
                <button type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused}
                  className="ml-2 rounded-full border border-ivory-50/40 px-3 py-1.5 text-xs font-medium text-ivory-50 hover:bg-ivory-50/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-300"
                  data-testid="hope-pause">
                  {paused ? t("auth.ui.hope.play") : t("auth.ui.hope.pause")}
                </button>
              )}
            </div>
          </div>
        )}
        {!compact && <p className="mt-auto pt-10 font-serif text-lg text-ivory-50">{t("auth.ui.tagline")}</p>}
      </div>
    </section>
  );
}

/** The decorative scene: sun with a soft glow, rolling hills, a young plant and drifting leaves. Hidden from screen readers. */
function Scenery({ pro }: { pro: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-0">
      <div className="hope-zoom absolute inset-0">
        {pro ? (
          <svg className="absolute -bottom-24 -right-24 h-[30rem] w-[30rem] text-gold-300" viewBox="0 0 400 400" fill="none">
            {[190, 140, 90].map((r) => <circle key={r} cx="200" cy="200" r={r} stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />)}
            <circle className="hope-glow" cx="200" cy="200" r="36" fill="#e3b45a" />
          </svg>
        ) : (
          <svg className="absolute inset-x-0 bottom-0 h-[70%] w-full" viewBox="0 0 800 600" preserveAspectRatio="xMidYMax slice">
            <defs>
              <radialGradient id="hope-sun" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f1c76a" />
                <stop offset="100%" stopColor="#e3b45a" />
              </radialGradient>
            </defs>
            <circle className="hope-glow" cx="560" cy="300" r="170" fill="#e3b45a" fillOpacity="0.22" />
            <circle cx="560" cy="300" r="118" fill="url(#hope-sun)" />
            <path d="M0 470 C140 380 300 390 430 450 S690 480 800 400 V600 H0Z" fill="#1f5a40" />
            <path d="M0 540 C180 480 360 500 520 520 S720 520 800 490 V600 H0Z" fill="#0f2a1a" />
            <g transform="translate(150 455)" className="hope-sway">
              <path d="M0 80 V10" stroke="#a9d0b6" strokeWidth="4" strokeLinecap="round" />
              <path d="M0 22 C-26 6 -34 -14 -12 -22 C4 -10 6 8 0 22Z" fill="#7fb393" />
              <path d="M0 14 C24 0 40 -22 18 -34 C2 -22 -4 0 0 14Z" fill="#a9d0b6" />
            </g>
          </svg>
        )}
      </div>
      {/* Drifting leaves */}
      <Leaf className="hope-leaf left-[58%] top-[14%]" color="#e3b45a" delay="0s" />
      <Leaf className="hope-leaf left-[88%] top-[34%]" color="#7fb393" delay="-3s" />
      <Leaf className="hope-leaf left-[12%] top-[58%]" color="#7fb393" delay="-6s" />
      <Leaf className="hope-leaf left-[36%] top-[70%] scale-75" color="#a9d0b6" delay="-9s" />
    </div>
  );
}

function Leaf({ className, color, delay }: { className: string; color: string; delay: string }) {
  return (
    <svg className={`absolute h-6 w-6 ${className}`} style={{ animationDelay: delay }} viewBox="0 0 24 24">
      <path d="M3 20 C3 9 10 3 21 3 C21 14 14 21 3 20Z" fill={color} />
    </svg>
  );
}

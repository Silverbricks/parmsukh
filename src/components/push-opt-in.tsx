"use client";
import { useEffect, useState } from "react";
import { removePushDevice, savePushDevice } from "@/app/actions/notifications";

type Labels = {
  unsupported: string; blocked: string; off: string; on: string; turnOn: string; turnOff: string; working: string;
  saved: string; removed: string; failed: string; invalid: string; tooMany: string; denied: string;
};
type State = "loading" | "unsupported" | "blocked" | "off" | "on";

const toKey = (b64u: string) => {
  const s = atob(b64u.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (b64u.length % 4)) % 4));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
};

/**
 * Addendum AD P3 (AD-N6): browser notifications on this device, only when the member asks. The browser asks for
 * permission first; nothing is subscribed before the member presses the button.
 */
export function PushOptIn({ publicKey, labels }: { publicKey: string; labels: Labels }) {
  const [state, setState] = useState<State>("loading");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return setState("unsupported");
      if (Notification.permission === "denied") return setState("blocked");
      const reg = await navigator.serviceWorker.getRegistration("/sw.js");
      const sub = reg ? await reg.pushManager.getSubscription() : null;
      setState(sub ? "on" : "off");
    })().catch(() => setState("unsupported"));
  }, []);

  async function turnOn() {
    setBusy(true); setNote(null);
    try {
      if ((await Notification.requestPermission()) !== "granted") { setState(Notification.permission === "denied" ? "blocked" : "off"); setNote({ ok: false, text: labels.denied }); return; }
      const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(publicKey) }));
      const r = await savePushDevice(JSON.parse(JSON.stringify(sub)));
      if (r === "saved") { setState("on"); setNote({ ok: true, text: labels.saved }); return; }
      await sub.unsubscribe().catch(() => {});
      setNote({ ok: false, text: r === "tooMany" ? labels.tooMany : r === "invalid" ? labels.invalid : labels.failed });
    } catch {
      setNote({ ok: false, text: labels.failed });
    } finally { setBusy(false); }
  }

  async function turnOff() {
    setBusy(true); setNote(null);
    try {
      const reg = await navigator.serviceWorker.getRegistration("/sw.js");
      const sub = reg ? await reg.pushManager.getSubscription() : null;
      if (sub) { await removePushDevice(sub.endpoint); await sub.unsubscribe(); }
      setState("off"); setNote({ ok: true, text: labels.removed });
    } catch {
      setNote({ ok: false, text: labels.failed });
    } finally { setBusy(false); }
  }

  return (
    <div className="space-y-2" data-testid="push-opt-in" data-state={state}>
      <p className="text-sm" data-testid="push-state">
        {state === "unsupported" ? labels.unsupported : state === "blocked" ? labels.blocked : state === "on" ? labels.on : state === "off" ? labels.off : "…"}
      </p>
      {state === "off" && <button type="button" className="btn-primary" disabled={busy} onClick={turnOn}>{busy ? labels.working : labels.turnOn}</button>}
      {state === "on" && <button type="button" className="btn-ghost" disabled={busy} onClick={turnOff}>{busy ? labels.working : labels.turnOff}</button>}
      {note && <p role="status" className={`text-sm ${note.ok ? "text-forest-800" : "text-red-700"}`}>{note.text}</p>}
    </div>
  );
}

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export function istNow() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const g = (t: string) => parts.find((p) => p.type === t)!.value;
  const h = g("hour") === "24" ? "00" : g("hour");
  return { date: `${g("year")}-${g("month")}-${g("day")}`, time: `${h}:${g("minute")}` };
}

export function addDays(date: string, n: number) {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function weekday(date: string) {
  return new Date(date + "T00:00:00Z").getUTCDay();
}

/** Dates in the visitor's language: pass LOCALES[locale].intl ("hi-IN", "pa-IN"); English (India) by default. */
export function fmtDate(date?: string | Date | null, intl = "en-IN") {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date.length === 10 ? date + "T00:00:00" : date) : date;
  return d.toLocaleDateString(intl, { day: "numeric", month: "short", year: "numeric" });
}

export function fmtDateTime(d?: Date | null, intl = "en-IN") {
  if (!d) return "—";
  return d.toLocaleString(intl, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
}

export function age(dob?: string | null) {
  if (!dob) return null;
  const b = new Date(dob), n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--;
  return a;
}

export const label = (s?: string | null) =>
  (s ?? "").toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export function parseJson<T>(s: string | null | undefined, fallback: T): T {
  try { return s ? (JSON.parse(s) as T) : fallback; } catch { return fallback; }
}

export const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
export const optStr = (fd: FormData, k: string) => { const v = str(fd, k); return v === "" ? null : v; };
export const num = (fd: FormData, k: string) => { const v = str(fd, k); return v === "" || isNaN(Number(v)) ? null : Number(v); };

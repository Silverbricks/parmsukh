// PARMSUKH browser notifications (Addendum AD phase 3, 23 Dec 2026). Shows a push and opens the notification centre.
// Push text is always the short generic message the server sends: never health details. Nothing is cached.
/** The path of a page on this site, or "" for anything else. */
function sameSite(value) {
  if (typeof value !== "string" || !value.startsWith("/")) return "";
  try {
    const u = new URL(value, self.location.origin);
    return u.origin === self.location.origin ? u.pathname + u.search + u.hash : "";
  } catch { return ""; }
}

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = {}; }
  const title = typeof data.title === "string" && data.title ? data.title.slice(0, 80) : "PARMSUKH";
  const body = typeof data.body === "string" ? data.body.slice(0, 200) : "";
  // Only a page on this site is ever opened: the address is resolved first, so "/\\other.site" or "//other.site"
  // (which browsers read as another site) falls back to the notification centre.
  const url = sameSite(data.url) || "/account/notifications";
  event.waitUntil(self.registration.showNotification(title, { body, tag: typeof data.tag === "string" ? data.tag : "parmsukh", icon: "/icon.png", data: { url } }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(sameSite(event.notification.data && event.notification.data.url) || "/account/notifications", self.location.origin).href;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) if (c.url === url && "focus" in c) return c.focus();
    return self.clients.openWindow(url);
  })());
});

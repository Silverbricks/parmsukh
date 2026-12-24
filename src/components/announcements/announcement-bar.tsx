import { getSession } from "@/lib/auth";
import { liveAnnouncements } from "@/lib/announcements";
import { getLocale, getT } from "@/i18n/server";
import { AnnouncementItem } from "./announcement-item";

/**
 * Approved announcements showing now (Addendum AD phase 4). "public" under the site header: those for everyone.
 * "account" in the member's account area: those for members and the groups the member belongs to.
 */
export async function AnnouncementBar({ where }: { where: "public" | "account" }) {
  const [locale, t, s] = await Promise.all([getLocale(), getT(), where === "account" ? getSession() : Promise.resolve(null)]);
  if (where === "account" && !s) return null;
  const items = await liveAnnouncements(where, locale, s?.uid ?? null).catch(() => []);
  if (!items.length) return null;
  return (
    <div className="no-print" data-testid={`announcements-${where}`}>
      {items.map((a) => <AnnouncementItem key={a.id} a={a} where={where} dismiss={t("announcements.bar.dismiss")} />)}
    </div>
  );
}

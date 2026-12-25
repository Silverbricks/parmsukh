import { AnnouncementBar } from "@/components/announcements/announcement-bar";

/**
 * Sign-in, registration and account-recovery pages (authentication redesign, 24 Dec 2026): a full-height split screen
 * without the site header and footer (AuthLayout has the logo, languages and the links people need). Announcements
 * still show, so a service notice is never missed. Same addresses as before: a route group does not change them.
 */
export default function AuthGroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AnnouncementBar where="public" />
      <main id="main">{children}</main>
    </>
  );
}

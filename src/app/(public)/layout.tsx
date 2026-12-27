import { PublicFooter, PublicHeader } from "@/components/public-chrome";
import { ModuleAnnouncement } from "@/components/cms/module-announcement";
import { AnnouncementBar } from "@/components/announcements/announcement-bar";
import { VisitBeacon } from "@/components/visit-beacon";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PublicHeader />
      <ModuleAnnouncement />
      <AnnouncementBar where="public" />
      <main className="min-h-[60vh]">{children}</main>
      <PublicFooter />
      <VisitBeacon />
    </>
  );
}

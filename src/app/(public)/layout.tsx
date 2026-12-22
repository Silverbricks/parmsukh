import { PublicFooter, PublicHeader } from "@/components/public-chrome";
import { ModuleAnnouncement } from "@/components/cms/module-announcement";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PublicHeader />
      <ModuleAnnouncement />
      <main className="min-h-[60vh]">{children}</main>
      <PublicFooter />
    </>
  );
}

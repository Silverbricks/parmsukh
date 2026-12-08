import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { LibraryForm } from "@/components/library-form";
import { getT } from "@/i18n/server";

export default async function NewEntry() {
  await requirePermission("content:edit");
  const t = await getT();
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminContent.library.newTitle")} sub={t("adminContent.common.newSub")} />
      <div className="card"><LibraryForm /></div>
    </div>
  );
}

import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { LibraryForm } from "@/components/library-form";

export default async function NewEntry() {
  await requirePermission("content:edit");
  return (
    <div className="space-y-6">
      <PageHeader title="New library entry" sub="Saved as a draft. Submit it when complete; another reviewer must approve it before it is published." />
      <div className="card"><LibraryForm /></div>
    </div>
  );
}

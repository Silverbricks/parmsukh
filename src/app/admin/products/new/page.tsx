import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { ProductForm } from "@/components/product-form";

export default async function NewProduct({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  await requirePermission("products:manage");
  const kind = (await searchParams).kind === "EQUIPMENT" ? "EQUIPMENT" : "NATURAL";
  const categories = await db.category.findMany({ orderBy: { sort: "asc" } });
  return (
    <div className="space-y-6">
      <PageHeader title={kind === "EQUIPMENT" ? "Add equipment" : "Add natural product"} sub="The product is saved as a draft. Submit it for review when it is complete; it goes on sale after approval and publishing. Add stock batches once it exists." />
      <div className="card"><ProductForm categories={categories} kind={kind} /></div>
    </div>
  );
}

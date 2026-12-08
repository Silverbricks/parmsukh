import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { ProductForm } from "@/components/product-form";
import { getT } from "@/i18n/server";

export default async function NewProduct({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  await requirePermission("products:manage");
  const t = await getT();
  const kind = (await searchParams).kind === "EQUIPMENT" ? "EQUIPMENT" : "NATURAL";
  const categories = await db.category.findMany({ orderBy: { sort: "asc" } });
  return (
    <div className="space-y-6">
      <PageHeader title={kind === "EQUIPMENT" ? t("adminContent.product.addEquipment") : t("adminContent.product.addNatural")} sub={t("adminContent.product.newSub")} />
      <div className="card"><ProductForm categories={categories} kind={kind} /></div>
    </div>
  );
}

import { notFound } from "next/navigation";
import { listCategories } from "@/modules/category";
import { getSupplier } from "@/modules/supplier";
import { SupplierForm } from "@/modules/supplier/components/supplier-form";
import { PageHeader } from "@/shared/components/ui";
import { requirePageAdmin } from "@/shared/lib/auth";
import { toPlain } from "@/shared/lib/plain";

export const metadata = { title: "编辑供应商" };

export default async function EditSupplierPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePageAdmin();
  const { id } = await params;
  let supplier;
  try {
    supplier = toPlain(await getSupplier(id));
  } catch {
    notFound();
  }
  const categories = toPlain(await listCategories());
  return (
    <>
      <PageHeader title="编辑供应商档案" description={supplier.name} />
      <SupplierForm
        supplier={supplier}
        categories={categories.map((category) => ({
          id: category.id,
          name: category.name,
          isActive: category.isActive
        }))}
      />
    </>
  );
}

import { listCategories } from "@/modules/category";
import { SupplierForm } from "@/modules/supplier/components/supplier-form";
import { PageHeader } from "@/shared/components/ui";
import { requirePageAdmin } from "@/shared/lib/auth";
import { toPlain } from "@/shared/lib/plain";

export const metadata = { title: "新增供应商" };

export default async function NewSupplierPage() {
  await requirePageAdmin();
  const categories = toPlain(await listCategories());
  return (
    <>
      <PageHeader title="新增供应商" description="建立唯一供应商主档案，创建后可继续维护联系人、地址、资质和评级。" />
      <SupplierForm
        categories={categories.map((category) => ({
          id: category.id,
          name: category.name,
          isActive: category.isActive
        }))}
      />
    </>
  );
}

import { listCategories } from "@/modules/category";
import { CategoryManager } from "@/modules/category/components/category-manager";
import { ListPage } from "@/shared/components/data-table";
import { PageHeader } from "@/shared/components/ui";
import { requirePageAdmin } from "@/shared/lib/auth";
import { toPlain } from "@/shared/lib/plain";

export const metadata = { title: "分类管理" };

export default async function CategoriesPage() {
  await requirePageAdmin();
  const categories = toPlain(await listCategories());
  return (
    <ListPage>
      <PageHeader title="分类管理" description="维护多级供应商分类，支持启用停用和排序。" />
      <CategoryManager categories={categories} />
    </ListPage>
  );
}

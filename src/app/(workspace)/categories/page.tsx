import { redirect } from "next/navigation";
import { listCategories } from "@/modules/category";
import { CategoryManager } from "@/modules/category/components/category-manager";
import { ListPage } from "@/shared/components/data-table";
import { PageHeader } from "@/shared/components/ui";
import { requirePageAdmin } from "@/shared/lib/auth";
import {
  buildListPageHref,
  clampPage,
  parseListPagination
} from "@/shared/lib/list-pagination";
import { toPlain } from "@/shared/lib/plain";

export const metadata = { title: "分类管理" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function CategoriesPage({ searchParams }: { searchParams: SearchParams }) {
  await requirePageAdmin();
  const categories = toPlain(await listCategories());
  const pagination = parseListPagination(await searchParams);
  const totalPages = Math.max(1, Math.ceil(categories.length / pagination.pageSize));
  const page = clampPage(pagination.page, totalPages);
  if (page !== pagination.page) {
    redirect(buildListPageHref("/categories", page, pagination.pageSize));
  }
  return (
    <ListPage>
      <PageHeader title="分类管理" description="维护多级供应商分类，支持启用停用和排序。" />
      <CategoryManager categories={categories} page={page} pageSize={pagination.pageSize} />
    </ListPage>
  );
}

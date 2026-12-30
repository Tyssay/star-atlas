import { redirect } from "next/navigation";
import { listUsers } from "@/modules/user";
import { UserManager } from "@/modules/user/components/user-manager";
import { ListPage } from "@/shared/components/data-table";
import { PageHeader } from "@/shared/components/ui";
import { requirePageAdmin } from "@/shared/lib/auth";
import {
  buildListPageHref,
  clampPage,
  parseListPagination
} from "@/shared/lib/list-pagination";
import { toPlain } from "@/shared/lib/plain";

export const metadata = { title: "用户管理" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function UsersPage({ searchParams }: { searchParams: SearchParams }) {
  const current = await requirePageAdmin();
  const users = toPlain(await listUsers());
  const pagination = parseListPagination(await searchParams);
  const totalPages = Math.max(1, Math.ceil(users.length / pagination.pageSize));
  const page = clampPage(pagination.page, totalPages);
  if (page !== pagination.page) {
    redirect(buildListPageHref("/users", page, pagination.pageSize));
  }
  return (
    <ListPage>
      <PageHeader title="用户管理" description="创建管理员或普通用户，维护显示名称、角色、启用状态和密码。" />
      <UserManager
        users={users}
        currentUserId={current.id.toString()}
        page={page}
        pageSize={pagination.pageSize}
      />
    </ListPage>
  );
}

import { listUsers } from "@/modules/user";
import { UserManager } from "@/modules/user/components/user-manager";
import { ListPage } from "@/shared/components/data-table";
import { PageHeader } from "@/shared/components/ui";
import { requirePageAdmin } from "@/shared/lib/auth";
import { toPlain } from "@/shared/lib/plain";

export const metadata = { title: "用户管理" };

export default async function UsersPage() {
  const current = await requirePageAdmin();
  const users = toPlain(await listUsers());
  return (
    <ListPage>
      <PageHeader title="用户管理" description="创建管理员或普通用户，维护显示名称、角色、启用状态和密码。" />
      <UserManager users={users} currentUserId={current.id.toString()} />
    </ListPage>
  );
}

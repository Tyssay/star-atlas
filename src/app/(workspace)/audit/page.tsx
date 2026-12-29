import Link from "next/link";
import { listAuditLogs } from "@/modules/audit";
import { listUsers } from "@/modules/user";
import { EmptyState, PageHeader } from "@/shared/components/ui";
import { requirePageAdmin } from "@/shared/lib/auth";
import { formatDateTime } from "@/shared/lib/format";
import { toPlain } from "@/shared/lib/plain";

export const metadata = { title: "审计日志" };

const ENTITY_TYPES = [
  ["", "全部对象"],
  ["supplier", "供应商"],
  ["contact", "联系人"],
  ["address", "地址"],
  ["qualification", "资质"],
  ["rating", "评级"],
  ["file", "附件"],
  ["category", "分类"],
  ["user", "用户"],
  ["auth", "登录认证"]
] as const;

const ACTION_OPTIONS = [
  ["", "全部动作"],
  ["login_success", "登录成功"],
  ["login_failed", "登录失败"],
  ["login_denied", "登录被拒绝"],
  ["logout", "退出登录"],
  ["supplier_created", "新增供应商"],
  ["supplier_updated", "修改供应商"],
  ["supplier_deleted", "停用/删除供应商"],
  ["supplier_restored", "恢复供应商"],
  ["rating_created", "新增评级"],
  ["contact_created", "新增联系人"],
  ["contact_updated", "修改联系人"],
  ["contact_deleted", "删除联系人"],
  ["address_created", "新增地址"],
  ["address_updated", "修改地址"],
  ["address_deleted", "删除地址"],
  ["qualification_created", "新增资质"],
  ["qualification_updated", "修改资质"],
  ["qualification_deleted", "删除资质"],
  ["file_uploaded", "上传附件"],
  ["file_deleted", "删除附件"],
  ["category_created", "新增分类"],
  ["category_updated", "修改分类"],
  ["category_deleted", "删除分类"],
  ["user_created", "创建用户"],
  ["user_updated", "修改用户"],
  ["user_password_reset", "重置密码"],
  ["suppliers_imported", "导入供应商"],
  ["suppliers_exported", "导出供应商"]
] as const;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function buildHref(current: Record<string, string>, changes: Record<string, string | number | undefined>) {
  const params = new URLSearchParams(current);
  for (const [key, value] of Object.entries(changes)) {
    if (value === undefined || value === "") params.delete(key);
    else params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `/audit?${query}` : "/audit";
}

export default async function AuditPage({ searchParams }: { searchParams: SearchParams }) {
  await requirePageAdmin();
  const raw = await searchParams;
  const rawQuery = Object.fromEntries(
    Object.entries(raw).map(([key, value]) => [key, first(value)])
  );
  const page = Math.max(1, Number(rawQuery.page) || 1);
  const pageSize = [20, 50, 100].includes(Number(rawQuery.pageSize)) ? Number(rawQuery.pageSize) : 20;
  const entityType = rawQuery.entityType || undefined;
  const action = rawQuery.action || undefined;
  const actorId = Number(rawQuery.actorId) > 0 ? Number(rawQuery.actorId) : undefined;
  const currentParams = Object.fromEntries(
    Object.entries(rawQuery).filter((entry): entry is [string, string] => Boolean(entry[1]))
  );

  const [result, users] = await Promise.all([
    listAuditLogs({
      page,
      pageSize,
      entityType,
      action,
      actorId: actorId ? BigInt(actorId) : undefined
    }),
    listUsers()
  ]);
  const items = toPlain(result.items);
  const pagination = result.pagination;

  return (
    <>
      <PageHeader title="审计日志" description="记录登录认证与所有管理员写操作，按时间倒序展示。" />

      <form className="panel mb-5 grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-5" method="get" action="/audit">
        <label>
          <span className="label">对象类型</span>
          <select className="input" name="entityType" defaultValue={entityType ?? ""}>
            {ENTITY_TYPES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">动作</span>
          <select className="input" name="action" defaultValue={action ?? ""}>
            {ACTION_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
            {action && !ACTION_OPTIONS.some(([value]) => value === action) ? (
              <option value={action}>{action}</option>
            ) : null}
          </select>
        </label>
        <label>
          <span className="label">操作人</span>
          <select className="input" name="actorId" defaultValue={actorId ? String(actorId) : ""}>
            <option value="">全部操作人</option>
            {users.map((user) => (
              <option key={user.id.toString()} value={user.id.toString()}>
                {user.displayName}（{user.username}）
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">每页条数</span>
          <select className="input" name="pageSize" defaultValue={String(pageSize)}>
            {[20, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size} 条
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end gap-2">
          <button type="submit" className="btn-primary">筛选</button>
          <Link href="/audit" className="btn-secondary">重置</Link>
        </div>
      </form>

      <section className="panel overflow-hidden">
        {items.length === 0 ? (
          <EmptyState title="暂无审计记录" description="调整筛选条件，或等待管理员执行写操作后查看。" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1080px] text-sm">
              <thead className="table-head">
                <tr>
                  <th className="px-5 py-3">时间</th>
                  <th className="px-3 py-3">操作人</th>
                  <th className="px-3 py-3">动作</th>
                  <th className="px-3 py-3">对象</th>
                  <th className="px-3 py-3">对象 ID</th>
                  <th className="px-3 py-3">请求来源</th>
                  <th className="px-5 py-3">变更内容</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="align-top">
                    <td className="table-cell whitespace-nowrap pl-5 text-slate-500">{formatDateTime(item.createdAt)}</td>
                    <td className="table-cell">
                      {item.actor ? (
                        <>
                          <div className="font-medium text-slate-800">{item.actor.displayName}</div>
                          <div className="text-xs text-slate-400">{item.actor.username}</div>
                        </>
                      ) : (
                        <span className="text-slate-400">系统</span>
                      )}
                    </td>
                    <td className="table-cell">
                      <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-700">{item.action}</code>
                    </td>
                    <td className="table-cell text-slate-600">{item.entityType}</td>
                    <td className="table-cell text-slate-500">{item.entityId ?? "—"}</td>
                    <td className="table-cell max-w-56 truncate text-xs text-slate-400" title={item.requestSource ?? ""}>
                      {item.requestSource ?? "—"}
                    </td>
                    <td className="table-cell pr-5">
                      {item.changes ? (
                        <details className="text-xs">
                          <summary className="cursor-pointer text-brand-600">查看 JSON</summary>
                          <pre className="mt-2 max-h-64 max-w-xl overflow-auto rounded-lg bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
                            {JSON.stringify(item.changes, null, 2)}
                          </pre>
                        </details>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
        <div>
          共 {pagination.total} 条记录，第 {pagination.page} / {pagination.totalPages} 页
        </div>
        <div className="flex gap-2">
          <Link
            className={`btn-secondary ${pagination.page <= 1 ? "pointer-events-none opacity-40" : ""}`}
            href={buildHref(currentParams, { page: Math.max(1, pagination.page - 1) })}
          >
            上一页
          </Link>
          <Link
            className={`btn-secondary ${pagination.page >= pagination.totalPages ? "pointer-events-none opacity-40" : ""}`}
            href={buildHref(currentParams, { page: Math.min(pagination.totalPages, pagination.page + 1) })}
          >
            下一页
          </Link>
        </div>
      </div>
    </>
  );
}

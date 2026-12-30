import Link from "next/link";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { listAuditLogs } from "@/modules/audit";
import { listUsers } from "@/modules/user";
import {
  DataTable,
  ListPage,
  ListPanel,
  type DataTableColumn
} from "@/shared/components/data-table";
import { SelectField } from "@/shared/components/form-controls";
import { Pagination } from "@/shared/components/pagination";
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
  ["auth", "登录认证"],
  ["session", "登录会话"]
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

const ENTITY_LABELS: Record<string, string> = Object.fromEntries(ENTITY_TYPES);
const ACTION_LABELS: Record<string, string> = Object.fromEntries(ACTION_OPTIONS);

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

  const columns: DataTableColumn<(typeof items)[number]>[] = [
    {
      key: "createdAt",
      header: "时间",
      className: "whitespace-nowrap tabular-nums text-slate-500",
      cell: (item) => formatDateTime(item.createdAt)
    },
    {
      key: "actor",
      header: "操作人",
      cell: (item) =>
        item.actor ? (
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-medium text-brand-700"
              aria-hidden="true"
            >
              {item.actor.displayName.trim().slice(0, 1) || "星"}
            </span>
            <div className="min-w-0">
              <div className="font-medium text-slate-800">{item.actor.displayName}</div>
              <div className="text-xs text-slate-400">{item.actor.username}</div>
            </div>
          </div>
        ) : (
          <span className="text-slate-400">系统</span>
        )
    },
    {
      key: "action",
      header: "动作",
      cell: (item) => (
        <>
          <div className="text-[13px] font-medium text-slate-800">
            {ACTION_LABELS[item.action] ?? item.action}
          </div>
          <code className="mt-0.5 block font-mono text-[11px] text-slate-400">{item.action}</code>
        </>
      )
    },
    {
      key: "entityType",
      header: "对象",
      className: "text-slate-600",
      cell: (item) => ENTITY_LABELS[item.entityType] ?? item.entityType
    },
    {
      key: "entityId",
      header: "对象 ID",
      className: "font-mono text-xs tabular-nums text-slate-500",
      cell: (item) => item.entityId ?? "—"
    },
    {
      key: "requestSource",
      header: "请求来源",
      className: "max-w-56 truncate text-xs text-slate-400",
      cell: (item) => <span title={item.requestSource ?? ""}>{item.requestSource ?? "—"}</span>
    },
    {
      key: "changes",
      header: "变更内容",
      cell: (item) =>
        item.changes ? (
          <details className="text-xs">
            <summary className="cursor-pointer select-none rounded px-1 py-0.5 font-medium text-brand-600 transition-colors hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
              查看变更内容
            </summary>
            <pre className="mt-2 max-h-64 max-w-xl overflow-auto rounded-md border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-600">
              {JSON.stringify(item.changes, null, 2)}
            </pre>
          </details>
        ) : (
          <span className="text-slate-400">—</span>
        )
    }
  ];

  return (
    <ListPage>
      <PageHeader title="审计日志" description="记录登录认证与所有管理员写操作，按时间倒序展示。" />

      <form className="panel mb-4 shrink-0 overflow-hidden" method="get" action="/audit">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5">
          <h2 className="flex items-center gap-2 text-[13px] font-medium text-slate-800">
            <SlidersHorizontal className="h-3.5 w-3.5 text-brand-600" strokeWidth={1.8} aria-hidden="true" />
            筛选条件
          </h2>
          <Link href="/audit" prefetch={false} className="table-action-muted btn-xs gap-1.5 text-xs">
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
            重置
          </Link>
        </div>
        <div className="grid gap-3 border-t border-slate-100 p-4 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_auto] xl:items-end">
          <SelectField
            label="对象类型"
            name="entityType"
            defaultValue={entityType ?? ""}
            options={ENTITY_TYPES.map(([value, label]) => ({ value, label }))}
          />
          <SelectField
            label="动作"
            name="action"
            defaultValue={action ?? ""}
            options={[
              ...ACTION_OPTIONS.map(([value, label]) => ({ value, label })),
              ...(action && !ACTION_OPTIONS.some(([value]) => value === action)
                ? [{ value: action, label: action }]
                : [])
            ]}
          />
          <SelectField
            label="操作人"
            name="actorId"
            defaultValue={actorId ? String(actorId) : ""}
            options={[
              { value: "", label: "全部操作人" },
              ...users.map((user) => ({
                value: user.id.toString(),
                label: `${user.displayName}（${user.username}）`
              }))
            ]}
          />
          <button type="submit" className="btn-primary sm:col-span-2 xl:col-span-1">
            应用筛选
          </button>
        </div>
      </form>

      <ListPanel
        title="操作记录"
        description={`共 ${pagination.total} 条记录`}
        footer={
          items.length > 0 ? (
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              hrefForPage={(nextPage) => buildHref(currentParams, { page: nextPage })}
              pageSize={pageSize}
              pageSizeOptions={[20, 50, 100].map((size) => ({
                value: size,
                label: `${size} 条/页`,
                href: buildHref(currentParams, { pageSize: size, page: undefined })
              }))}
            />
          ) : null
        }
      >
        <DataTable
          columns={columns}
          rows={items}
          rowKey={(item) => String(item.id)}
          rowClassName={() => "align-top transition-colors hover:bg-slate-50/80"}
          minWidth="1080px"
          empty={
            <EmptyState title="暂无审计记录" description="调整筛选条件，或等待管理员执行写操作后查看。" />
          }
        />
      </ListPanel>
    </ListPage>
  );
}

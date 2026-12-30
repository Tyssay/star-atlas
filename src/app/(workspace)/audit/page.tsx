import { redirect } from "next/navigation";
import { listAuditLogs } from "@/modules/audit";
import { AuditFilters } from "@/modules/audit/components/audit-filters";
import { AuditLogTable } from "@/modules/audit/components/audit-log-table";
import { listUsers } from "@/modules/user";
import { ListPage } from "@/shared/components/data-table";
import { PageHeader } from "@/shared/components/ui";
import { requirePageAdmin } from "@/shared/lib/auth";
import { isListPageSize } from "@/shared/lib/list-pagination";
import { toPlain } from "@/shared/lib/plain";

export const metadata = { title: "审计日志" };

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
  const requestedPageSize = Number(rawQuery.pageSize);
  const pageSize = isListPageSize(requestedPageSize) ? requestedPageSize : 20;
  const entityType = rawQuery.entityType || undefined;
  const action = rawQuery.action || undefined;
  const actorId = Number(rawQuery.actorId) > 0 ? Number(rawQuery.actorId) : undefined;
  const sortBy: "created_at" | "action" | "entity_type" =
    rawQuery.sortBy === "action" || rawQuery.sortBy === "entity_type"
      ? rawQuery.sortBy
      : "created_at";
  const sortOrder: "asc" | "desc" = rawQuery.sortOrder === "asc" ? "asc" : "desc";
  const currentParams = Object.fromEntries(
    Object.entries(rawQuery).filter((entry): entry is [string, string] => Boolean(entry[1]))
  );

  const [result, users] = await Promise.all([
    listAuditLogs({
      page,
      pageSize,
      entityType,
      action,
      actorId: actorId ? BigInt(actorId) : undefined,
      sortBy,
      sortOrder
    }),
    listUsers()
  ]);
  const pagination = result.pagination;
  const requestedPage = Number(rawQuery.page);
  if (
    rawQuery.page &&
    (!Number.isFinite(requestedPage) || requestedPage !== pagination.page)
  ) {
    redirect(buildHref(currentParams, { page: pagination.page }));
  }
  const rows = result.items.map((item) => ({
    id: item.id.toString(),
    createdAt: item.createdAt.toISOString(),
    actor: item.actor
      ? {
          displayName: item.actor.displayName,
          username: item.actor.username
        }
      : null,
    action: item.action,
    entityType: item.entityType,
    entityId: item.entityId?.toString() ?? null,
    requestSource: item.requestSource,
    changes: toPlain(item.changes)
  }));

  return (
    <ListPage>
      <PageHeader
        title="审计日志"
        description="记录登录认证与所有管理员写操作，可按时间、动作或对象排序查看。"
      />

      <AuditFilters
        values={{
          entityType: entityType ?? "",
          action: action ?? "",
          actorId: actorId ? String(actorId) : ""
        }}
        users={users.map((user) => ({
          id: user.id.toString(),
          displayName: user.displayName,
          username: user.username
        }))}
        sortBy={sortBy}
        sortOrder={sortOrder}
        pageSize={pageSize}
      />

      <AuditLogTable
        rows={rows}
        page={pagination.page}
        pageSize={pageSize}
        total={pagination.total}
        totalPages={pagination.totalPages}
        currentParams={currentParams}
        sortBy={sortBy}
        sortOrder={sortOrder}
      />
    </ListPage>
  );
}

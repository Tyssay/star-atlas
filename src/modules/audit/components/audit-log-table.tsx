"use client";

import { ScrollText } from "lucide-react";
import {
  AUDIT_ACTION_LABELS,
  AUDIT_ENTITY_LABELS
} from "@/modules/audit/audit-options";
import {
  DataTable,
  ListPanel,
  type DataTableColumn
} from "@/shared/components/data-table";
import { Pagination } from "@/shared/components/pagination";
import { SortableHeaderLink } from "@/shared/components/sortable-header";
import { EmptyState } from "@/shared/components/ui";
import { formatDateTime } from "@/shared/lib/format";
import { LIST_PAGE_SIZES } from "@/shared/lib/list-pagination";

export interface AuditLogTableRow {
  id: string;
  createdAt: string;
  actor: {
    displayName: string;
    username: string;
  } | null;
  action: string;
  entityType: string;
  entityId: string | null;
  requestSource: string | null;
  changes: unknown;
}

function buildHref(
  current: Record<string, string>,
  changes: Record<string, string | number | undefined>
) {
  const params = new URLSearchParams(current);
  for (const [key, value] of Object.entries(changes)) {
    if (value === undefined || value === "") params.delete(key);
    else params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `/audit?${query}` : "/audit";
}

export function AuditLogTable({
  rows,
  page,
  pageSize,
  total,
  totalPages,
  currentParams,
  sortBy,
  sortOrder
}: {
  rows: AuditLogTableRow[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  currentParams: Record<string, string>;
  sortBy: "created_at" | "action" | "entity_type";
  sortOrder: "asc" | "desc";
}) {
  const sortHref = (
    field: "created_at" | "action" | "entity_type",
    defaultOrder: "asc" | "desc"
  ) => {
    const nextOrder =
      sortBy === field ? (sortOrder === "asc" ? "desc" : "asc") : defaultOrder;
    return buildHref(currentParams, { sortBy: field, sortOrder: nextOrder, page: 1 });
  };
  const sortDirection = (field: "created_at" | "action" | "entity_type") =>
    sortBy === field ? sortOrder : undefined;

  const columns: DataTableColumn<AuditLogTableRow>[] = [
    {
      key: "createdAt",
      header: (
        <SortableHeaderLink
          label="时间"
          href={sortHref("created_at", "desc")}
          direction={sortDirection("created_at")}
        />
      ),
      sortDirection: sortDirection("created_at"),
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
      cardLabel: "动作",
      header: (
        <SortableHeaderLink
          label="动作"
          href={sortHref("action", "asc")}
          direction={sortDirection("action")}
        />
      ),
      sortDirection: sortDirection("action"),
      cell: (item) => (
        <>
          <div className="text-[13px] font-medium text-slate-800">
            {AUDIT_ACTION_LABELS[item.action] ?? item.action}
          </div>
          <code className="mt-0.5 block font-mono text-[11px] text-slate-400">{item.action}</code>
        </>
      )
    },
    {
      key: "entityType",
      cardLabel: "对象",
      header: (
        <SortableHeaderLink
          label="对象"
          href={sortHref("entity_type", "asc")}
          direction={sortDirection("entity_type")}
        />
      ),
      sortDirection: sortDirection("entity_type"),
      className: "text-slate-600",
      cell: (item) => AUDIT_ENTITY_LABELS[item.entityType] ?? item.entityType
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
      cell: (item) => (
        <span title={item.requestSource ?? ""}>{item.requestSource ?? "—"}</span>
      )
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
    <ListPanel
      footer={
        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          hrefForPage={(nextPage) => buildHref(currentParams, { page: nextPage })}
          pageSize={pageSize}
          pageSizeOptions={LIST_PAGE_SIZES.map((size) => ({
            value: size,
            label: `${size} 条/页`,
            href: buildHref(currentParams, { pageSize: size, page: undefined })
          }))}
          jump={{ action: "/audit", params: currentParams }}
        />
      }
    >
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(item) => item.id}
        rowClassName={() => "align-top transition-colors hover:bg-slate-50/80"}
        minWidth="1080px"
        empty={
          <EmptyState
            title="暂无审计记录"
            description="调整筛选条件，或等待管理员执行写操作后查看。"
            icon={<ScrollText className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />}
          />
        }
      />
    </ListPanel>
  );
}

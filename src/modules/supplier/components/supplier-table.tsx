"use client";

import Link from "next/link";
import { PackageSearch } from "lucide-react";
import {
  DataTable,
  ListPanel,
  type DataTableColumn
} from "@/shared/components/data-table";
import { Pagination } from "@/shared/components/pagination";
import { SortableHeaderLink } from "@/shared/components/sortable-header";
import { Badge, EmptyState, StarRating } from "@/shared/components/ui";
import type { SupplierQualificationSummary } from "@/shared/lib/domain";
import { LIST_PAGE_SIZES } from "@/shared/lib/list-pagination";
import {
  formatDateTime,
  riskLabels,
  statusLabels
} from "@/shared/lib/format";
import { SupplierQualificationIndicator } from "./qualification-status-indicator";

export interface SupplierTableRow {
  id: string;
  supplierCode: string;
  name: string;
  province: string | null;
  city: string | null;
  ownerName: string | null;
  status: string;
  riskLevel: string;
  currentRating: number;
  updatedAt: string;
  primaryCategoryName: string | null;
  qualificationSummary: SupplierQualificationSummary;
}

function buildQueryHref(
  current: Record<string, string>,
  changes: Record<string, string | number | undefined>
) {
  const params = new URLSearchParams(current);
  for (const [key, value] of Object.entries(changes)) {
    if (value === undefined || value === "") params.delete(key);
    else params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `/suppliers?${query}` : "/suppliers";
}

export function SupplierTable({
  rows,
  page,
  pageSize,
  total,
  totalPages,
  currentParams,
  sortBy,
  sortOrder
}: {
  rows: SupplierTableRow[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  currentParams: Record<string, string>;
  sortBy: string;
  sortOrder: "asc" | "desc";
}) {
  const sortHref = (
    field: "name" | "current_rating" | "updated_at",
    defaultOrder: "asc" | "desc"
  ) => {
    const nextOrder =
      sortBy === field
        ? sortOrder === "asc"
          ? "desc"
          : "asc"
        : defaultOrder;
    return buildQueryHref(currentParams, {
      sortBy: field,
      sortOrder: nextOrder,
      page: 1
    });
  };
  const sortDirection = (field: "name" | "current_rating" | "updated_at") =>
    sortBy === field ? sortOrder : undefined;

  const columns: DataTableColumn<SupplierTableRow>[] = [
    {
      key: "name",
      width: "215px",
      header: (
        <SortableHeaderLink
          label="供应商"
          href={sortHref("name", "asc")}
          direction={sortDirection("name")}
        />
      ),
      sortDirection: sortDirection("name"),
      cell: (supplier) => (
        <>
          <Link
            href={`/suppliers/${supplier.id}`}
            prefetch={false}
            className="font-medium text-slate-900 group-hover:text-brand-700"
          >
            {supplier.name}
          </Link>
          <div className="mt-0.5 text-xs text-slate-400">{supplier.supplierCode}</div>
        </>
      )
    },
    {
      key: "category",
      width: "110px",
      header: "主营分类",
      cell: (supplier) => supplier.primaryCategoryName ?? "—"
    },
    {
      key: "region",
      width: "165px",
      header: "地区 / 负责人",
      cell: (supplier) => (
        <>
          <div>{[supplier.province, supplier.city].filter(Boolean).join(" · ") || "—"}</div>
          <div className="mt-0.5 text-xs text-slate-400">{supplier.ownerName ?? "未指定负责人"}</div>
        </>
      )
    },
    {
      key: "status",
      width: "110px",
      header: "合作状态",
      cell: (supplier) => (
        <Badge tone={supplier.status}>{statusLabels[supplier.status] ?? supplier.status}</Badge>
      )
    },
    {
      key: "risk",
      width: "95px",
      header: "风险",
      cell: (supplier) => (
        <Badge tone={supplier.riskLevel}>
          {riskLabels[supplier.riskLevel] ?? supplier.riskLevel}
        </Badge>
      )
    },
    {
      key: "rating",
      width: "120px",
      header: (
        <SortableHeaderLink
          label="五星评级"
          href={sortHref("current_rating", "desc")}
          direction={sortDirection("current_rating")}
        />
      ),
      sortDirection: sortDirection("current_rating"),
      cell: (supplier) => <StarRating rating={supplier.currentRating} compact />
    },
    {
      key: "qualification",
      width: "155px",
      header: "资质情况",
      className: "whitespace-nowrap",
      cell: (supplier) => <SupplierQualificationIndicator summary={supplier.qualificationSummary} />
    },
    {
      key: "updatedAt",
      width: "130px",
      header: (
        <SortableHeaderLink
          label="最近更新"
          href={sortHref("updated_at", "desc")}
          direction={sortDirection("updated_at")}
        />
      ),
      sortDirection: sortDirection("updated_at"),
      headerClassName: "text-right 2xl:last:pr-8",
      className: "whitespace-nowrap text-right tabular-nums text-slate-500 2xl:last:pr-8",
      cell: (supplier) => formatDateTime(supplier.updatedAt)
    }
  ];

  return (
    <ListPanel
      footer={
        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          hrefForPage={(nextPage) => buildQueryHref(currentParams, { page: nextPage })}
          pageSize={pageSize}
          pageSizeOptions={LIST_PAGE_SIZES.map((size) => ({
            value: size,
            label: `${size} 条/页`,
            href: buildQueryHref(currentParams, { pageSize: size, page: undefined })
          }))}
          jump={{ action: "/suppliers", params: currentParams }}
        />
      }
    >
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(supplier) => supplier.id}
        minWidth="1100px"
        rowClassName={() => "group transition-colors hover:bg-slate-50/80"}
        empty={
          <EmptyState
            title="没有找到匹配的供应商"
            description="请尝试缩短关键词或清除部分筛选条件。"
            icon={<PackageSearch className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />}
            action={
              <Link href="/suppliers" className="btn-secondary" prefetch={false}>
                清除筛选
              </Link>
            }
          />
        }
        mobileCard={(supplier) => (
          <Link
            href={`/suppliers/${supplier.id}`}
            prefetch={false}
            className="block rounded-lg border border-slate-200 bg-white p-3.5 transition-colors hover:border-brand-300 hover:bg-brand-50/30"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold text-slate-900">{supplier.name}</div>
                <div className="mt-1 text-xs text-slate-400">{supplier.supplierCode}</div>
              </div>
              <Badge tone={supplier.status}>
                {statusLabels[supplier.status] ?? supplier.status}
              </Badge>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-y-2 text-xs text-slate-600">
              <span>{supplier.primaryCategoryName ?? "未分类"}</span>
              <span className="text-right">{supplier.city ?? "地区未填"}</span>
              <StarRating rating={supplier.currentRating} compact />
              <SupplierQualificationIndicator
                summary={supplier.qualificationSummary}
                className="justify-self-end"
              />
            </div>
          </Link>
        )}
      />
    </ListPanel>
  );
}

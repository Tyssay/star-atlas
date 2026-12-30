"use client";

import Link from "next/link";
import { ArrowUpRight, Building2 } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/shared/components/data-table";
import { Badge, EmptyState, StarRating } from "@/shared/components/ui";
import { formatDateTime, riskLabels, statusLabels } from "@/shared/lib/format";

interface RecentSupplierRow {
  id: string;
  supplierCode: string;
  name: string;
  status: string;
  riskLevel: string;
  currentRating: number;
  updatedAt: string;
}

export function DashboardRecentSuppliers({ rows }: { rows: RecentSupplierRow[] }) {
  const columns: DataTableColumn<RecentSupplierRow>[] = [
    {
      key: "supplier",
      header: "供应商",
      cell: (supplier) => (
        <>
          <Link
            href={`/suppliers/${supplier.id}`}
            prefetch={false}
            className="font-medium text-slate-900 hover:text-brand-700"
          >
            {supplier.name}
          </Link>
          <div className="mt-0.5 text-xs text-slate-400">{supplier.supplierCode}</div>
        </>
      )
    },
    {
      key: "status",
      header: "合作状态",
      cell: (supplier) => (
        <Badge tone={supplier.status}>{statusLabels[supplier.status] ?? supplier.status}</Badge>
      )
    },
    {
      key: "risk",
      header: "风险",
      cell: (supplier) => (
        <Badge tone={supplier.riskLevel}>
          {riskLabels[supplier.riskLevel] ?? supplier.riskLevel}
        </Badge>
      )
    },
    {
      key: "rating",
      header: "评级",
      cell: (supplier) => <StarRating rating={supplier.currentRating} compact />
    },
    {
      key: "updatedAt",
      header: "更新时间",
      headerClassName: "text-right",
      className: "whitespace-nowrap text-right tabular-nums text-slate-500",
      cell: (supplier) => formatDateTime(supplier.updatedAt)
    }
  ];

  return (
    <section className="panel flex flex-col overflow-hidden">
      <div className="panel-header items-center px-4 py-3">
        <div>
          <h2 className="section-title">最近更新的供应商</h2>
          <p className="mt-0.5 text-xs text-slate-500">按最近更新时间排序</p>
        </div>
        <Link
          href="/suppliers"
          prefetch={false}
          className="inline-flex items-center gap-1 text-[13px] font-medium text-brand-600 hover:text-brand-700"
        >
          查看全部
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
        </Link>
      </div>
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(supplier) => supplier.id}
        minWidth="720px"
        empty={
          <EmptyState
            title="暂无供应商"
            description="新增供应商后，最近更新的档案会显示在这里。"
            icon={<Building2 className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />}
          />
        }
        mobileCard={(supplier) => (
          <Link
            href={`/suppliers/${supplier.id}`}
            prefetch={false}
            className="block rounded-md border border-slate-200 bg-white p-3 transition-colors hover:border-brand-300"
          >
            <div className="min-w-0">
              <div className="truncate font-medium text-slate-900">{supplier.name}</div>
              <div className="mt-0.5 text-xs text-slate-400">{supplier.supplierCode}</div>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <Badge tone={supplier.status}>
                {statusLabels[supplier.status] ?? supplier.status}
              </Badge>
              <Badge tone={supplier.riskLevel}>
                {riskLabels[supplier.riskLevel] ?? supplier.riskLevel}
              </Badge>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <StarRating rating={supplier.currentRating} compact />
              <span className="whitespace-nowrap text-xs tabular-nums text-slate-400">
                {formatDateTime(supplier.updatedAt)}
              </span>
            </div>
          </Link>
        )}
      />
    </section>
  );
}

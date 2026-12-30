import Link from "next/link";
import { ArrowUpRight, Building2, Plus, Star } from "lucide-react";
import { getDashboardData } from "@/modules/dashboard";
import { DashboardCharts } from "@/modules/dashboard/components/dashboard-charts";
import { AtlasBackdrop } from "@/shared/components/atlas-backdrop";
import { DataTable, type DataTableColumn } from "@/shared/components/data-table";
import { Badge, EmptyState, PageHeader, StarRating } from "@/shared/components/ui";
import { requirePageUser } from "@/shared/lib/auth";
import { formatDate, formatDateTime, statusLabels } from "@/shared/lib/format";
import { toPlain } from "@/shared/lib/plain";

export const metadata = { title: "工作台" };

function AverageStarMeter({ value }: { value: number }) {
  const width = `${Math.max(0, Math.min(100, (value / 5) * 100))}%`;
  return (
    <div
      className="relative inline-block"
      role="img"
      aria-label={`平均星级 ${value.toFixed(2)}，满分 5 星`}
    >
      <div className="flex gap-1 text-white/20" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star key={star} className="h-4 w-4" strokeWidth={1.6} />
        ))}
      </div>
      <div className="absolute inset-y-0 left-0 overflow-hidden" style={{ width }} aria-hidden="true">
        <div className="flex w-max gap-1 text-amber-300">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} className="h-4 w-4 fill-current" strokeWidth={1.6} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default async function DashboardPage() {
  const user = await requirePageUser();
  const data = toPlain(await getDashboardData());
  const recentSupplierColumns: DataTableColumn<(typeof data.recentSuppliers)[number]>[] = [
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
      header: "状态",
      cell: (supplier) => <Badge tone={supplier.status}>{statusLabels[supplier.status]}</Badge>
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
  const ratedSuppliers = Math.max(
    0,
    data.metrics.totalSuppliers - data.metrics.unratedSuppliers
  );
  const metricMeta = [
    { value: data.metrics.totalSuppliers, label: "供应商总数", hint: "当前有效档案", accent: "text-slate-900" },
    { value: data.metrics.activeSuppliers, label: "正常合作", hint: "状态为正常合作", accent: "text-emerald-600" },
    { value: ratedSuppliers, label: "已评级", hint: "具有有效星级", accent: "text-brand-600" },
    { value: data.metrics.unratedSuppliers, label: "未评级", hint: "等待管理员评级", accent: "text-slate-600" },
    { value: data.metrics.highRiskSuppliers, label: "高风险", hint: "需要重点关注", accent: "text-red-600" },
    { value: data.metrics["expiring" + "Within90"], label: "90 天内到期资质", hint: "含 30 天内到期", accent: "text-amber-600" }
  ];

  return (
    <>
      <PageHeader
        title="供应商态势"
        description={`${user.displayName}，这里汇总供应商主数据、五星评级和资质风险的实时变化。`}
        actions={
          user.role === "admin" ? (
            <Link href="/suppliers/new" prefetch={false} className="btn-primary">
              <Plus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              新增供应商
            </Link>
          ) : undefined
        }
      />

      <section className="grid gap-4 xl:grid-cols-[minmax(300px,0.82fr)_minmax(0,1.78fr)]">
        <div className="on-dark relative min-h-[232px] overflow-hidden rounded-xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-5 text-white shadow-card sm:p-6">
          <AtlasBackdrop className="absolute inset-0 h-full w-full text-white opacity-40" />
          <div
            className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative flex h-full flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-white/65">已评级供应商平均星级</div>
              <div className="mt-4 flex items-end gap-2.5">
                <span className="text-[3.25rem] font-semibold leading-none tracking-[-0.03em] tabular-nums">
                  {data.metrics.averageRating.toFixed(2)}
                </span>
                <span className="pb-1 text-[13px] text-white/50">/ 5.00</span>
              </div>
              <div className="mt-4">
                <AverageStarMeter value={data.metrics.averageRating} />
              </div>
              <div className="mt-2.5 text-xs text-white/60">
                已评级 {ratedSuppliers} 家 · 未评级 {data.metrics.unratedSuppliers} 家
              </div>
            </div>
            <div className="mt-6 border-t border-white/15 pt-3 text-[11px] leading-5 text-white/55">
              星级来自不可覆盖的历史评级记录
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-3">
          {metricMeta.map((metric) => (
            <div key={metric.label} className="flex min-h-[108px] flex-col justify-between bg-white p-4">
              <div className="text-xs font-medium text-slate-500">{metric.label}</div>
              <div>
                <div className={`text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums ${metric.accent}`}>
                  {metric.value}
                </div>
                <div className="mt-2 text-[11px] text-slate-400">{metric.hint}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-4">
        <DashboardCharts
          ratingDistribution={data.ratingDistribution}
          categoryDistribution={data.categoryDistribution}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_0.6fr]">
        <section className="panel overflow-hidden">
          <div className="panel-header">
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
            columns={recentSupplierColumns}
            rows={data.recentSuppliers}
            rowKey={(supplier) => String(supplier.id)}
            minWidth="620px"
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
                className="block rounded-lg border border-slate-200 bg-white p-3 transition-colors hover:border-brand-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate font-medium text-slate-900">{supplier.name}</div>
                    <div className="mt-0.5 text-xs text-slate-400">{supplier.supplierCode}</div>
                  </div>
                  <Badge tone={supplier.status}>{statusLabels[supplier.status]}</Badge>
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

        <section className="panel p-5">
          <h2 className="section-title">资质健康度</h2>
          <p className="mt-0.5 text-xs text-slate-500">按参考日期 {formatDate(data.referenceDate)} 计算</p>
          <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
            {[
              [data.qualificationCounts.valid, "bg-emerald-500"],
              [data.qualificationCounts.longTerm, "bg-brand-500"],
              [data.qualificationCounts.expiring90, "bg-amber-400"],
              [data.qualificationCounts.expiring30, "bg-orange-500"],
              [data.qualificationCounts.expired, "bg-red-500"]
            ].map(([count, color], index) => {
              const total = Object.values(data.qualificationCounts).reduce((sum, value) => sum + value, 0);
              return (
                <span
                  key={index}
                  className={String(color)}
                  style={{ width: `${total ? (Number(count) / total) * 100 : 0}%` }}
                />
              );
            })}
          </div>
          <div className="mt-4 space-y-3">
            {[
              ["有效", data.qualificationCounts.valid, "bg-emerald-500"],
              ["长期有效", data.qualificationCounts.longTerm, "bg-brand-500"],
              ["90 天内到期", data.qualificationCounts.expiring90, "bg-amber-400"],
              ["30 天内到期", data.qualificationCounts.expiring30, "bg-orange-500"],
              ["已过期", data.qualificationCounts.expired, "bg-red-500"]
            ].map(([label, count, color]) => (
              <div key={String(label)} className="flex items-center justify-between text-[13px]">
                <span className="flex items-center gap-2 text-slate-600">
                  <i className={`h-2 w-2 rounded-full ${color}`} aria-hidden="true" />
                  {label}
                </span>
                <strong className="font-medium tabular-nums text-slate-800">{count}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

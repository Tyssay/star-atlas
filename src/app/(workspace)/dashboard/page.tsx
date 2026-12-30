import Link from "next/link";
import { Plus, Star } from "lucide-react";
import { getDashboardData } from "@/modules/dashboard";
import { DashboardCharts } from "@/modules/dashboard/components/dashboard-charts";
import { AtlasBackdrop } from "@/shared/components/atlas-backdrop";
import { Badge, PageHeader, StarRating } from "@/shared/components/ui";
import { requirePageUser } from "@/shared/lib/auth";
import { formatDate, statusLabels } from "@/shared/lib/format";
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
        {[1, 2, 3, 4, 5].map((star) => <Star key={star} className="h-5 w-5" strokeWidth={1.6} />)}
      </div>
      <div className="absolute inset-y-0 left-0 overflow-hidden" style={{ width }} aria-hidden="true">
        <div className="flex w-max gap-1 text-star">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} className="h-5 w-5 fill-current" strokeWidth={1.6} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default async function DashboardPage() {
  const user = await requirePageUser();
  const data = toPlain(await getDashboardData());
  const ratedSuppliers = Math.max(
    0,
    data.metrics.totalSuppliers - data.metrics.unratedSuppliers
  );
  const metricMeta = [
    { value: data.metrics.totalSuppliers, label: "供应商总数", hint: "当前有效档案", accent: "text-slate-900" },
    { value: data.metrics.activeSuppliers, label: "正常合作", hint: "状态为正常合作", accent: "text-emerald-700" },
    { value: ratedSuppliers, label: "已评级", hint: "具有有效星级", accent: "text-brand-700" },
    { value: data.metrics.unratedSuppliers, label: "未评级", hint: "等待管理员评级", accent: "text-slate-700" },
    { value: data.metrics.highRiskSuppliers, label: "高风险", hint: "需要重点关注", accent: "text-red-700" },
    { value: data.metrics["expiring" + "Within90"], label: "90 天内到期资质", hint: "含 30 天内到期", accent: "text-amber-700" }
  ];

  return (
    <>
      <PageHeader
        title="供应商态势"
        description={`${user.displayName}，这里汇总供应商主数据、五星评级和资质风险的实时变化。`}
        actions={
          user.role === "admin" ? (
            <Link href="/suppliers/new" prefetch={false} className="btn-primary">
              <Plus className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              新增供应商
            </Link>
          ) : undefined
        }
      />

      <section className="grid gap-4 xl:grid-cols-[minmax(320px,0.9fr)_minmax(0,1.7fr)]">
        <div className="relative min-h-64 overflow-hidden rounded-md bg-brand-950 p-5 text-white sm:p-6">
          <AtlasBackdrop className="absolute inset-0 h-full w-full text-white opacity-60" />
          <div className="relative flex h-full flex-col justify-between">
            <div>
              <div className="text-sm text-white/60">已评级供应商平均星级</div>
              <div className="mt-4 flex items-end gap-3">
                <span className="font-display text-6xl font-semibold leading-none tracking-[-0.04em]">
                  {data.metrics.averageRating.toFixed(2)}
                </span>
                <span className="pb-1 text-sm text-white/45">/ 5.00</span>
              </div>
              <div className="mt-5">
                <AverageStarMeter value={data.metrics.averageRating} />
              </div>
              <div className="mt-3 text-xs text-white/55">
                已评级 {ratedSuppliers} 家 · 未评级 {data.metrics.unratedSuppliers} 家
              </div>
            </div>
            <div className="mt-8 border-t border-white/10 pt-4 text-xs leading-5 text-white/50">
              星级来自不可覆盖的历史评级记录
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-slate-200 bg-slate-200 sm:grid-cols-3">
          {metricMeta.map((metric) => (
            <div key={metric.label} className="min-h-[124px] bg-white p-4">
              <div className="text-xs font-medium text-slate-500">{metric.label}</div>
              <div className={`mt-3 text-3xl font-semibold tracking-[-0.03em] tabular-nums ${metric.accent}`}>
                {metric.value}
              </div>
              <div className="mt-2 text-[11px] text-slate-400">{metric.hint}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-5">
        <DashboardCharts
          ratingDistribution={data.ratingDistribution}
          categoryDistribution={data.categoryDistribution}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
        <section className="panel overflow-hidden">
          <div className="panel-header">
            <div>
              <h2 className="section-title">最近更新的供应商</h2>
              <p className="mt-1 text-xs text-slate-500">按最近更新时间排序</p>
            </div>
            <Link href="/suppliers" prefetch={false} className="table-action">查看全部</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-sm">
              <thead className="table-head">
                <tr>
                  <th className="px-5 py-3">供应商</th>
                  <th className="px-3 py-3">状态</th>
                  <th className="px-3 py-3">评级</th>
                  <th className="px-5 py-3 text-right">更新时间</th>
                </tr>
              </thead>
              <tbody>
                {data.recentSuppliers.map((supplier) => (
                  <tr key={supplier.id} className="transition-colors hover:bg-brand-50/50">
                    <td className="table-cell pl-5">
                      <Link
                        href={`/suppliers/${supplier.id}`}
                        prefetch={false}
                        className="font-semibold text-slate-800 hover:text-brand-700"
                      >
                        {supplier.name}
                      </Link>
                      <div className="mt-0.5 text-xs text-slate-400">{supplier.supplierCode}</div>
                    </td>
                    <td className="table-cell"><Badge tone={supplier.status}>{statusLabels[supplier.status]}</Badge></td>
                    <td className="table-cell"><StarRating rating={supplier.currentRating} compact /></td>
                    <td className="table-cell pr-5 text-right text-slate-500">{formatDate(supplier.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel p-5 sm:p-6">
          <h2 className="section-title">资质健康度</h2>
          <p className="mt-1 text-xs text-slate-500">按参考日期 {formatDate(data.referenceDate)} 计算</p>
          <div className="mt-5 flex h-2 overflow-hidden rounded-sm bg-slate-100" aria-hidden="true">
            {[
              [data.qualificationCounts.valid, "bg-emerald-500"],
              [data.qualificationCounts.longTerm, "bg-brand-500"],
              [data.qualificationCounts.expiring90, "bg-amber-400"],
              [data.qualificationCounts.expiring30, "bg-orange-500"],
              [data.qualificationCounts.expired, "bg-red-600"]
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
          <div className="mt-5 space-y-4">
            {[
              ["有效", data.qualificationCounts.valid, "bg-emerald-500"],
              ["长期有效", data.qualificationCounts.longTerm, "bg-teal-500"],
              ["90 天内到期", data.qualificationCounts.expiring90, "bg-amber-400"],
              ["30 天内到期", data.qualificationCounts.expiring30, "bg-orange-500"],
              ["已过期", data.qualificationCounts.expired, "bg-red-500"]
            ].map(([label, count, color]) => (
              <div key={String(label)} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-600">
                  <i className={`h-2.5 w-2.5 rounded-full ${color}`} />
                  {label}
                </span>
                <strong className="tabular-nums text-slate-800">{count}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

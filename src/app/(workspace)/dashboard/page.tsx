import Link from "next/link";
import { getDashboardData } from "@/modules/dashboard";
import { DashboardCharts } from "@/modules/dashboard/components/dashboard-charts";
import { Badge, PageHeader, StarRating } from "@/shared/components/ui";
import { requirePageUser } from "@/shared/lib/auth";
import { formatDate, statusLabels } from "@/shared/lib/format";
import { toPlain } from "@/shared/lib/plain";

export const metadata = { title: "工作台" };

export default async function DashboardPage() {
  const user = await requirePageUser();
  const data = toPlain(await getDashboardData());
  const metricMeta = [
    { value: data.metrics.totalSuppliers, label: "供应商总数", hint: "当前有效档案", accent: "text-brand-700" },
    { value: data.metrics.activeSuppliers, label: "正常合作", hint: "状态为正常合作", accent: "text-emerald-700" },
    { value: data.metrics.unratedSuppliers, label: "未评级", hint: "等待管理员评级", accent: "text-slate-700" },
    { value: data.metrics.averageRating.toFixed(2), label: "平均星级", hint: "仅统计已评级供应商", accent: "text-star" },
    { value: data.metrics.highRiskSuppliers, label: "高风险", hint: "需要重点关注", accent: "text-red-700" },
    { value: data.metrics["expiring" + "Within90"], label: "90 天内到期资质", hint: "含 30 天内到期", accent: "text-amber-700" }
  ];

  return (
    <>
      <PageHeader
        title={`早上好，${user.displayName}`}
        description="这是供应商主数据与资质风险的实时概览。"
        actions={
          user.role === "admin" ? (
            <Link href="/suppliers/new" className="btn-primary">新增供应商</Link>
          ) : undefined
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {metricMeta.map((metric) => (
          <div key={metric.label} className="panel p-4">
            <div className="text-sm text-slate-500">{metric.label}</div>
            <div className={`mt-2 text-3xl font-semibold tabular-nums ${metric.accent}`}>
              {metric.value}
            </div>
            <div className="mt-2 text-xs text-slate-400">{metric.hint}</div>
          </div>
        ))}
      </section>

      <div className="mt-5">
        <DashboardCharts
          ratingDistribution={data.ratingDistribution}
          categoryDistribution={data.categoryDistribution}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
        <section className="panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-semibold text-slate-900">最近更新的供应商</h2>
              <p className="mt-1 text-xs text-slate-500">按最近更新时间排序</p>
            </div>
            <Link href="/suppliers" className="text-sm font-medium text-brand-600 hover:text-brand-700">查看全部</Link>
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
                  <tr key={supplier.id}>
                    <td className="table-cell pl-5">
                      <Link href={`/suppliers/${supplier.id}`} className="font-medium text-slate-800 hover:text-brand-700">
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

        <section className="panel p-5">
          <h2 className="font-semibold text-slate-900">资质健康度</h2>
          <p className="mt-1 text-xs text-slate-500">按参考日期 {formatDate(data.referenceDate)} 计算</p>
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

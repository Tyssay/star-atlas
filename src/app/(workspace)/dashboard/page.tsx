import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CalendarClock,
  ChevronRight,
  CircleHelp,
  Plus,
  ScrollText,
  ShieldAlert,
  Star,
  Tags,
  Upload
} from "lucide-react";
import { getDashboardData } from "@/modules/dashboard";
import { BeijingClock } from "@/modules/dashboard/components/beijing-clock";
import { DashboardCharts } from "@/modules/dashboard/components/dashboard-charts";
import { AtlasBackdrop } from "@/shared/components/atlas-backdrop";
import { DataTable, type DataTableColumn } from "@/shared/components/data-table";
import { Badge, EmptyState, PageHeader, StarRating } from "@/shared/components/ui";
import { requirePageUser } from "@/shared/lib/auth";
import {
  formatDate,
  formatDateTime,
  riskLabels,
  statusLabels
} from "@/shared/lib/format";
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

function percentage(value: number, total: number) {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}

export default async function DashboardPage() {
  const user = await requirePageUser();
  const data = toPlain(await getDashboardData());
  const totalSuppliers = data.metrics.totalSuppliers;
  const ratedSuppliers = Math.max(0, totalSuppliers - data.metrics.unratedSuppliers);
  const expiringWithin90 = data.metrics["expiring" + "Within90"];

  const metricMeta = [
    {
      value: totalSuppliers,
      label: "供应商总数",
      hint: "当前有效档案",
      icon: Building2,
      valueClass: "text-slate-900",
      iconClass: "border-slate-200 bg-slate-50 text-slate-500"
    },
    {
      value: data.metrics.activeSuppliers,
      label: "正常合作",
      hint: `占全部 ${percentage(data.metrics.activeSuppliers, totalSuppliers)}%`,
      icon: BadgeCheck,
      valueClass: "text-emerald-600",
      iconClass:
        "border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300"
    },
    {
      value: ratedSuppliers,
      label: "已评级",
      hint: `覆盖率 ${percentage(ratedSuppliers, totalSuppliers)}%`,
      icon: Star,
      valueClass: "text-brand-600",
      iconClass: "border-brand-200 bg-brand-50 text-brand-600"
    },
    {
      value: data.metrics.unratedSuppliers,
      label: "未评级",
      hint: `占全部 ${percentage(data.metrics.unratedSuppliers, totalSuppliers)}%`,
      icon: CircleHelp,
      valueClass: "text-slate-700",
      iconClass: "border-slate-200 bg-slate-50 text-slate-500"
    },
    {
      value: data.metrics.highRiskSuppliers,
      label: "高风险供应商",
      hint: `占全部 ${percentage(data.metrics.highRiskSuppliers, totalSuppliers)}%`,
      icon: ShieldAlert,
      valueClass: "text-red-600",
      iconClass:
        "border-red-200 bg-red-50 text-red-600 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300"
    },
    {
      value: expiringWithin90,
      label: "90 天内到期",
      hint: `30 天内 ${data.qualificationCounts.expiring30} 项`,
      icon: CalendarClock,
      valueClass: "text-amber-600",
      iconClass:
        "border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300"
    }
  ];

  const attentionItems = [
    {
      label: "高风险供应商",
      description: "建议优先核查合作风险",
      count: data.metrics.highRiskSuppliers,
      href: "/suppliers?risk=high",
      icon: ShieldAlert,
      iconClass:
        "border-red-200 bg-red-50 text-red-600 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300"
    },
    {
      label: "已过期资质",
      description: "需要补充或更新证明材料",
      count: data.qualificationCounts.expired,
      href: "/suppliers?qualificationStatus=expired",
      icon: CalendarClock,
      iconClass:
        "border-red-200 bg-red-50 text-red-600 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300"
    },
    {
      label: "30 天内到期资质",
      description: "建议尽快完成续期",
      count: data.qualificationCounts.expiring30,
      href: "/suppliers?qualificationStatus=expiring_30",
      icon: CalendarClock,
      iconClass:
        "border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300"
    },
    {
      label: "未评级供应商",
      description: "等待管理员完成五星评级",
      count: data.metrics.unratedSuppliers,
      href: "/suppliers?rating=unrated",
      icon: Star,
      iconClass: "border-slate-200 bg-slate-50 text-slate-500"
    }
  ];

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
      header: "合作状态",
      cell: (supplier) => <Badge tone={supplier.status}>{statusLabels[supplier.status]}</Badge>
    },
    {
      key: "risk",
      header: "风险",
      cell: (supplier) => (
        <Badge tone={supplier.riskLevel}>{riskLabels[supplier.riskLevel]}</Badge>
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
    <>
      <PageHeader
        title="供应商态势"
        description={`${user.displayName}，这里汇总供应商主数据、五星评级和资质风险的实时变化。`}
        actions={<BeijingClock initialTime={new Date().toISOString()} />}
      />

      <section className="grid gap-3 xl:grid-cols-[minmax(280px,0.78fr)_minmax(0,2.22fr)]">
        <div className="on-dark relative flex min-h-[204px] overflow-hidden rounded-lg bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-5 text-white shadow-card">
          <AtlasBackdrop className="absolute inset-0 h-full w-full text-white opacity-35" />
          <div className="relative flex h-full w-full flex-col">
            <div className="flex items-start justify-between gap-3">
              <div className="text-xs font-medium text-white/65">已评级供应商平均星级</div>
              <span className="rounded border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-medium text-white/70">
                实时评分
              </span>
            </div>
            <div className="mt-3 flex items-end gap-2">
              <span className="text-[3.1rem] font-semibold leading-none tracking-[-0.03em] tabular-nums">
                {data.metrics.averageRating.toFixed(2)}
              </span>
              <span className="pb-1 text-[13px] text-white/50">/ 5.00</span>
            </div>
            <div className="mt-3">
              <AverageStarMeter value={data.metrics.averageRating} />
            </div>
            <div className="mt-auto grid grid-cols-2 border-t border-white/15 pt-3">
              <div>
                <div className="text-lg font-semibold leading-none tabular-nums">
                  {ratedSuppliers}
                </div>
                <div className="mt-1 text-[11px] text-white/55">已评级</div>
              </div>
              <div className="border-l border-white/15 pl-4">
                <div className="text-lg font-semibold leading-none tabular-nums">
                  {data.metrics.unratedSuppliers}
                </div>
                <div className="mt-1 text-[11px] text-white/55">未评级</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:grid-cols-3">
          {metricMeta.map((metric) => {
            const Icon = metric.icon;
            return (
              <div
                key={metric.label}
                className="flex min-h-[98px] flex-col justify-between bg-white p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500">{metric.label}</span>
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded border ${metric.iconClass}`}
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-end justify-between gap-x-2 gap-y-1">
                  <strong
                    className={`text-[25px] font-semibold leading-none tracking-[-0.02em] tabular-nums ${metric.valueClass}`}
                  >
                    {metric.value}
                  </strong>
                  <span className="text-[11px] text-slate-400">{metric.hint}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="mt-3">
        <DashboardCharts
          ratingDistribution={data.ratingDistribution}
          categoryDistribution={data.categoryDistribution}
          qualificationCounts={data.qualificationCounts}
          referenceDate={formatDate(data.referenceDate)}
        />
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.55fr)]">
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
            columns={recentSupplierColumns}
            rows={data.recentSuppliers}
            rowKey={(supplier) => String(supplier.id)}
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
                  <Badge tone={supplier.status}>{statusLabels[supplier.status]}</Badge>
                  <Badge tone={supplier.riskLevel}>{riskLabels[supplier.riskLevel]}</Badge>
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

        <section className="panel overflow-hidden">
          <div className="panel-header items-start px-4 py-3">
            <div>
              <h2 className="section-title">重点关注</h2>
              <p className="mt-0.5 text-xs text-slate-500">需要进一步核实的档案</p>
            </div>
            <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-500">
              4 类
            </span>
          </div>
          <div role="list" aria-label="重点关注事项" className="flex-1">
            {attentionItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  prefetch={false}
                  role="listitem"
                  className="group flex items-center gap-3 border-b border-slate-100 px-4 py-2.5 transition-colors last:border-b-0 hover:bg-slate-50"
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded border ${item.iconClass}`}
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-medium text-slate-800">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-slate-400">
                      {item.description}
                    </span>
                  </span>
                  <strong className="shrink-0 text-lg font-semibold tabular-nums text-slate-800">
                    {item.count}
                  </strong>
                  <ChevronRight
                    className="h-3.5 w-3.5 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-500"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </div>

          {user.role === "admin" ? (
            <div className="mt-auto grid grid-cols-2 gap-2 border-t border-slate-200 bg-slate-50 p-3">
              <Link
                href="/suppliers/new"
                prefetch={false}
                className="btn-secondary min-h-8 justify-start px-2.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                新增供应商
              </Link>
              <Link
                href="/import"
                prefetch={false}
                className="btn-secondary min-h-8 justify-start px-2.5 text-xs"
              >
                <Upload className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                批量导入
              </Link>
              <Link
                href="/categories"
                prefetch={false}
                className="btn-secondary min-h-8 justify-start px-2.5 text-xs"
              >
                <Tags className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                分类管理
              </Link>
              <Link
                href="/audit"
                prefetch={false}
                className="btn-secondary min-h-8 justify-start px-2.5 text-xs"
              >
                <ScrollText className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                审计日志
              </Link>
            </div>
          ) : null}
        </section>
      </div>
    </>
  );
}

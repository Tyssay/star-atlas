"use client";

import {
  BadgeCheck,
  Building2,
  CalendarClock,
  CircleHelp,
  ShieldAlert,
  Star
} from "lucide-react";
import { AtlasBackdrop } from "@/shared/components/atlas-backdrop";

export interface DashboardSummaryMetrics {
  totalSuppliers: number;
  activeSuppliers: number;
  unratedSuppliers: number;
  highRiskSuppliers: number;
  averageRating: number;
  qualificationExpiring: number;
  qualificationExpiring30: number;
}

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

export function DashboardSummary({ metrics }: { metrics: DashboardSummaryMetrics }) {
  const totalSuppliers = metrics.totalSuppliers;
  const ratedSuppliers = Math.max(0, totalSuppliers - metrics.unratedSuppliers);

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
      value: metrics.activeSuppliers,
      label: "正常合作",
      hint: `占全部 ${percentage(metrics.activeSuppliers, totalSuppliers)}%`,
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
      value: metrics.unratedSuppliers,
      label: "未评级",
      hint: `占全部 ${percentage(metrics.unratedSuppliers, totalSuppliers)}%`,
      icon: CircleHelp,
      valueClass: "text-slate-700",
      iconClass: "border-slate-200 bg-slate-50 text-slate-500"
    },
    {
      value: metrics.highRiskSuppliers,
      label: "高风险供应商",
      hint: `占全部 ${percentage(metrics.highRiskSuppliers, totalSuppliers)}%`,
      icon: ShieldAlert,
      valueClass: "text-red-600",
      iconClass:
        "border-red-200 bg-red-50 text-red-600 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300"
    },
    {
      value: metrics.qualificationExpiring,
      label: "资质临期供应商",
      hint: `30 天内 ${metrics.qualificationExpiring30} 家`,
      icon: CalendarClock,
      valueClass: "text-amber-600",
      iconClass:
        "border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300"
    }
  ];

  return (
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
              {metrics.averageRating.toFixed(2)}
            </span>
            <span className="pb-1 text-[13px] text-white/50">/ 5.00</span>
          </div>
          <div className="mt-3">
            <AverageStarMeter value={metrics.averageRating} />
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
                {metrics.unratedSuppliers}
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
  );
}

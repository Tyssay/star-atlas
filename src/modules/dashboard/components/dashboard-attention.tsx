"use client";

import Link from "next/link";
import {
  CalendarClock,
  ChevronRight,
  Plus,
  ScrollText,
  ShieldAlert,
  Star,
  Tags,
  Upload
} from "lucide-react";

export interface DashboardAttentionCounts {
  highRiskSuppliers: number;
  expiredQualificationSuppliers: number;
  expiringQualificationSuppliers: number;
  expiringWithin30Suppliers: number;
  unratedSuppliers: number;
}

export function DashboardAttention({
  counts,
  isAdmin
}: {
  counts: DashboardAttentionCounts;
  isAdmin: boolean;
}) {
  const attentionItems = [
    {
      label: "高风险供应商",
      description: "建议优先核查合作风险",
      count: counts.highRiskSuppliers,
      href: "/suppliers?risk=high",
      icon: ShieldAlert,
      iconClass:
        "border-red-200 bg-red-50 text-red-600 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300"
    },
    {
      label: "资质已过期",
      description: "需要补充或更新证明材料",
      count: counts.expiredQualificationSuppliers,
      href: "/suppliers?qualificationStatus=expired",
      icon: CalendarClock,
      iconClass:
        "border-red-200 bg-red-50 text-red-600 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300"
    },
    {
      label: "资质即将到期",
      description: `90 天内到期，其中 30 天内 ${counts.expiringWithin30Suppliers} 家`,
      count: counts.expiringQualificationSuppliers,
      href: "/suppliers?qualificationStatus=expiring",
      icon: CalendarClock,
      iconClass:
        "border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300"
    },
    {
      label: "未评级供应商",
      description: "等待管理员完成五星评级",
      count: counts.unratedSuppliers,
      href: "/suppliers?rating=unrated",
      icon: Star,
      iconClass: "border-slate-200 bg-slate-50 text-slate-500"
    }
  ];

  return (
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

      {isAdmin ? (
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
  );
}

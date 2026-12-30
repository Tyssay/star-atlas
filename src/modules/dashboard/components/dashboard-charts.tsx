"use client";

import { ShieldCheck } from "lucide-react";

type QualificationCounts = {
  expired: number;
  expiring30: number;
  expiring90: number;
  valid: number;
  longTerm: number;
};

function share(count: number, total: number) {
  return total > 0 ? Math.round((count / total) * 100) : 0;
}

export function DashboardCharts({
  ratingDistribution,
  categoryDistribution,
  qualificationCounts,
  referenceDate
}: {
  ratingDistribution: { label: string; count: number }[];
  categoryDistribution: { name: string; count: number }[];
  qualificationCounts: QualificationCounts;
  referenceDate: string;
}) {
  const maxRatingCount = Math.max(1, ...ratingDistribution.map((item) => item.count));
  const maxCategoryCount = Math.max(1, ...categoryDistribution.map((item) => item.count));
  const ratingTotal = ratingDistribution.reduce((sum, item) => sum + item.count, 0);
  const qualificationTotal = Object.values(qualificationCounts).reduce(
    (sum, count) => sum + count,
    0
  );
  const qualificationRows = [
    { label: "有效", count: qualificationCounts.valid, color: "bg-emerald-500" },
    { label: "长期有效", count: qualificationCounts.longTerm, color: "bg-brand-500" },
    { label: "90 天内到期", count: qualificationCounts.expiring90, color: "bg-amber-400" },
    { label: "30 天内到期", count: qualificationCounts.expiring30, color: "bg-orange-500" },
    { label: "已过期", count: qualificationCounts.expired, color: "bg-red-500" }
  ];
  const healthyQualifications =
    qualificationCounts.valid + qualificationCounts.longTerm;

  return (
    <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
      <section className="panel flex min-h-[286px] flex-col overflow-hidden">
        <header className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <div>
            <h2 className="section-title">星级分布</h2>
            <p className="mt-0.5 text-xs text-slate-500">当前有效供应商评级构成</p>
          </div>
          <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium tabular-nums text-slate-500">
            {ratingTotal} 家
          </span>
        </header>
        <div
          className="flex flex-1 flex-col justify-between gap-2 px-4 py-3"
          role="list"
          aria-label="供应商星级分布"
        >
          {ratingDistribution.map((item) => {
            const unrated = item.label.includes("未");
            const width = `${Math.round((item.count / maxRatingCount) * 100)}%`;
            const percentage = share(item.count, ratingTotal);
            return (
              <div
                key={item.label}
                className="grid grid-cols-[42px_minmax(0,1fr)_28px_34px] items-center gap-2.5"
                role="listitem"
                aria-label={`${item.label}：${item.count} 家，占 ${percentage}%`}
              >
                <span
                  className={`text-[13px] ${
                    unrated ? "text-slate-500" : "font-medium text-slate-700"
                  }`}
                >
                  {item.label}
                </span>
                <div className="h-1.5 overflow-hidden rounded-[2px] bg-slate-100">
                  <div
                    className={`h-full rounded-[2px] ${unrated ? "bg-slate-300" : "bg-amber-400"}`}
                    style={{ width }}
                  />
                </div>
                <span className="text-right text-[13px] font-semibold tabular-nums text-slate-800">
                  {item.count}
                </span>
                <span className="text-right text-[11px] tabular-nums text-slate-400">
                  {percentage}%
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel flex min-h-[286px] flex-col overflow-hidden">
        <header className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <div>
            <h2 className="section-title">主营分类分布</h2>
            <p className="mt-0.5 text-xs text-slate-500">分类关系数量前八名</p>
          </div>
          <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-500">
            TOP 8
          </span>
        </header>
        <div
          className="flex flex-1 flex-col justify-between gap-1.5 px-4 py-3"
          role="list"
          aria-label="主营分类分布"
        >
          {categoryDistribution.map((item, index) => {
            const width = `${Math.round((item.count / maxCategoryCount) * 100)}%`;
            return (
              <div
                key={item.name}
                className="grid grid-cols-[minmax(82px,104px)_minmax(0,1fr)_26px] items-center gap-2.5"
                role="listitem"
                aria-label={`第 ${index + 1} 名，${item.name}：${item.count} 家`}
              >
                <span className="flex min-w-0 items-center gap-1.5 text-[12px] text-slate-700">
                  <span className="w-3 shrink-0 text-[10px] font-semibold tabular-nums text-slate-400">
                    {index + 1}
                  </span>
                  <span className="truncate">{item.name}</span>
                </span>
                <div className="h-1.5 overflow-hidden rounded-[2px] bg-slate-100">
                  <div
                    className={`h-full rounded-[2px] ${index < 3 ? "bg-brand-600" : "bg-brand-300"}`}
                    style={{ width }}
                  />
                </div>
                <span className="text-right text-[13px] font-semibold tabular-nums text-slate-800">
                  {item.count}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel flex min-h-[286px] flex-col overflow-hidden lg:col-span-2 xl:col-span-1">
        <header className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <div>
            <h2 className="section-title">资质健康度</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              按参考日期 {referenceDate} 计算
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
            <ShieldCheck className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
            健康 {share(healthyQualifications, qualificationTotal)}%
          </span>
        </header>
        <div className="flex flex-1 flex-col justify-between gap-3 px-4 py-3">
          <div
            className="flex h-2 overflow-hidden rounded-[2px] bg-slate-100"
            aria-hidden="true"
          >
            {qualificationRows.map((item) => (
              <span
                key={item.label}
                className={item.color}
                style={{
                  width: `${qualificationTotal ? (item.count / qualificationTotal) * 100 : 0}%`
                }}
              />
            ))}
          </div>
          <div
            className="grid flex-1 grid-cols-2 content-around gap-x-6 gap-y-2 xl:grid-cols-1 xl:content-between"
            role="list"
            aria-label="供应商资质状态分布"
          >
            {qualificationRows.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-3 text-[12px]"
                role="listitem"
                aria-label={`${item.label}：${item.count} 项，占 ${share(item.count, qualificationTotal)}%`}
              >
                <span className="flex min-w-0 items-center gap-2 text-slate-600">
                  <i
                    className={`h-1.5 w-1.5 shrink-0 rounded-[2px] ${item.color}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="shrink-0 tabular-nums">
                  <strong className="font-semibold text-slate-800">{item.count}</strong>
                  <span className="ml-1.5 text-[11px] text-slate-400">
                    {share(item.count, qualificationTotal)}%
                  </span>
                </span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
            <span>资质记录总数</span>
            <strong className="font-semibold tabular-nums text-slate-700">
              {qualificationTotal} 项
            </strong>
          </div>
        </div>
      </section>
    </div>
  );
}

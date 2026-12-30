export function DashboardCharts({
  ratingDistribution,
  categoryDistribution
}: {
  ratingDistribution: { label: string; count: number }[];
  categoryDistribution: { name: string; count: number }[];
}) {
  const maxRatingCount = Math.max(1, ...ratingDistribution.map((item) => item.count));
  const maxCategoryCount = Math.max(1, ...categoryDistribution.map((item) => item.count));

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="panel p-5">
        <div>
          <h2 className="section-title">星级分布</h2>
          <p className="mt-0.5 text-xs text-slate-500">当前有效供应商的五星评级分布</p>
        </div>
        <div className="mt-5 space-y-3.5" role="list" aria-label="供应商星级分布">
          {ratingDistribution.map((item) => {
            const unrated = item.label.includes("未");
            const width = `${Math.round((item.count / maxRatingCount) * 100)}%`;
            return (
              <div
                key={item.label}
                className="grid grid-cols-[52px_minmax(0,1fr)_36px] items-center gap-3"
                role="listitem"
                aria-label={`${item.label}：${item.count} 家`}
              >
                <span className={`text-sm ${unrated ? "text-slate-500" : "font-medium text-slate-700"}`}>
                  {item.label}
                </span>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${unrated ? "bg-slate-300" : "bg-amber-400"}`}
                    style={{ width }}
                  />
                </div>
                <span className="text-right text-sm font-semibold tabular-nums text-slate-800">
                  {item.count}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel p-5">
        <div>
          <h2 className="section-title">主营分类分布</h2>
          <p className="mt-0.5 text-xs text-slate-500">分类关系数量前八名</p>
        </div>
        <div className="mt-4 space-y-3" role="list" aria-label="主营分类分布">
          {categoryDistribution.map((item, index) => {
            const width = `${Math.round((item.count / maxCategoryCount) * 100)}%`;
            return (
              <div
                key={item.name}
                className="grid grid-cols-[20px_minmax(0,1fr)_36px] items-center gap-3"
                role="listitem"
                aria-label={`第 ${index + 1} 名，${item.name}：${item.count} 家`}
              >
                <span className="text-xs font-semibold tabular-nums text-slate-400">{index + 1}</span>
                <div>
                  <div className="mb-1.5 truncate text-sm text-slate-700">{item.name}</div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${index < 3 ? "bg-brand-600" : "bg-brand-300"}`}
                      style={{ width }}
                    />
                  </div>
                </div>
                <span className="text-right text-sm font-semibold tabular-nums text-slate-800">
                  {item.count}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

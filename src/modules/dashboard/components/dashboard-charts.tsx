"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

const COLORS = ["#0f6f6a", "#2b8f88", "#56aaa2", "#8bc7c1", "#bfe1dd", "#cbd5e1"];

export function DashboardCharts({
  ratingDistribution,
  categoryDistribution
}: {
  ratingDistribution: { label: string; count: number }[];
  categoryDistribution: { name: string; count: number }[];
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="panel p-5">
        <div className="mb-4">
          <h2 className="font-semibold text-slate-900">星级分布</h2>
          <p className="mt-1 text-xs text-slate-500">当前有效供应商的五星评级分布</p>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ratingDistribution} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
              <Tooltip cursor={{ fill: "#f1f5f9" }} />
              <Bar dataKey="count" name="供应商数" radius={[6, 6, 0, 0]}>
                {ratingDistribution.map((entry, index) => (
                  <Cell key={entry.label} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="panel p-5">
        <div className="mb-4">
          <h2 className="font-semibold text-slate-900">主营分类分布</h2>
          <p className="mt-1 text-xs text-slate-500">分类关系数量前八名</p>
        </div>
        <div className="grid h-72 grid-cols-[1fr_1fr] items-center">
          <div className="h-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  dataKey="count"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={82}
                  paddingAngle={2}
                >
                  {categoryDistribution.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 overflow-hidden text-xs">
            {categoryDistribution.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-2 text-slate-600">
                  <i
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="truncate">{item.name}</span>
                </span>
                <strong className="text-slate-800">{item.count}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import {
  qualificationStatusLabels,
  riskLabels,
  statusLabels
} from "@/shared/lib/format";

interface CategoryOption {
  id: string;
  name: string;
}

export interface SupplierFilterValues {
  search: string;
  status: string;
  rating: string;
  risk: string;
  categoryId: string;
  qualificationStatus: string;
  owner: string;
  pageSize: string;
}

export function SupplierFilters({
  categories,
  values
}: {
  categories: CategoryOption[];
  values: SupplierFilterValues;
}) {
  const [open, setOpen] = useState(false);
  const activeCount = [
    values.search,
    values.status,
    values.rating,
    values.risk,
    values.categoryId,
    values.qualificationStatus,
    values.owner
  ].filter(Boolean).length;

  return (
    <section className="panel mb-5 overflow-hidden">
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-4 py-3 md:hidden">
        <div>
          <div className="text-sm font-semibold text-slate-800">筛选条件</div>
          <div className="mt-0.5 text-xs text-slate-500">
            {activeCount > 0 ? `已设置 ${activeCount} 项条件` : "按状态、评级或风险快速缩小范围"}
          </div>
        </div>
        <button
          type="button"
          className="btn-secondary"
          aria-expanded={open}
          aria-controls="supplier-filters"
          onClick={() => setOpen((value) => !value)}
        >
          <SlidersHorizontal className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          {open ? "收起" : "展开"}
        </button>
      </div>

      <form
        id="supplier-filters"
        method="get"
        className={`${open ? "grid" : "hidden"} gap-4 p-4 md:grid md:grid-cols-2 xl:grid-cols-6`}
      >
        <label className="md:col-span-2">
          <span className="label">关键词</span>
          <span className="relative block">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <input
              className="input pl-9"
              name="search"
              defaultValue={values.search}
              placeholder="名称、编号、信用代码、联系人或电话"
            />
          </span>
        </label>
        <label>
          <span className="label">合作状态</span>
          <select className="input" name="status" defaultValue={values.status}>
            <option value="">全部状态</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">五星评级</span>
          <select className="input" name="rating" defaultValue={values.rating}>
            <option value="">全部评级</option>
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>{value} 星</option>
            ))}
            <option value="unrated">未评级</option>
          </select>
        </label>
        <label>
          <span className="label">风险等级</span>
          <select className="input" name="risk" defaultValue={values.risk}>
            <option value="">全部风险</option>
            {Object.entries(riskLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">主营分类</span>
          <select className="input" name="categoryId" defaultValue={values.categoryId}>
            <option value="">全部分类</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">资质状态</span>
          <select className="input" name="qualificationStatus" defaultValue={values.qualificationStatus}>
            <option value="">全部状态</option>
            {Object.entries(qualificationStatusLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">负责人</span>
          <input
            className="input"
            name="owner"
            defaultValue={values.owner}
            placeholder="负责人姓名"
          />
        </label>
        <label>
          <span className="label">每页条数</span>
          <select className="input" name="pageSize" defaultValue={values.pageSize}>
            {[20, 50, 100].map((value) => (
              <option key={value} value={value}>{value} 条</option>
            ))}
          </select>
        </label>
        <div className="flex items-end gap-2 md:col-span-2 xl:col-span-3">
          <button className="btn-primary" type="submit">
            <Search className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            查询
          </button>
          <Link className="btn-secondary" href="/suppliers" prefetch={false}>
            <RotateCcw className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            清除条件
          </Link>
        </div>
      </form>
    </section>
  );
}

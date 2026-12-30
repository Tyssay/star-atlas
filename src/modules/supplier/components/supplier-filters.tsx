"use client";

import Link from "next/link";
import { useState } from "react";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { SearchField, SelectField } from "@/shared/components/form-controls";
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
    <section className="panel mb-4 shrink-0 overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-4 py-2.5 md:hidden">
        <div>
          <div className="text-[13px] font-medium text-slate-800">筛选条件</div>
          <div className="text-[11px] text-slate-500">
            {activeCount > 0 ? `已设置 ${activeCount} 项条件` : "按状态、评级或风险快速缩小范围"}
          </div>
        </div>
        <button
          type="button"
          className="btn-secondary btn-xs"
          aria-expanded={open}
          aria-controls="supplier-filters"
          onClick={() => setOpen((value) => !value)}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
          {open ? "收起" : "展开"}
        </button>
      </div>

      <form
        id="supplier-filters"
        method="get"
        className={`${open ? "grid" : "hidden"} gap-3 border-t border-slate-100 p-4 md:grid md:grid-cols-2 md:border-t-0 xl:grid-cols-6`}
      >
        <SearchField
          className="md:col-span-2"
          label="关键词"
          name="search"
          defaultValue={values.search}
          placeholder="名称、编号、信用代码、联系人或电话"
        />
        <SelectField
          label="合作状态"
          name="status"
          defaultValue={values.status}
          options={[
            { value: "", label: "全部状态" },
            ...Object.entries(statusLabels).map(([value, label]) => ({ value, label }))
          ]}
        />
        <SelectField
          label="五星评级"
          name="rating"
          defaultValue={values.rating}
          options={[
            { value: "", label: "全部评级" },
            ...[5, 4, 3, 2, 1].map((value) => ({ value: String(value), label: `${value} 星` })),
            { value: "unrated", label: "未评级" }
          ]}
        />
        <SelectField
          label="风险等级"
          name="risk"
          defaultValue={values.risk}
          options={[
            { value: "", label: "全部风险" },
            ...Object.entries(riskLabels).map(([value, label]) => ({ value, label }))
          ]}
        />
        <SelectField
          label="主营分类"
          name="categoryId"
          defaultValue={values.categoryId}
          options={[
            { value: "", label: "全部分类" },
            ...categories.map((category) => ({ value: category.id, label: category.name }))
          ]}
        />
        <SelectField
          label="资质状态"
          name="qualificationStatus"
          defaultValue={values.qualificationStatus}
          options={[
            { value: "", label: "全部状态" },
            ...Object.entries(qualificationStatusLabels).map(([value, label]) => ({ value, label }))
          ]}
        />
        <label>
          <span className="label">负责人</span>
          <input
            className="input"
            name="owner"
            defaultValue={values.owner}
            placeholder="负责人姓名"
          />
        </label>
        <div className="flex items-end gap-2 md:col-span-2 xl:col-span-4">
          <button className="btn-primary" type="submit">
            <Search className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
            查询
          </button>
          <Link className="btn-secondary" href="/suppliers" prefetch={false}>
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
            清除条件
          </Link>
        </div>
      </form>
    </section>
  );
}

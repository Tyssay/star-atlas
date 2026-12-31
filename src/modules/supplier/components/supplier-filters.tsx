"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import {
  ListViewSwitch,
  type DataTableView
} from "@/shared/components/data-table";
import { SearchField, SelectField } from "@/shared/components/form-controls";
import { ListFilter } from "@/shared/components/list-filter";
import { ListToolbar } from "@/shared/components/list-toolbar";
import { RefreshButton } from "@/shared/components/refresh-button";
import { Select } from "@/shared/components/select";
import {
  riskLabels,
  statusLabels,
  supplierQualificationStatusLabels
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

function hrefWith(
  current: Record<string, string>,
  changes: Record<string, string | undefined>
) {
  const params = new URLSearchParams(current);
  for (const [key, value] of Object.entries(changes)) {
    if (value === undefined || value === "") params.delete(key);
    else params.set(key, value);
  }
  const query = params.toString();
  return query ? `/suppliers?${query}` : "/suppliers";
}

export function SupplierFilters({
  categories,
  values,
  sortBy,
  sortOrder,
  pageSize,
  view,
  currentParams
}: {
  categories: CategoryOption[];
  values: SupplierFilterValues;
  sortBy: string;
  sortOrder: string;
  pageSize: number;
  view: DataTableView;
  currentParams: Record<string, string>;
}) {
  const advancedCount = [
    values.rating,
    values.risk,
    values.categoryId,
    values.qualificationStatus,
    values.owner
  ].filter(Boolean).length;
  const current = Object.fromEntries(
    Object.entries({
      search: values.search,
      status: values.status,
      rating: values.rating,
      risk: values.risk,
      categoryId: values.categoryId,
      qualificationStatus: values.qualificationStatus,
      owner: values.owner,
      sortBy,
      sortOrder,
      pageSize: String(pageSize),
      view: view === "card" ? "card" : ""
    }).filter((entry): entry is [string, string] => Boolean(entry[1]))
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget).entries()) {
      const text = typeof value === "string" ? value.trim() : "";
      if (text) params.set(key, text);
    }
    const query = params.toString();
    window.location.assign(query ? `/suppliers?${query}` : "/suppliers");
  }

  return (
    <form
      key={JSON.stringify(values)}
      action="/suppliers"
      method="get"
      className="mb-3 shrink-0"
      onSubmit={handleSubmit}
    >
      <input type="hidden" name="sortBy" value={sortBy} />
      <input type="hidden" name="sortOrder" value={sortOrder} />
      <input type="hidden" name="pageSize" value={pageSize} />
      <input type="hidden" name="status" value={values.status} />
      {view === "card" ? <input type="hidden" name="view" value="card" /> : null}

      <ListToolbar
        actions={
          <>
            {view === "card" ? (
              <Select
                aria-label="排序方式"
                size="sm"
                className="w-full sm:w-[176px]"
                value={`${sortBy}:${sortOrder}`}
                options={[
                  { value: "updated_at:desc", label: "最近更新（新到旧）" },
                  { value: "updated_at:asc", label: "最近更新（旧到新）" },
                  { value: "name:asc", label: "供应商名称（A-Z）" },
                  { value: "name:desc", label: "供应商名称（Z-A）" },
                  { value: "current_rating:desc", label: "五星评级（高到低）" },
                  { value: "current_rating:asc", label: "五星评级（低到高）" }
                ]}
                onChange={(value) => {
                  const [nextSortBy, nextSortOrder] = value.split(":");
                  window.location.assign(
                    hrefWith(currentParams, {
                      sortBy: nextSortBy,
                      sortOrder: nextSortOrder,
                      page: undefined
                    })
                  );
                }}
              />
            ) : null}
            <ListViewSwitch
              view={view}
              tableHref={hrefWith(currentParams, { view: undefined })}
              cardHref={hrefWith(currentParams, { view: "card" })}
            />
            <RefreshButton />
            <ListFilter
              activeCount={advancedCount}
              clearHref={view === "card" ? "/suppliers?view=card" : "/suppliers"}
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <SelectField
                  label="五星评级"
                  name="rating"
                  defaultValue={values.rating}
                  options={[
                    { value: "", label: "全部评级" },
                    ...[5, 4, 3, 2, 1].map((value) => ({
                      value: String(value),
                      label: `${value} 星`
                    })),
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
                    ...Object.entries(supplierQualificationStatusLabels).map(([value, label]) => ({
                      value,
                      label
                    }))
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
              </div>
            </ListFilter>
          </>
        }
      >
        <SearchField
          className="w-full sm:w-64 lg:w-72"
          inputClassName="h-8 min-h-8"
          name="search"
          defaultValue={values.search}
          aria-label="搜索供应商"
          placeholder="名称、编号、信用代码、联系人或电话"
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <div
          role="navigation"
          aria-label="按合作状态筛选"
          className="flex items-center gap-1 overflow-x-auto sm:flex-wrap sm:overflow-visible"
        >
          {[
            ["", "全部"],
            ...Object.entries(statusLabels)
          ].map(([value, label]) => {
            const active = values.status === value;
            return (
              <Link
                key={value || "all"}
                href={hrefWith(current, { status: value || undefined })}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                className={`inline-flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-medium transition-colors sm:shrink ${
                  active
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </ListToolbar>
    </form>
  );
}

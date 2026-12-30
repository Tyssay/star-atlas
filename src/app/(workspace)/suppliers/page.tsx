import Link from "next/link";
import { Download, Plus } from "lucide-react";
import { listCategories } from "@/modules/category";
import { listSuppliers, supplierQuerySchema } from "@/modules/supplier";
import { SupplierFilters } from "@/modules/supplier/components/supplier-filters";
import { Badge, EmptyState, PageHeader, StarRating } from "@/shared/components/ui";
import { requirePageUser } from "@/shared/lib/auth";
import { qualificationStatus } from "@/shared/lib/domain";
import { getReferenceDate } from "@/shared/lib/env";
import {
  formatDate,
  qualificationStatusLabels,
  riskLabels,
  statusLabels
} from "@/shared/lib/format";

export const metadata = { title: "供应商名录" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function buildQueryHref(
  current: Record<string, string>,
  changes: Record<string, string | number | undefined>
) {
  const params = new URLSearchParams(current);
  for (const [key, value] of Object.entries(changes)) {
    if (value === undefined || value === "") params.delete(key);
    else params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `/suppliers?${query}` : "/suppliers";
}

function summaryQualification(
  supplier: { qualificationCount: number; earliestQualificationExpiry: Date | null },
  referenceDate: Date
) {
  if (supplier.qualificationCount === 0) return null;
  return qualificationStatus(supplier.earliestQualificationExpiry, referenceDate);
}

type PageItem = number | "ellipsis";

function paginationWindow(current: number, total: number): PageItem[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  if (current <= 4) [2, 3, 4, 5].forEach((page) => pages.add(page));
  if (current >= total - 3) {
    [total - 4, total - 3, total - 2, total - 1].forEach((page) => pages.add(page));
  }
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const window: PageItem[] = [];
  let previous = 0;
  for (const page of sorted) {
    if (previous && page - previous > 1) window.push("ellipsis");
    window.push(page);
    previous = page;
  }
  return window;
}

export default async function SuppliersPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requirePageUser();
  const raw = await searchParams;
  const rawQuery = Object.fromEntries(
    Object.entries(raw).map(([key, value]) => [key, first(value)])
  );
  const parsed = supplierQuerySchema.safeParse(rawQuery);
  const query = parsed.success ? parsed.data : supplierQuerySchema.parse({});
  const [result, categories] = await Promise.all([listSuppliers(query), listCategories()]);
  const currentParams = Object.fromEntries(
    Object.entries(rawQuery).filter((entry): entry is [string, string] => Boolean(entry[1]))
  );
  const referenceDate = getReferenceDate();
  const exportQuery = new URLSearchParams(
    Object.entries(currentParams).filter(([key]) => !["page", "pageSize"].includes(key))
  ).toString();
  const filterValues = {
    search: query.search,
    status: query.status ?? "",
    rating: query.rating === undefined ? "" : String(query.rating),
    risk: query.risk ?? "",
    categoryId: query.categoryId ? String(query.categoryId) : "",
    qualificationStatus: query.qualificationStatus ?? "",
    owner: query.owner ?? "",
    pageSize: String(query.pageSize)
  };

  return (
    <>
      <PageHeader
        title="供应商名录"
        description="统一检索供应商主档案、合作状态、风险等级、评级和资质情况。"
        actions={
          user.role === "admin" ? (
            <>
              <a className="btn-secondary" href={`/api/export/suppliers${exportQuery ? `?${exportQuery}` : ""}`}>
                <Download className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                导出当前结果
              </a>
              <Link className="btn-primary" href="/suppliers/new" prefetch={false}>
                <Plus className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                新增供应商
              </Link>
            </>
          ) : undefined
        }
      />

      <SupplierFilters
        categories={categories.map((category) => ({
          id: category.id.toString(),
          name: category.name
        }))}
        values={filterValues}
      />

      <section className="panel overflow-hidden">
        <div className="panel-header">
          <div>
            <h2 className="section-title">查询结果</h2>
            <p className="mt-1 text-xs text-slate-500">共 {result.pagination.total} 家供应商</p>
          </div>
          <div className="hidden items-center gap-3 text-xs text-slate-500 sm:flex">
            <span>排序</span>
            {[
              ["updated_at", "最近更新"],
              ["name", "名称"],
              ["current_rating", "当前星级"],
              ["onboarding_date", "准入日期"]
            ].map(([value, label]) => (
              <Link
                key={value}
                href={buildQueryHref(currentParams, {
                  sortBy: value,
                  sortOrder: query.sortBy === value && query.sortOrder === "desc" ? "asc" : "desc",
                  page: 1
                })}
                prefetch={false}
                className={`inline-flex min-h-9 items-center rounded px-2 transition-colors ${
                  query.sortBy === value
                    ? "bg-brand-50 font-semibold text-brand-800"
                    : "hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                {label}
                {query.sortBy === value ? (query.sortOrder === "desc" ? " ↓" : " ↑") : ""}
              </Link>
            ))}
          </div>
        </div>

        {result.items.length === 0 ? (
          <EmptyState
            title="没有找到匹配的供应商"
            description="请尝试缩短关键词或清除部分筛选条件。"
            action={<Link href="/suppliers" className="btn-secondary" prefetch={false}>清除筛选</Link>}
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[1100px] text-sm">
                <thead className="table-head">
                  <tr>
                    <th className="px-4 py-3">供应商</th>
                    <th className="px-3 py-3">主营分类</th>
                    <th className="px-3 py-3">地区 / 负责人</th>
                    <th className="px-3 py-3">合作状态</th>
                    <th className="px-3 py-3">风险</th>
                    <th className="px-3 py-3">五星评级</th>
                    <th className="px-3 py-3">资质情况</th>
                    <th className="px-4 py-3 text-right">最近更新</th>
                  </tr>
                </thead>
                <tbody>
                  {result.items.map((supplier) => {
                    const primaryCategory = supplier.primaryCategoryName ?? "—";
                    const qualification = summaryQualification(supplier, referenceDate);
                    return (
                      <tr key={supplier.id.toString()} className="group transition-colors hover:bg-brand-50/50">
                        <td className="table-cell pl-4">
                          <Link
                            href={`/suppliers/${supplier.id}`}
                            prefetch={false}
                            className="font-semibold text-slate-800 group-hover:text-brand-700"
                          >
                            {supplier.name}
                          </Link>
                          <div className="mt-0.5 text-xs text-slate-400">{supplier.supplierCode}</div>
                        </td>
                        <td className="table-cell">{primaryCategory}</td>
                        <td className="table-cell">
                          <div>{[supplier.province, supplier.city].filter(Boolean).join(" · ") || "—"}</div>
                          <div className="mt-0.5 text-xs text-slate-400">{supplier.ownerName ?? "未指定负责人"}</div>
                        </td>
                        <td className="table-cell"><Badge tone={supplier.status}>{statusLabels[supplier.status]}</Badge></td>
                        <td className="table-cell"><Badge tone={supplier.riskLevel}>{riskLabels[supplier.riskLevel]}</Badge></td>
                        <td className="table-cell"><StarRating rating={supplier.currentRating} /></td>
                        <td className="table-cell text-slate-600">
                          {qualification ? qualificationStatusLabels[qualification] : "暂无资质"}
                        </td>
                        <td className="table-cell pr-4 text-right text-slate-500">{formatDate(supplier.updatedAt)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="space-y-3 p-3 md:hidden">
              {result.items.map((supplier) => {
                const qualification = summaryQualification(supplier, referenceDate);
                return (
                  <Link
                    key={supplier.id.toString()}
                    href={`/suppliers/${supplier.id}`}
                    prefetch={false}
                    className="block rounded border border-slate-200 bg-white p-4 transition-colors hover:border-brand-300 hover:bg-brand-50/40"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-semibold text-slate-900">{supplier.name}</div>
                        <div className="mt-1 text-xs text-slate-400">{supplier.supplierCode}</div>
                      </div>
                      <Badge tone={supplier.status}>{statusLabels[supplier.status]}</Badge>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-y-2 text-xs text-slate-600">
                      <span>{supplier.primaryCategoryName ?? "未分类"}</span>
                      <span className="text-right">{supplier.city ?? "地区未填"}</span>
                      <StarRating rating={supplier.currentRating} />
                      <span className="text-right">{qualification ? qualificationStatusLabels[qualification] : "暂无资质"}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}

        {result.items.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/60 px-5 py-4 text-sm">
            <span className="text-slate-500">
              第 {result.pagination.page} / {result.pagination.totalPages} 页
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                aria-disabled={result.pagination.page <= 1}
                prefetch={false}
                className={`btn-secondary ${result.pagination.page <= 1 ? "pointer-events-none opacity-40" : ""}`}
                href={buildQueryHref(currentParams, { page: Math.max(1, result.pagination.page - 1) })}
              >
                上一页
              </Link>
              {paginationWindow(result.pagination.page, result.pagination.totalPages).map((item, index) =>
                item === "ellipsis" ? (
                  <span key={`ellipsis-${index}`} className="px-1 text-slate-400" aria-hidden="true">
                    …
                  </span>
                ) : (
                  <Link
                    key={item}
                    href={buildQueryHref(currentParams, { page: item })}
                    prefetch={false}
                    aria-current={item === result.pagination.page ? "page" : undefined}
                    className={`flex h-11 w-11 items-center justify-center rounded border ${
                      item === result.pagination.page
                        ? "border-brand-700 bg-brand-700 font-semibold text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50"
                    }`}
                  >
                    {item}
                  </Link>
                )
              )}
              <Link
                aria-disabled={result.pagination.page >= result.pagination.totalPages}
                prefetch={false}
                className={`btn-secondary ${result.pagination.page >= result.pagination.totalPages ? "pointer-events-none opacity-40" : ""}`}
                href={buildQueryHref(currentParams, {
                  page: Math.min(result.pagination.totalPages, result.pagination.page + 1)
                })}
              >
                下一页
              </Link>
            </div>
          </div>
        ) : null}
      </section>
    </>
  );
}

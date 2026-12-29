import Link from "next/link";
import { listCategories } from "@/modules/category";
import { listSuppliers, supplierQuerySchema } from "@/modules/supplier";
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
  items: { expiresAt: Date | string | null }[],
  referenceDate: Date
) {
  if (items.length === 0) return null;
  const order = ["expired", "expiring_30", "expiring_90", "valid", "long_term"];
  const statuses = items.map((item) => qualificationStatus(item.expiresAt, referenceDate));
  return order.find((status) => statuses.includes(status as never)) ?? null;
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

  return (
    <>
      <PageHeader
        title="供应商名录"
        description="统一检索供应商主档案、合作状态、风险等级、评级和资质情况。"
        actions={
          user.role === "admin" ? (
            <>
              <a className="btn-secondary" href={`/api/export/suppliers${exportQuery ? `?${exportQuery}` : ""}`}>
                导出当前结果
              </a>
              <Link className="btn-primary" href="/suppliers/new">新增供应商</Link>
            </>
          ) : undefined
        }
      />

      <section className="panel mb-5 p-4">
        <form method="get" className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <label className="xl:col-span-2">
            <span className="label">关键词</span>
            <input
              className="input"
              name="search"
              defaultValue={query.search}
              placeholder="名称、编号、信用代码、联系人或电话"
            />
          </label>
          <label>
            <span className="label">合作状态</span>
            <select className="input" name="status" defaultValue={query.status ?? ""}>
              <option value="">全部状态</option>
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="label">五星评级</span>
            <select className="input" name="rating" defaultValue={query.rating ?? ""}>
              <option value="">全部评级</option>
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>{value} 星</option>
              ))}
              <option value="unrated">未评级</option>
            </select>
          </label>
          <label>
            <span className="label">风险等级</span>
            <select className="input" name="risk" defaultValue={query.risk ?? ""}>
              <option value="">全部风险</option>
              {Object.entries(riskLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="label">主营分类</span>
            <select className="input" name="categoryId" defaultValue={query.categoryId ?? ""}>
              <option value="">全部分类</option>
              {categories.map((category) => (
                <option key={category.id.toString()} value={category.id.toString()}>{category.name}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="label">资质状态</span>
            <select className="input" name="qualificationStatus" defaultValue={query.qualificationStatus ?? ""}>
              <option value="">全部状态</option>
              {Object.entries(qualificationStatusLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="label">负责人</span>
            <input className="input" name="owner" defaultValue={query.owner ?? ""} placeholder="负责人姓名" />
          </label>
          <label>
            <span className="label">每页条数</span>
            <select className="input" name="pageSize" defaultValue={query.pageSize}>
              {[20, 50, 100].map((value) => <option key={value} value={value}>{value} 条</option>)}
            </select>
          </label>
          <div className="flex items-end gap-2 xl:col-span-2">
            <button className="btn-primary" type="submit">查询</button>
            <Link className="btn-secondary" href="/suppliers">清除条件</Link>
          </div>
        </form>
      </section>

      <section className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <span className="font-semibold text-slate-900">查询结果</span>
            <span className="ml-2 text-sm text-slate-500">共 {result.pagination.total} 家</span>
          </div>
          <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex">
            排序：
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
                className={query.sortBy === value ? "font-semibold text-brand-700" : "hover:text-slate-800"}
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
            action={<Link href="/suppliers" className="btn-secondary">清除筛选</Link>}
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
                    const primaryCategory = supplier.categoryRels.find((item) => item.isPrimary)?.category.name ?? "—";
                    const qualification = summaryQualification(supplier.qualifications, referenceDate);
                    return (
                      <tr key={supplier.id.toString()} className="hover:bg-slate-50/70">
                        <td className="table-cell pl-4">
                          <Link href={`/suppliers/${supplier.id}`} className="font-medium text-slate-800 hover:text-brand-700">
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
                const qualification = summaryQualification(supplier.qualifications, referenceDate);
                return (
                  <Link key={supplier.id.toString()} href={`/suppliers/${supplier.id}`} className="block rounded-xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-semibold text-slate-900">{supplier.name}</div>
                        <div className="mt-1 text-xs text-slate-400">{supplier.supplierCode}</div>
                      </div>
                      <Badge tone={supplier.status}>{statusLabels[supplier.status]}</Badge>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-y-2 text-xs text-slate-600">
                      <span>{supplier.categoryRels.find((item) => item.isPrimary)?.category.name ?? "未分类"}</span>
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
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 text-sm">
            <span className="text-slate-500">
              第 {result.pagination.page} / {result.pagination.totalPages} 页
            </span>
            <div className="flex items-center gap-2">
              <Link
                aria-disabled={result.pagination.page <= 1}
                className={`btn-secondary ${result.pagination.page <= 1 ? "pointer-events-none opacity-40" : ""}`}
                href={buildQueryHref(currentParams, { page: Math.max(1, result.pagination.page - 1) })}
              >
                上一页
              </Link>
              {Array.from({ length: result.pagination.totalPages }, (_, index) => index + 1).map((page) => (
                <Link
                  key={page}
                  href={buildQueryHref(currentParams, { page })}
                  className={`flex h-11 w-11 items-center justify-center rounded-lg ${
                    page === result.pagination.page ? "bg-brand-600 text-white" : "border border-slate-300 bg-white"
                  }`}
                >
                  {page}
                </Link>
              ))}
              <Link
                aria-disabled={result.pagination.page >= result.pagination.totalPages}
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

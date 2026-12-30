import Link from "next/link";
import { redirect } from "next/navigation";
import { Download, PackageSearch, Plus } from "lucide-react";
import { listCategories } from "@/modules/category";
import { listSuppliers, supplierQuerySchema } from "@/modules/supplier";
import { QualificationStatusIndicator } from "@/modules/supplier/components/qualification-status-indicator";
import { SupplierFilters } from "@/modules/supplier/components/supplier-filters";
import {
  DataTable,
  ListPage,
  ListPanel,
  type DataTableColumn
} from "@/shared/components/data-table";
import { Pagination } from "@/shared/components/pagination";
import { SortableHeaderLink } from "@/shared/components/sortable-header";
import { Badge, EmptyState, PageHeader, StarRating } from "@/shared/components/ui";
import { requirePageUser } from "@/shared/lib/auth";
import { qualificationStatus } from "@/shared/lib/domain";
import { getReferenceDate } from "@/shared/lib/env";
import { LIST_PAGE_SIZES } from "@/shared/lib/list-pagination";
import {
  formatDateTime,
  riskLabels,
  statusLabels
} from "@/shared/lib/format";

export const metadata = { title: "供应商名录" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type SupplierRow = Awaited<ReturnType<typeof listSuppliers>>["items"][number];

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
  const requestedPage = Number(rawQuery.page);
  if (
    rawQuery.page &&
    (!Number.isFinite(requestedPage) || requestedPage !== result.pagination.page)
  ) {
    redirect(buildQueryHref(currentParams, { page: result.pagination.page }));
  }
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
    owner: query.owner ?? ""
  };
  const sortHref = (field: "name" | "current_rating" | "updated_at", defaultOrder: "asc" | "desc") => {
    const nextOrder =
      query.sortBy === field
        ? query.sortOrder === "asc"
          ? "desc"
          : "asc"
        : defaultOrder;
    return buildQueryHref(currentParams, {
      sortBy: field,
      sortOrder: nextOrder,
      page: 1
    });
  };
  const sortDirection = (field: "name" | "current_rating" | "updated_at") =>
    query.sortBy === field ? query.sortOrder : undefined;

  const columns: DataTableColumn<SupplierRow>[] = [
    {
      key: "name",
      header: (
        <SortableHeaderLink
          label="供应商"
          href={sortHref("name", "asc")}
          direction={sortDirection("name")}
        />
      ),
      sortDirection: sortDirection("name"),
      cell: (supplier) => (
        <>
          <Link
            href={`/suppliers/${supplier.id}`}
            prefetch={false}
            className="font-medium text-slate-900 group-hover:text-brand-700"
          >
            {supplier.name}
          </Link>
          <div className="mt-0.5 text-xs text-slate-400">{supplier.supplierCode}</div>
        </>
      )
    },
    {
      key: "category",
      header: "主营分类",
      cell: (supplier) => supplier.primaryCategoryName ?? "—"
    },
    {
      key: "region",
      header: "地区 / 负责人",
      cell: (supplier) => (
        <>
          <div>{[supplier.province, supplier.city].filter(Boolean).join(" · ") || "—"}</div>
          <div className="mt-0.5 text-xs text-slate-400">{supplier.ownerName ?? "未指定负责人"}</div>
        </>
      )
    },
    {
      key: "status",
      header: "合作状态",
      cell: (supplier) => <Badge tone={supplier.status}>{statusLabels[supplier.status]}</Badge>
    },
    {
      key: "risk",
      header: "风险",
      cell: (supplier) => <Badge tone={supplier.riskLevel}>{riskLabels[supplier.riskLevel]}</Badge>
    },
    {
      key: "rating",
      header: (
        <SortableHeaderLink
          label="五星评级"
          href={sortHref("current_rating", "desc")}
          direction={sortDirection("current_rating")}
        />
      ),
      sortDirection: sortDirection("current_rating"),
      cell: (supplier) => <StarRating rating={supplier.currentRating} compact />
    },
    {
      key: "qualification",
      header: "资质情况",
      className: "whitespace-nowrap",
      cell: (supplier) => {
        const qualification = summaryQualification(supplier, referenceDate);
        return <QualificationStatusIndicator status={qualification ?? "none"} />;
      }
    },
    {
      key: "updatedAt",
      header: (
        <SortableHeaderLink
          label="最近更新"
          href={sortHref("updated_at", "desc")}
          direction={sortDirection("updated_at")}
        />
      ),
      sortDirection: sortDirection("updated_at"),
      headerClassName: "text-right",
      className: "whitespace-nowrap text-right tabular-nums text-slate-500",
      cell: (supplier) => formatDateTime(supplier.updatedAt)
    }
  ];

  return (
    <ListPage>
      <PageHeader
        title="供应商名录"
        description="统一检索供应商主档案、合作状态、风险等级、评级和资质情况。"
        actions={
          user.role === "admin" ? (
            <>
              <a className="btn-secondary" href={`/api/export/suppliers${exportQuery ? `?${exportQuery}` : ""}`}>
                <Download className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                导出 Excel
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
        sortBy={query.sortBy}
        sortOrder={query.sortOrder}
        pageSize={query.pageSize}
      />

      <ListPanel
        footer={
          <Pagination
            page={result.pagination.page}
            totalPages={result.pagination.totalPages}
            total={result.pagination.total}
            hrefForPage={(page) => buildQueryHref(currentParams, { page })}
            pageSize={query.pageSize}
            pageSizeOptions={LIST_PAGE_SIZES.map((size) => ({
              value: size,
              label: `${size} 条/页`,
              href: buildQueryHref(currentParams, { pageSize: size, page: undefined })
            }))}
            jump={{ action: "/suppliers", params: currentParams }}
          />
        }
      >
        <DataTable
          columns={columns}
          rows={result.items}
          rowKey={(supplier) => supplier.id.toString()}
          minWidth="1100px"
          rowClassName={() => "group transition-colors hover:bg-slate-50/80"}
          empty={
            <EmptyState
              title="没有找到匹配的供应商"
              description="请尝试缩短关键词或清除部分筛选条件。"
              icon={<PackageSearch className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />}
              action={<Link href="/suppliers" className="btn-secondary" prefetch={false}>清除筛选</Link>}
            />
          }
          mobileCard={(supplier) => {
            const qualification = summaryQualification(supplier, referenceDate);
            return (
              <Link
                href={`/suppliers/${supplier.id}`}
                prefetch={false}
                className="block rounded-lg border border-slate-200 bg-white p-3.5 transition-colors hover:border-brand-300 hover:bg-brand-50/30"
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
                  <StarRating rating={supplier.currentRating} compact />
                  <QualificationStatusIndicator
                    status={qualification ?? "none"}
                    className="justify-self-end"
                  />
                </div>
              </Link>
            );
          }}
        />
      </ListPanel>
    </ListPage>
  );
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { Download, Plus } from "lucide-react";
import { listCategories } from "@/modules/category";
import { listSuppliers, supplierQuerySchema } from "@/modules/supplier";
import { SupplierFilters } from "@/modules/supplier/components/supplier-filters";
import { SupplierTable } from "@/modules/supplier/components/supplier-table";
import { ListPage } from "@/shared/components/data-table";
import { PageHeader } from "@/shared/components/ui";
import { requirePageUser } from "@/shared/lib/auth";
import { qualificationStatus } from "@/shared/lib/domain";
import { getReferenceDate } from "@/shared/lib/env";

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
  const tableRows = result.items.map((supplier) => ({
    id: supplier.id.toString(),
    supplierCode: supplier.supplierCode,
    name: supplier.name,
    province: supplier.province,
    city: supplier.city,
    ownerName: supplier.ownerName,
    status: supplier.status,
    riskLevel: supplier.riskLevel,
    currentRating: supplier.currentRating,
    updatedAt: supplier.updatedAt.toISOString(),
    primaryCategoryName: supplier.primaryCategoryName,
    qualificationStatus: summaryQualification(supplier, referenceDate) ?? "none" as const
  }));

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

      <SupplierTable
        rows={tableRows}
        page={result.pagination.page}
        pageSize={query.pageSize}
        total={result.pagination.total}
        totalPages={result.pagination.totalPages}
        currentParams={currentParams}
        sortBy={query.sortBy}
        sortOrder={query.sortOrder}
      />
    </ListPage>
  );
}

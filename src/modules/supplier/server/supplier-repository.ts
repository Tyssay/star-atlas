import { Prisma } from "@prisma/client";
import { prisma } from "@/shared/lib/db";
import { summarizeSupplierQualifications } from "@/shared/lib/domain";
import { getReferenceDate } from "@/shared/lib/env";
import { clampPage } from "@/shared/lib/list-pagination";
import type { SupplierQuery } from "@/modules/supplier/schemas/supplier";

type DbClient = Prisma.TransactionClient | typeof prisma;

function utcDateOnly(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 86_400_000);
}

function qualificationWhere(
  status: NonNullable<SupplierQuery["qualificationStatus"]>,
  today: Date
): Prisma.SupplierQualificationListRelationFilter {
  const in90 = addDays(today, 90);
  if (status === "expired") return { some: { expiresAt: { lt: today } } };
  if (status === "expiring") {
    return {
      some: { expiresAt: { gte: today, lte: in90 } },
      none: { expiresAt: { lt: today } }
    };
  }
  if (status === "normal") {
    return { some: {}, none: { expiresAt: { lte: in90 } } };
  }
  return { none: {} };
}

export function buildSupplierWhere(query: SupplierQuery, includeDeleted = false): Prisma.SupplierWhereInput {
  const today = utcDateOnly(getReferenceDate());
  const where: Prisma.SupplierWhereInput = {
    ...(includeDeleted ? {} : { deletedAt: null })
  };

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { shortName: { contains: query.search, mode: "insensitive" } },
      { supplierCode: { contains: query.search, mode: "insensitive" } },
      { creditCode: { contains: query.search, mode: "insensitive" } },
      { contacts: { some: { name: { contains: query.search, mode: "insensitive" } } } },
      { contacts: { some: { phone: { contains: query.search, mode: "insensitive" } } } }
    ];
  }
  if (query.status) where.status = query.status;
  if (query.rating === "unrated") where.currentRating = 0;
  else if (typeof query.rating === "number") where.currentRating = query.rating;
  if (query.risk) where.riskLevel = query.risk;
  if (query.categoryId) where.categoryRels = { some: { categoryId: BigInt(query.categoryId) } };
  if (query.province) where.province = query.province;
  if (query.city) where.city = query.city;
  if (query.owner) where.ownerName = { contains: query.owner, mode: "insensitive" };
  if (query.qualificationStatus) {
    where.qualifications = qualificationWhere(query.qualificationStatus, today);
  }
  return where;
}

export function supplierOrderBy(query: SupplierQuery): Prisma.SupplierOrderByWithRelationInput {
  const direction = query.sortOrder;
  if (query.sortBy === "name") return { name: direction };
  if (query.sortBy === "current_rating") return { currentRating: direction };
  if (query.sortBy === "onboarding_date") return { onboardingDate: direction };
  return { updatedAt: direction };
}

export async function findSuppliers(query: SupplierQuery) {
  const where = buildSupplierWhere(query);
  const total = await prisma.supplier.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / query.pageSize));
  const page = clampPage(query.page, totalPages);
  const items = await prisma.supplier.findMany({
    where,
    orderBy: [supplierOrderBy(query), { id: "asc" }],
    skip: (page - 1) * query.pageSize,
    take: query.pageSize,
    select: {
      id: true,
      supplierCode: true,
      name: true,
      shortName: true,
      businessScope: true,
      province: true,
      city: true,
      ownerName: true,
      status: true,
      riskLevel: true,
      currentRating: true,
      updatedAt: true,
      categoryRels: {
        where: { isPrimary: true },
        select: { category: { select: { name: true } } },
        orderBy: { createdAt: "asc" },
        take: 1
      }
    }
  });

  const supplierIds = items.map((item) => item.id);
  const qualifications =
    supplierIds.length === 0
      ? []
      : await prisma.supplierQualification.findMany({
          where: { supplierId: { in: supplierIds } },
          select: { supplierId: true, expiresAt: true }
        });
  const qualificationsBySupplier = new Map<string, Array<{ expiresAt: Date | null }>>();
  for (const qualification of qualifications) {
    const key = qualification.supplierId.toString();
    const list = qualificationsBySupplier.get(key);
    if (list) list.push({ expiresAt: qualification.expiresAt });
    else qualificationsBySupplier.set(key, [{ expiresAt: qualification.expiresAt }]);
  }
  const referenceDate = getReferenceDate();

  return {
    items: items.map((item) => {
      return {
        id: item.id,
        supplierCode: item.supplierCode,
        name: item.name,
        shortName: item.shortName,
        businessScope: item.businessScope,
        province: item.province,
        city: item.city,
        ownerName: item.ownerName,
        status: item.status,
        riskLevel: item.riskLevel,
        currentRating: item.currentRating,
        updatedAt: item.updatedAt,
        primaryCategoryName: item.categoryRels[0]?.category.name ?? null,
        qualificationSummary: summarizeSupplierQualifications(
          qualificationsBySupplier.get(item.id.toString()) ?? [],
          referenceDate
        )
      };
    }),
    total,
    page,
    totalPages
  };
}

export function findSuppliersForExport(query: SupplierQuery) {
  return prisma.supplier.findMany({
    where: buildSupplierWhere(query),
    orderBy: [supplierOrderBy(query), { id: "asc" }],
    include: {
      categoryRels: {
        include: { category: true },
        orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }]
      },
      contacts: { where: { isPrimary: true }, take: 1 },
      addresses: { where: { isDefault: true }, take: 1 },
      qualifications: { orderBy: [{ expiresAt: "asc" }, { id: "asc" }] }
    }
  });
}

export function findSupplierById(id: bigint) {
  return prisma.supplier.findFirst({
    where: { id, deletedAt: null },
    include: {
      categoryRels: {
        include: { category: true },
        orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }]
      },
      contacts: { orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }] },
      addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }] },
      qualifications: { orderBy: [{ expiresAt: "asc" }, { id: "asc" }], include: { files: true } },
      ratings: {
        orderBy: [{ ratedAt: "desc" }, { id: "desc" }],
        include: { rater: { select: { id: true, displayName: true, username: true } } }
      },
      files: { orderBy: { createdAt: "desc" } },
      creator: { select: { id: true, displayName: true } },
      updater: { select: { id: true, displayName: true } }
    }
  });
}

export async function nextSupplierCode(client: DbClient) {
  const latest = await client.supplier.findFirst({
    where: { supplierCode: { startsWith: "SUP-" } },
    orderBy: { supplierCode: "desc" },
    select: { supplierCode: true }
  });
  const current = latest ? Number.parseInt(latest.supplierCode.slice(4), 10) : 0;
  return `SUP-${String(Number.isFinite(current) ? current + 1 : 1).padStart(6, "0")}`;
}

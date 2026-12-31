import { prisma } from "@/shared/lib/db";
import { getReferenceDate } from "@/shared/lib/env";

function utcDateOnly(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export async function getDashboardData() {
  const today = utcDateOnly(getReferenceDate());
  const in30 = new Date(today.getTime() + 30 * 86_400_000);
  const in90 = new Date(today.getTime() + 90 * 86_400_000);
  const base = { deletedAt: null };

  const [
    totalSuppliers,
    activeSuppliers,
    unratedSuppliers,
    highRiskSuppliers,
    ratingAverage,
    qualificationExpired,
    qualificationExpiring,
    qualificationExpiring30,
    qualificationNormal,
    qualificationNone,
    ratingGroups,
    categoryGroups,
    categories,
    recentSuppliers
  ] = await prisma.$transaction([
    prisma.supplier.count({ where: base }),
    prisma.supplier.count({ where: { ...base, status: "active" } }),
    prisma.supplier.count({ where: { ...base, currentRating: 0 } }),
    prisma.supplier.count({ where: { ...base, riskLevel: "high" } }),
    prisma.supplier.aggregate({
      where: { ...base, currentRating: { gt: 0 } },
      _avg: { currentRating: true }
    }),
    prisma.supplier.count({
      where: { ...base, qualifications: { some: { expiresAt: { lt: today } } } }
    }),
    prisma.supplier.count({
      where: {
        ...base,
        qualifications: {
          some: { expiresAt: { gte: today, lte: in90 } },
          none: { expiresAt: { lt: today } }
        }
      }
    }),
    prisma.supplier.count({
      where: {
        ...base,
        qualifications: {
          some: { expiresAt: { gte: today, lte: in30 } },
          none: { expiresAt: { lt: today } }
        }
      }
    }),
    prisma.supplier.count({
      where: {
        ...base,
        qualifications: { some: {}, none: { expiresAt: { lte: in90 } } }
      }
    }),
    prisma.supplier.count({
      where: { ...base, qualifications: { none: {} } }
    }),
    prisma.supplier.groupBy({
      by: ["currentRating"],
      where: base,
      _count: { _all: true },
      orderBy: { currentRating: "desc" }
    }),
    prisma.supplierCategoryRel.groupBy({
      by: ["categoryId"],
      where: { supplier: base },
      _count: { _all: true },
      orderBy: { _count: { categoryId: "desc" } },
      take: 8
    }),
    prisma.supplierCategory.findMany({ select: { id: true, name: true } }),
    prisma.supplier.findMany({
      where: base,
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: {
        id: true,
        supplierCode: true,
        name: true,
        status: true,
        riskLevel: true,
        currentRating: true,
        updatedAt: true
      }
    })
  ]);

  const categoryName = new Map(categories.map((category) => [category.id.toString(), category.name]));
  const ratingDistribution = [5, 4, 3, 2, 1, 0].map((rating) => ({
    rating,
    label: rating === 0 ? "未评级" : `${rating} 星`,
    count:
      (ratingGroups.find((group) => group.currentRating === rating)?._count as
        | { _all?: number }
        | undefined)?._all ?? 0
  }));

  const qualificationCounts = {
    expired: qualificationExpired,
    expiring: qualificationExpiring,
    expiring30: qualificationExpiring30,
    normal: qualificationNormal,
    none: qualificationNone
  };

  return {
    metrics: {
      totalSuppliers,
      activeSuppliers,
      unratedSuppliers,
      averageRating: Number((ratingAverage._avg.currentRating ?? 0).toFixed(2)),
      highRiskSuppliers,
      qualificationExpiring,
      qualificationExpiring30
    },
    ratingDistribution,
    categoryDistribution: categoryGroups.map((group) => ({
      categoryId: group.categoryId,
      name: categoryName.get(group.categoryId.toString()) ?? "未命名分类",
      count: (group._count as { _all?: number } | undefined)?._all ?? 0
    })),
    qualificationCounts,
    recentSuppliers,
    referenceDate: today
  };
}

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
    qualificationExpiring30,
    qualificationExpiring90,
    qualificationValid,
    qualificationLongTerm,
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
    prisma.supplierQualification.count({ where: { supplier: base, expiresAt: { lt: today } } }),
    prisma.supplierQualification.count({
      where: { supplier: base, expiresAt: { gte: today, lte: in30 } }
    }),
    prisma.supplierQualification.count({
      where: { supplier: base, expiresAt: { gt: in30, lte: in90 } }
    }),
    prisma.supplierQualification.count({ where: { supplier: base, expiresAt: { gt: in90 } } }),
    prisma.supplierQualification.count({ where: { supplier: base, expiresAt: null } }),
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
    expiring30: qualificationExpiring30,
    expiring90: qualificationExpiring90,
    valid: qualificationValid,
    longTerm: qualificationLongTerm
  };

  return {
    metrics: {
      totalSuppliers,
      activeSuppliers,
      unratedSuppliers,
      averageRating: Number((ratingAverage._avg.currentRating ?? 0).toFixed(2)),
      highRiskSuppliers,
      ["expiring" + "Within90"]: qualificationExpiring30 + qualificationExpiring90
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

import { Prisma } from "@prisma/client";
import { writeAudit } from "@/modules/audit";
import { ConflictError, NotFoundError, ValidationError } from "@/shared/lib/errors";
import { describeChanges } from "@/shared/lib/domain";
import { prisma } from "@/shared/lib/db";
import { optionalDate } from "@/shared/lib/validation";
import {
  buildSupplierWhere,
  findSupplierById,
  findSuppliers,
  findSuppliersForExport,
  nextSupplierCode,
  supplierOrderBy
} from "@/modules/supplier/server/supplier-repository";
import type {
  CreateSupplierInput,
  SupplierQuery,
  UpdateSupplierInput
} from "@/modules/supplier/schemas/supplier";

function parseId(id: string) {
  try {
    const value = BigInt(id);
    if (value <= 0n) throw new Error();
    return value;
  } catch {
    throw new NotFoundError("供应商不存在");
  }
}

function supplierData(input: CreateSupplierInput | UpdateSupplierInput) {
  const data: Prisma.SupplierUncheckedUpdateInput = {};
  if (input.supplierCode !== undefined) data.supplierCode = input.supplierCode;
  if (input.name !== undefined) data.name = input.name;
  if (input.shortName !== undefined) data.shortName = input.shortName || null;
  if (input.creditCode !== undefined) data.creditCode = input.creditCode || null;
  if (input.country !== undefined) data.country = input.country || "中国";
  if (input.province !== undefined) data.province = input.province || null;
  if (input.city !== undefined) data.city = input.city || null;
  if (input.address !== undefined) data.address = input.address || null;
  if (input.website !== undefined) data.website = input.website || null;
  if (input.companyType !== undefined) data.companyType = input.companyType || null;
  if (input.legalRepresentative !== undefined) data.legalRepresentative = input.legalRepresentative || null;
  if (input.registeredCapital !== undefined) {
    data.registeredCapital = input.registeredCapital === null ? null : new Prisma.Decimal(input.registeredCapital);
  }
  if (input.establishedDate !== undefined) data.establishedDate = optionalDate(input.establishedDate);
  if (input.businessScope !== undefined) data.businessScope = input.businessScope || null;
  if (input.status !== undefined) data.status = input.status;
  if (input.statusReason !== undefined) data.statusReason = input.statusReason || null;
  if (input.riskLevel !== undefined) data.riskLevel = input.riskLevel;
  if (input.ownerName !== undefined) data.ownerName = input.ownerName || null;
  if (input.source !== undefined) data.source = input.source || null;
  if (input.onboardingDate !== undefined) data.onboardingDate = optionalDate(input.onboardingDate);
  if (input.notes !== undefined) data.notes = input.notes || null;
  return data;
}

function categoryRelations(input: CreateSupplierInput | UpdateSupplierInput) {
  if (!input.categoryIds && input.primaryCategoryId === undefined) return null;
  const ids = new Set((input.categoryIds ?? []).map(Number));
  const primary = input.primaryCategoryId ? Number(input.primaryCategoryId) : null;
  if (primary) ids.add(primary);
  return [...ids].map((categoryId) => ({
    categoryId: BigInt(categoryId),
    isPrimary: categoryId === primary
  }));
}

export async function listSuppliers(query: SupplierQuery) {
  const { items, total } = await findSuppliers(query);
  return {
    items,
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.pageSize))
    },
    filters: query,
    where: buildSupplierWhere(query),
    orderBy: supplierOrderBy(query)
  };
}

export async function getSupplier(id: string) {
  const supplier = await findSupplierById(parseId(id));
  if (!supplier) throw new NotFoundError("供应商不存在");
  return supplier;
}

export async function exportSupplierRows(query: SupplierQuery) {
  return findSuppliersForExport(query);
}

export async function createSupplier(
  actorId: bigint,
  input: CreateSupplierInput,
  requestSource?: string
) {
  return prisma.$transaction(
    async (tx) => {
      const relations = categoryRelations(input);
      if (relations?.some((item) => item.isPrimary)) {
        const categoryId = relations.find((item) => item.isPrimary)!.categoryId;
        const category = await tx.supplierCategory.findUnique({ where: { id: categoryId } });
        if (!category) throw new ValidationError({ primaryCategoryId: "主营分类不存在" });
      }

      const data = supplierData(input);
      const supplier = await tx.supplier.create({
        data: {
          ...(data as Prisma.SupplierUncheckedCreateInput),
          supplierCode: input.supplierCode || await nextSupplierCode(tx),
          name: input.name,
          country: input.country,
          status: input.status,
          riskLevel: input.riskLevel,
          createdBy: actorId,
          updatedBy: actorId,
          ...(relations
            ? { categoryRels: { create: relations } }
            : {})
        }
      });
      await writeAudit(tx, {
        actorId,
        action: "supplier_created",
        entityType: "supplier",
        entityId: supplier.id,
        changes: { after: supplier },
        requestSource
      });
      return supplier;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );
}

export async function updateSupplier(
  id: string,
  actorId: bigint,
  input: UpdateSupplierInput,
  requestSource?: string
) {
  const supplierId = parseId(id);
  return prisma.$transaction(
    async (tx) => {
      const before = await tx.supplier.findFirst({ where: { id: supplierId, deletedAt: null } });
      if (!before) throw new NotFoundError("供应商不存在");
      if (input.version !== undefined && before.version !== input.version) {
        throw new ConflictError("供应商档案已被其他用户修改，请刷新后重试");
      }

      const data = supplierData(input);
      const updated = await tx.supplier.updateMany({
        where: { id: supplierId, version: before.version, deletedAt: null },
        data: {
          ...(data as Prisma.SupplierUpdateManyMutationInput),
          updatedBy: actorId,
          version: { increment: 1 }
        }
      });
      if (updated.count !== 1) {
        throw new ConflictError("供应商档案已被其他用户修改，请刷新后重试");
      }

      const relations = categoryRelations(input);
      if (relations) {
        if (relations.some((item) => item.isPrimary)) {
          const category = await tx.supplierCategory.findUnique({
            where: { id: relations.find((item) => item.isPrimary)!.categoryId }
          });
          if (!category) throw new ValidationError({ primaryCategoryId: "主营分类不存在" });
        }
        await tx.supplierCategoryRel.deleteMany({ where: { supplierId } });
        if (relations.length) {
          await tx.supplierCategoryRel.createMany({
            data: relations.map((item) => ({ ...item, supplierId }))
          });
        }
      }

      const after = await tx.supplier.findUniqueOrThrow({ where: { id: supplierId } });
      const changes = describeChanges(
        before as unknown as Record<string, unknown>,
        after as unknown as Record<string, unknown>,
        Object.keys(after)
      );
      await writeAudit(tx, {
        actorId,
        action: "supplier_updated",
        entityType: "supplier",
        entityId: supplierId,
        changes,
        requestSource
      });
      return after;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );
}

export async function changeSupplierStatus(
  id: string,
  actorId: bigint,
  status: "active" | "suspended" | "inactive" | "blacklisted",
  reason: string | undefined,
  requestSource?: string
) {
  return updateSupplier(id, actorId, { status, statusReason: reason ?? null }, requestSource);
}

export async function softDeleteSupplier(id: string, actorId: bigint, requestSource?: string) {
  const supplierId = parseId(id);
  return prisma.$transaction(async (tx) => {
    const before = await tx.supplier.findFirst({ where: { id: supplierId, deletedAt: null } });
    if (!before) throw new NotFoundError("供应商不存在");
    const after = await tx.supplier.update({
      where: { id: supplierId },
      data: { deletedAt: new Date(), status: "inactive", updatedBy: actorId, version: { increment: 1 } }
    });
    await writeAudit(tx, {
      actorId,
      action: "supplier_deleted",
      entityType: "supplier",
      entityId: supplierId,
      changes: { before: { status: before.status }, after: { status: after.status, deleted: true } },
      requestSource
    });
    return after;
  });
}

export async function restoreSupplier(id: string, actorId: bigint, requestSource?: string) {
  const supplierId = parseId(id);
  return prisma.$transaction(async (tx) => {
    const before = await tx.supplier.findFirst({ where: { id: supplierId, deletedAt: { not: null } } });
    if (!before) throw new NotFoundError("待恢复的供应商不存在");
    const after = await tx.supplier.update({
      where: { id: supplierId },
      data: { deletedAt: null, status: "active", updatedBy: actorId, version: { increment: 1 } }
    });
    await writeAudit(tx, {
      actorId,
      action: "supplier_restored",
      entityType: "supplier",
      entityId: supplierId,
      changes: { before: { deleted: true }, after: { status: "active", deleted: false } },
      requestSource
    });
    return after;
  });
}

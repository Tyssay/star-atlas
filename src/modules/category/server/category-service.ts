import { writeAudit } from "@/modules/audit";
import { prisma } from "@/shared/lib/db";
import { ConflictError, NotFoundError, ValidationError } from "@/shared/lib/errors";
import type { CreateCategoryInput, UpdateCategoryInput } from "@/modules/category/schemas/category";

async function assertValidParent(parentId: bigint | null, currentId?: bigint) {
  let cursor = parentId;
  const visited = new Set<string>();
  while (cursor) {
    if (currentId && cursor === currentId) {
      throw new ValidationError({ parentId: "分类不能设置为自己或下级分类" });
    }
    if (visited.has(cursor.toString())) {
      throw new ValidationError({ parentId: "分类层级存在循环" });
    }
    visited.add(cursor.toString());
    const category = await prisma.supplierCategory.findUnique({
      where: { id: cursor },
      select: { parentId: true }
    });
    if (!category) throw new ValidationError({ parentId: "上级分类不存在" });
    cursor = category.parentId;
  }
}

export function listCategories() {
  return prisma.supplierCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      parent: { select: { id: true, name: true } },
      _count: { select: { supplierRels: true, children: true } }
    }
  });
}

export async function createCategory(
  actorId: bigint,
  input: CreateCategoryInput,
  requestSource?: string
) {
  const parentId = input.parentId ? BigInt(input.parentId) : null;
  await assertValidParent(parentId);
  return prisma.$transaction(async (tx) => {
    const category = await tx.supplierCategory.create({
      data: {
        code: input.code,
        name: input.name,
        parentId,
        sortOrder: input.sortOrder,
        isActive: input.isActive
      }
    });
    await writeAudit(tx, {
      actorId,
      action: "category_created",
      entityType: "category",
      entityId: category.id,
      changes: { after: category },
      requestSource
    });
    return category;
  });
}

export async function updateCategory(
  actorId: bigint,
  input: UpdateCategoryInput,
  requestSource?: string
) {
  const id = BigInt(input.id);
  const before = await prisma.supplierCategory.findUnique({ where: { id } });
  if (!before) throw new NotFoundError("分类不存在");
  if (input.parentId !== undefined) {
    await assertValidParent(input.parentId ? BigInt(input.parentId) : null, id);
  }
  return prisma.$transaction(async (tx) => {
    const after = await tx.supplierCategory.update({
      where: { id },
      data: {
        ...(input.code !== undefined ? { code: input.code } : {}),
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.parentId !== undefined
          ? { parentId: input.parentId ? BigInt(input.parentId) : null }
          : {}),
        ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {})
      }
    });
    await writeAudit(tx, {
      actorId,
      action: "category_updated",
      entityType: "category",
      entityId: id,
      changes: { before, after },
      requestSource
    });
    return after;
  });
}

export async function deleteCategory(id: string, actorId: bigint, requestSource?: string) {
  let categoryId: bigint;
  try {
    categoryId = BigInt(id);
  } catch {
    throw new NotFoundError("分类不存在");
  }
  return prisma.$transaction(async (tx) => {
    const category = await tx.supplierCategory.findUnique({
      where: { id: categoryId },
      include: { _count: { select: { supplierRels: true, children: true } } }
    });
    if (!category) throw new NotFoundError("分类不存在");
    if (category._count.supplierRels > 0 || category._count.children > 0) {
      throw new ConflictError("分类仍被供应商或下级分类使用，请先停用而不是删除");
    }
    await tx.supplierCategory.delete({ where: { id: categoryId } });
    await writeAudit(tx, {
      actorId,
      action: "category_deleted",
      entityType: "category",
      entityId: categoryId,
      changes: { before: category },
      requestSource
    });
    return category;
  });
}

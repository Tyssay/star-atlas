import { Prisma } from "@prisma/client";
import { writeAudit } from "@/modules/audit";
import { prisma } from "@/shared/lib/db";
import { NotFoundError } from "@/shared/lib/errors";

function parseId(value: string, message = "地址不存在") {
  try {
    return BigInt(value);
  } catch {
    throw new NotFoundError(message);
  }
}

function normalize(input: Record<string, unknown>) {
  const result: Record<string, unknown> = { ...input };
  for (const key of ["province", "city", "district", "postalCode"]) {
    if (result[key] === "") result[key] = null;
  }
  return result;
}

export async function listAddresses(supplierId: string) {
  return prisma.supplierAddress.findMany({
    where: { supplierId: parseId(supplierId, "供应商不存在") },
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }]
  });
}

export async function createAddress(
  supplierId: string,
  actorId: bigint,
  input: Record<string, unknown>,
  requestSource?: string
) {
  const id = parseId(supplierId, "供应商不存在");
  return prisma.$transaction(async (tx) => {
    const supplier = await tx.supplier.findFirst({ where: { id, deletedAt: null }, select: { id: true } });
    if (!supplier) throw new NotFoundError("供应商不存在");
    if (input.isDefault) {
      await tx.supplierAddress.updateMany({
        where: { supplierId: id, isDefault: true },
        data: { isDefault: false }
      });
    }
    const address = await tx.supplierAddress.create({
      data: {
        ...(normalize(input) as Prisma.SupplierAddressUncheckedCreateInput),
        supplierId: id,
        detail: String(input.detail)
      }
    });
    await writeAudit(tx, {
      actorId,
      action: "address_created",
      entityType: "supplier",
      entityId: id,
      changes: { addressId: address.id, after: address },
      requestSource
    });
    return address;
  });
}

export async function updateAddress(
  addressId: string,
  actorId: bigint,
  input: Record<string, unknown>,
  requestSource?: string
) {
  const id = parseId(addressId);
  return prisma.$transaction(async (tx) => {
    const before = await tx.supplierAddress.findUnique({ where: { id } });
    if (!before) throw new NotFoundError("地址不存在");
    if (input.isDefault === true) {
      await tx.supplierAddress.updateMany({
        where: { supplierId: before.supplierId, isDefault: true, id: { not: id } },
        data: { isDefault: false }
      });
    }
    const after = await tx.supplierAddress.update({ where: { id }, data: normalize(input) });
    await writeAudit(tx, {
      actorId,
      action: "address_updated",
      entityType: "supplier",
      entityId: before.supplierId,
      changes: { addressId: id, before, after },
      requestSource
    });
    return after;
  });
}

export async function deleteAddress(addressId: string, actorId: bigint, requestSource?: string) {
  const id = parseId(addressId);
  return prisma.$transaction(async (tx) => {
    const before = await tx.supplierAddress.findUnique({ where: { id } });
    if (!before) throw new NotFoundError("地址不存在");
    await tx.supplierAddress.delete({ where: { id } });
    await writeAudit(tx, {
      actorId,
      action: "address_deleted",
      entityType: "supplier",
      entityId: before.supplierId,
      changes: { addressId: id, before },
      requestSource
    });
    return before;
  });
}

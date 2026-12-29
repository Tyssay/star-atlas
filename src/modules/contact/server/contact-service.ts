import { Prisma } from "@prisma/client";
import { writeAudit } from "@/modules/audit";
import { prisma } from "@/shared/lib/db";
import { NotFoundError } from "@/shared/lib/errors";

function parseId(value: string, message = "联系人不存在") {
  try {
    return BigInt(value);
  } catch {
    throw new NotFoundError(message);
  }
}

function normalize<T extends Record<string, unknown>>(input: T) {
  const result: Record<string, unknown> = { ...input };
  for (const key of ["title", "department", "phone", "email", "wechat", "notes"]) {
    if (result[key] === "") result[key] = null;
  }
  return result;
}

export async function listContacts(supplierId: string) {
  const id = parseId(supplierId, "供应商不存在");
  return prisma.supplierContact.findMany({
    where: { supplierId: id },
    orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }]
  });
}

export async function createContact(
  supplierId: string,
  actorId: bigint,
  input: Record<string, unknown>,
  requestSource?: string
) {
  const id = parseId(supplierId, "供应商不存在");
  return prisma.$transaction(async (tx) => {
    const supplier = await tx.supplier.findFirst({ where: { id, deletedAt: null }, select: { id: true } });
    if (!supplier) throw new NotFoundError("供应商不存在");
    if (input.isPrimary) {
      await tx.supplierContact.updateMany({
        where: { supplierId: id, isPrimary: true },
        data: { isPrimary: false }
      });
    }
    const contact = await tx.supplierContact.create({
      data: {
        ...(normalize(input) as Prisma.SupplierContactUncheckedCreateInput),
        supplierId: id,
        name: String(input.name)
      }
    });
    await writeAudit(tx, {
      actorId,
      action: "contact_created",
      entityType: "supplier",
      entityId: id,
      changes: { contactId: contact.id, after: contact },
      requestSource
    });
    return contact;
  });
}

export async function updateContact(
  contactId: string,
  actorId: bigint,
  input: Record<string, unknown>,
  requestSource?: string
) {
  const id = parseId(contactId);
  return prisma.$transaction(async (tx) => {
    const before = await tx.supplierContact.findUnique({ where: { id } });
    if (!before) throw new NotFoundError("联系人不存在");
    if (input.isPrimary === true) {
      await tx.supplierContact.updateMany({
        where: { supplierId: before.supplierId, isPrimary: true, id: { not: id } },
        data: { isPrimary: false }
      });
    }
    const after = await tx.supplierContact.update({
      where: { id },
      data: normalize(input)
    });
    await writeAudit(tx, {
      actorId,
      action: "contact_updated",
      entityType: "supplier",
      entityId: before.supplierId,
      changes: { contactId: id, before, after },
      requestSource
    });
    return after;
  });
}

export async function deleteContact(contactId: string, actorId: bigint, requestSource?: string) {
  const id = parseId(contactId);
  return prisma.$transaction(async (tx) => {
    const before = await tx.supplierContact.findUnique({ where: { id } });
    if (!before) throw new NotFoundError("联系人不存在");
    await tx.supplierContact.delete({ where: { id } });
    await writeAudit(tx, {
      actorId,
      action: "contact_deleted",
      entityType: "supplier",
      entityId: before.supplierId,
      changes: { contactId: id, before },
      requestSource
    });
    return before;
  });
}

import { Prisma } from "@prisma/client";
import { writeAudit } from "@/modules/audit";
import { prisma } from "@/shared/lib/db";
import { NotFoundError, ValidationError } from "@/shared/lib/errors";
import { optionalDate } from "@/shared/lib/validation";

function parseId(value: string, message = "资质不存在") {
  try {
    return BigInt(value);
  } catch {
    throw new NotFoundError(message);
  }
}

function normalize(input: Record<string, unknown>) {
  const result: Record<string, unknown> = { ...input };
  for (const key of ["certificateNo", "issuer", "scope", "notes"]) {
    if (result[key] === "") result[key] = null;
  }
  if ("issuedAt" in input) result.issuedAt = optionalDate(input.issuedAt);
  if ("expiresAt" in input) result.expiresAt = optionalDate(input.expiresAt);
  const issuedAt = result.issuedAt as Date | null | undefined;
  const expiresAt = result.expiresAt as Date | null | undefined;
  if (issuedAt && expiresAt && expiresAt < issuedAt) {
    throw new ValidationError({ expiresAt: "到期日期不得早于发证日期" });
  }
  return result;
}

export async function listQualifications(supplierId: string) {
  return prisma.supplierQualification.findMany({
    where: { supplierId: parseId(supplierId, "供应商不存在") },
    orderBy: [{ expiresAt: "asc" }, { id: "asc" }],
    include: { files: true }
  });
}

export async function createQualification(
  supplierId: string,
  actorId: bigint,
  input: Record<string, unknown>,
  requestSource?: string
) {
  const id = parseId(supplierId, "供应商不存在");
  return prisma.$transaction(async (tx) => {
    const supplier = await tx.supplier.findFirst({ where: { id, deletedAt: null }, select: { id: true } });
    if (!supplier) throw new NotFoundError("供应商不存在");
    const qualification = await tx.supplierQualification.create({
      data: {
        ...(normalize(input) as Prisma.SupplierQualificationUncheckedCreateInput),
        supplierId: id,
        name: String(input.name)
      }
    });
    await writeAudit(tx, {
      actorId,
      action: "qualification_created",
      entityType: "supplier",
      entityId: id,
      changes: { qualificationId: qualification.id, after: qualification },
      requestSource
    });
    return qualification;
  });
}

export async function updateQualification(
  qualificationId: string,
  actorId: bigint,
  input: Record<string, unknown>,
  requestSource?: string
) {
  const id = parseId(qualificationId);
  return prisma.$transaction(async (tx) => {
    const before = await tx.supplierQualification.findUnique({ where: { id } });
    if (!before) throw new NotFoundError("资质不存在");
    const after = await tx.supplierQualification.update({ where: { id }, data: normalize(input) });
    await writeAudit(tx, {
      actorId,
      action: "qualification_updated",
      entityType: "supplier",
      entityId: before.supplierId,
      changes: { qualificationId: id, before, after },
      requestSource
    });
    return after;
  });
}

export async function deleteQualification(
  qualificationId: string,
  actorId: bigint,
  requestSource?: string
) {
  const id = parseId(qualificationId);
  return prisma.$transaction(async (tx) => {
    const before = await tx.supplierQualification.findUnique({ where: { id } });
    if (!before) throw new NotFoundError("资质不存在");
    await tx.supplierQualification.delete({ where: { id } });
    await writeAudit(tx, {
      actorId,
      action: "qualification_deleted",
      entityType: "supplier",
      entityId: before.supplierId,
      changes: { qualificationId: id, before },
      requestSource
    });
    return before;
  });
}

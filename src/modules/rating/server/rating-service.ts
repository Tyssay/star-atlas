import { Prisma } from "@prisma/client";
import { writeAudit } from "@/modules/audit";
import { prisma } from "@/shared/lib/db";
import { NotFoundError } from "@/shared/lib/errors";
import type { CreateRatingInput } from "@/modules/rating/schemas/rating";

function parseSupplierId(id: string) {
  try {
    return BigInt(id);
  } catch {
    throw new NotFoundError("供应商不存在");
  }
}

function todayUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export async function listRatings(supplierId: string) {
  const id = parseSupplierId(supplierId);
  const supplier = await prisma.supplier.findFirst({
    where: { id, deletedAt: null },
    select: { id: true }
  });
  if (!supplier) throw new NotFoundError("供应商不存在");
  return prisma.supplierRating.findMany({
    where: { supplierId: id },
    orderBy: [{ ratedAt: "desc" }, { id: "desc" }],
    include: { rater: { select: { id: true, username: true, displayName: true } } }
  });
}

export async function createRating(
  supplierId: string,
  actorId: bigint,
  input: CreateRatingInput,
  requestSource?: string
) {
  const id = parseSupplierId(supplierId);
  return prisma.$transaction(
    async (tx) => {
      const supplier = await tx.supplier.findFirst({
        where: { id, deletedAt: null },
        select: { id: true, currentRating: true }
      });
      if (!supplier) throw new NotFoundError("供应商不存在");

      const now = new Date();
      const rating = await tx.supplierRating.create({
        data: {
          supplierId: id,
          rating: input.rating,
          comment: input.comment,
          ratedBy: actorId,
          ratedAt: now
        },
        include: { rater: { select: { id: true, displayName: true } } }
      });
      await tx.supplier.update({
        where: { id },
        data: {
          currentRating: input.rating,
          lastRatedAt: todayUtc(),
          updatedBy: actorId,
          version: { increment: 1 }
        }
      });
      await writeAudit(tx, {
        actorId,
        action: "rating_created",
        entityType: "supplier",
        entityId: id,
        changes: {
          oldRating: supplier.currentRating,
          newRating: input.rating,
          comment: input.comment,
          ratingId: rating.id
        },
        requestSource
      });
      return rating;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );
}

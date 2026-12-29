import { prisma } from "@/shared/lib/db";

export interface AuditQuery {
  page: number;
  pageSize: number;
  entityType?: string;
  action?: string;
  actorId?: bigint;
  entityId?: bigint;
}

export async function listAuditLogs(query: AuditQuery) {
  const where = {
    ...(query.entityType ? { entityType: query.entityType } : {}),
    ...(query.action ? { action: query.action } : {}),
    ...(query.actorId ? { actorId: query.actorId } : {})
    ,...(query.entityId ? { entityId: query.entityId } : {})
  };
  const [items, total] = await prisma.$transaction([
    prisma.auditLog.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      include: { actor: { select: { id: true, username: true, displayName: true, role: true } } }
    }),
    prisma.auditLog.count({ where })
  ]);
  return {
    items,
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.pageSize))
    }
  };
}

export async function listEntityAuditLogs(entityType: string, entityId: bigint) {
  return prisma.auditLog.findMany({
    where: { entityType, entityId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 100,
    include: { actor: { select: { id: true, username: true, displayName: true } } }
  });
}

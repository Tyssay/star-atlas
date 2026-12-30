import type { Prisma } from "@prisma/client";
import { prisma } from "@/shared/lib/db";
import { clampPage } from "@/shared/lib/list-pagination";

export interface AuditQuery {
  page: number;
  pageSize: number;
  entityType?: string;
  action?: string;
  actorId?: bigint;
  entityId?: bigint;
  sortBy?: "created_at" | "action" | "entity_type";
  sortOrder?: "asc" | "desc";
}

function auditOrderBy(query: AuditQuery): Prisma.AuditLogOrderByWithRelationInput[] {
  const direction = query.sortOrder ?? "desc";
  if (query.sortBy === "action") {
    return [{ action: direction }, { createdAt: "desc" }, { id: "desc" }];
  }
  if (query.sortBy === "entity_type") {
    return [{ entityType: direction }, { createdAt: "desc" }, { id: "desc" }];
  }
  return [{ createdAt: direction }, { id: direction }];
}

export async function listAuditLogs(query: AuditQuery) {
  const where = {
    ...(query.entityType ? { entityType: query.entityType } : {}),
    ...(query.action ? { action: query.action } : {}),
    ...(query.actorId ? { actorId: query.actorId } : {}),
    ...(query.entityId ? { entityId: query.entityId } : {})
  };
  const total = await prisma.auditLog.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / query.pageSize));
  const page = clampPage(query.page, totalPages);
  const items = await prisma.auditLog.findMany({
    where,
    orderBy: auditOrderBy(query),
    skip: (page - 1) * query.pageSize,
    take: query.pageSize,
    include: { actor: { select: { id: true, username: true, displayName: true, role: true } } }
  });
  return {
    items,
    pagination: {
      page,
      pageSize: query.pageSize,
      total,
      totalPages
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

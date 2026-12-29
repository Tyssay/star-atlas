import { Prisma } from "@prisma/client";
import { prisma } from "@/shared/lib/db";

type AuditClient = Prisma.TransactionClient | typeof prisma;

export interface AuditInput {
  actorId?: bigint | null;
  action: string;
  entityType: string;
  entityId?: bigint | null;
  changes?: unknown;
  requestSource?: string;
}

export async function writeAudit(client: AuditClient, input: AuditInput) {
  return client.auditLog.create({
    data: {
      actorId: input.actorId ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      changes: input.changes === undefined ? undefined : (input.changes as Prisma.InputJsonValue),
      requestSource: input.requestSource
    }
  });
}

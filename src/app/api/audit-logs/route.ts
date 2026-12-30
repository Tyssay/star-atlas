import { z } from "zod";
import { listAuditLogs } from "@/modules/audit";
import { handleRoute, ok } from "@/shared/lib/api";
import { requireApiAdmin } from "@/shared/lib/auth";
import { isListPageSize } from "@/shared/lib/list-pagination";
import { parseInput } from "@/shared/lib/validation";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().refine(isListPageSize).default(20),
  entityType: z.string().trim().max(50).optional(),
  action: z.string().trim().max(50).optional(),
  actorId: z.coerce.number().int().positive().optional(),
  sortBy: z.enum(["created_at", "action", "entity_type"]).default("created_at"),
  sortOrder: z.enum(["asc", "desc"]).default("desc")
});

export async function GET(request: Request) {
  return handleRoute(async () => {
    await requireApiAdmin();
    const query = parseInput(querySchema, Object.fromEntries(new URL(request.url).searchParams));
    const result = await listAuditLogs({
      page: query.page,
      pageSize: query.pageSize,
      entityType: query.entityType,
      action: query.action,
      actorId: query.actorId ? BigInt(query.actorId) : undefined,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder
    });
    return ok(result.items, result.pagination);
  });
}

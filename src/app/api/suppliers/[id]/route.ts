import {
  changeSupplierStatus,
  getSupplier,
  restoreSupplier,
  softDeleteSupplier,
  updateSupplier,
  updateSupplierSchema
} from "@/modules/supplier";
import { z } from "zod";
import { assertSameOrigin, requireApiAdmin, requireApiUser, requestSourceFromHeaders } from "@/shared/lib/auth";
import { handleRoute, ok, readJson } from "@/shared/lib/api";
import { parseInput } from "@/shared/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  return handleRoute(async () => {
    await requireApiUser();
    const { id } = await context.params;
    return ok(await getSupplier(id));
  });
}

export async function PATCH(request: Request, context: Context) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireApiAdmin();
    const { id } = await context.params;
    const body = await readJson(request);
    if (body && body.restore === true) {
      return ok(await restoreSupplier(id, user.id, requestSourceFromHeaders(request.headers)));
    }
    const input = parseInput(updateSupplierSchema, body);
    return ok(await updateSupplier(id, user.id, input, requestSourceFromHeaders(request.headers)));
  });
}

export async function DELETE(request: Request, context: Context) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireApiAdmin();
    const { id } = await context.params;
    return ok(await softDeleteSupplier(id, user.id, requestSourceFromHeaders(request.headers)));
  });
}

const statusSchema = z.object({
  status: z.enum(["active", "suspended", "inactive", "blacklisted"]),
  reason: z.string().trim().max(300).optional()
});

export async function PUT(request: Request, context: Context) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireApiAdmin();
    const { id } = await context.params;
    const input = parseInput(statusSchema, await readJson(request));
    return ok(
      await changeSupplierStatus(
        id,
        user.id,
        input.status,
        input.reason,
        requestSourceFromHeaders(request.headers)
      )
    );
  });
}

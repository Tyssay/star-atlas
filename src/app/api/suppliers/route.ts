import {
  createSupplier,
  createSupplierSchema,
  listSuppliers,
  supplierQuerySchema
} from "@/modules/supplier";
import { assertSameOrigin, requireApiAdmin, requireApiUser, requestSourceFromHeaders } from "@/shared/lib/auth";
import { handleRoute, ok, readJson } from "@/shared/lib/api";
import { parseInput } from "@/shared/lib/validation";

export async function GET(request: Request) {
  return handleRoute(async () => {
    await requireApiUser();
    const query = parseInput(supplierQuerySchema, Object.fromEntries(new URL(request.url).searchParams));
    const result = await listSuppliers(query);
    return ok(result.items, result.pagination);
  });
}

export async function POST(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireApiAdmin();
    const input = parseInput(createSupplierSchema, await readJson(request));
    const supplier = await createSupplier(user.id, input, requestSourceFromHeaders(request.headers));
    return ok(supplier, undefined, 201);
  });
}

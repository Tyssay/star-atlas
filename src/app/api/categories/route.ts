import {
  createCategory,
  createCategorySchema,
  deleteCategory,
  listCategories,
  updateCategory,
  updateCategorySchema
} from "@/modules/category";
import { assertSameOrigin, requireApiAdmin, requireApiUser, requestSourceFromHeaders } from "@/shared/lib/auth";
import { handleRoute, ok, readJson } from "@/shared/lib/api";
import { parseInput } from "@/shared/lib/validation";
import { z } from "zod";

export async function GET() {
  return handleRoute(async () => {
    await requireApiUser();
    return ok(await listCategories());
  });
}

export async function POST(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireApiAdmin();
    const input = parseInput(createCategorySchema, await readJson(request));
    return ok(
      await createCategory(user.id, input, requestSourceFromHeaders(request.headers)),
      undefined,
      201
    );
  });
}

export async function PATCH(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireApiAdmin();
    const input = parseInput(updateCategorySchema, await readJson(request));
    return ok(
      await updateCategory(user.id, input, requestSourceFromHeaders(request.headers))
    );
  });
}

export async function DELETE(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireApiAdmin();
    const input = parseInput(z.object({ id: z.coerce.number().int().positive() }), await readJson(request));
    return ok(
      await deleteCategory(String(input.id), user.id, requestSourceFromHeaders(request.headers))
    );
  });
}

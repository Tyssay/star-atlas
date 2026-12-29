import {
  deleteQualification,
  updateQualification,
  updateQualificationSchema
} from "@/modules/qualification";
import { assertSameOrigin, requireApiAdmin, requestSourceFromHeaders } from "@/shared/lib/auth";
import { handleRoute, ok, readJson } from "@/shared/lib/api";
import { parseInput } from "@/shared/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireApiAdmin();
    const { id } = await context.params;
    const input = parseInput(updateQualificationSchema, await readJson(request));
    return ok(
      await updateQualification(id, user.id, input, requestSourceFromHeaders(request.headers))
    );
  });
}

export async function DELETE(request: Request, context: Context) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireApiAdmin();
    const { id } = await context.params;
    return ok(
      await deleteQualification(id, user.id, requestSourceFromHeaders(request.headers))
    );
  });
}

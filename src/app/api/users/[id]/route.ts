import { updateUser, updateUserSchema } from "@/modules/user";
import { assertSameOrigin, requireApiAdmin, requestSourceFromHeaders } from "@/shared/lib/auth";
import { handleRoute, ok, readJson } from "@/shared/lib/api";
import { parseInput } from "@/shared/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const actor = await requireApiAdmin();
    const { id } = await context.params;
    const input = parseInput(updateUserSchema, await readJson(request));
    return ok(await updateUser(id, actor.id, input, requestSourceFromHeaders(request.headers)));
  });
}

import { createUser, createUserSchema, listUsers } from "@/modules/user";
import { assertSameOrigin, requireApiAdmin, requestSourceFromHeaders } from "@/shared/lib/auth";
import { handleRoute, ok, readJson } from "@/shared/lib/api";
import { parseInput } from "@/shared/lib/validation";

export async function GET() {
  return handleRoute(async () => {
    await requireApiAdmin();
    return ok(await listUsers());
  });
}

export async function POST(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const actor = await requireApiAdmin();
    const input = parseInput(createUserSchema, await readJson(request));
    return ok(
      await createUser(actor.id, input, requestSourceFromHeaders(request.headers)),
      undefined,
      201
    );
  });
}

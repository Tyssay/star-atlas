import {
  createRating,
  createRatingSchema,
  listRatings
} from "@/modules/rating";
import { assertSameOrigin, requireApiAdmin, requireApiUser, requestSourceFromHeaders } from "@/shared/lib/auth";
import { handleRoute, ok, readJson } from "@/shared/lib/api";
import { parseInput } from "@/shared/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  return handleRoute(async () => {
    await requireApiUser();
    const { id } = await context.params;
    return ok(await listRatings(id));
  });
}

export async function POST(request: Request, context: Context) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireApiAdmin();
    const { id } = await context.params;
    const input = parseInput(createRatingSchema, await readJson(request));
    const rating = await createRating(id, user.id, input, requestSourceFromHeaders(request.headers));
    return ok(rating, undefined, 201);
  });
}

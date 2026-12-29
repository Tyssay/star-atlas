import { createFileMetadata, createFileSchema } from "@/modules/file";
import { assertSameOrigin, requireApiAdmin, requestSourceFromHeaders } from "@/shared/lib/auth";
import { handleRoute, ok, readJson } from "@/shared/lib/api";
import { parseInput } from "@/shared/lib/validation";

export async function POST(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireApiAdmin();
    const input = parseInput(createFileSchema, await readJson(request));
    return ok(
      await createFileMetadata(user.id, input, requestSourceFromHeaders(request.headers)),
      undefined,
      201
    );
  });
}

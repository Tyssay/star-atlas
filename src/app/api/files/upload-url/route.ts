import { requestUploadUrl, uploadUrlSchema } from "@/modules/file";
import { assertSameOrigin, requireApiAdmin } from "@/shared/lib/auth";
import { handleRoute, ok, readJson } from "@/shared/lib/api";
import { parseInput } from "@/shared/lib/validation";

export async function POST(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    await requireApiAdmin();
    const input = parseInput(uploadUrlSchema, await readJson(request));
    return ok(await requestUploadUrl(input));
  });
}

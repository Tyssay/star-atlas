import { deleteFile, getFileDownloadUrl } from "@/modules/file";
import { assertSameOrigin, requireApiAdmin, requireApiUser, requestSourceFromHeaders } from "@/shared/lib/auth";
import { handleRoute, ok } from "@/shared/lib/api";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  return handleRoute(async () => {
    await requireApiUser();
    const { id } = await context.params;
    return ok(await getFileDownloadUrl(id));
  });
}

export async function DELETE(request: Request, context: Context) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireApiAdmin();
    const { id } = await context.params;
    return ok(await deleteFile(id, user.id, requestSourceFromHeaders(request.headers)));
  });
}
